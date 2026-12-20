'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { gtagEvent } from '@/lib/gtag';
import { BOOKING_CALENDAR_URL, BOOKING_SLOTS } from './data';

interface TurnstileApi {
    render(el: HTMLElement, options: Record<string, unknown>): string;
    reset(id?: string): void;
    remove(id: string): void;
}

const turnstile = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

// Same script id and site key as the contact page, so the widget script is only ever loaded once.
const TURNSTILE_SCRIPT_ID = 'cf-turnstile-script';
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000AA';
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';
const DAYS_SHOWN = 10;

const fmt = (d: Date, options: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-GB', options);
const shortDate = (d: Date) => fmt(d, { weekday: 'short', day: 'numeric', month: 'short' });
const longDate = (d: Date) => fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** The next weekdays, starting tomorrow. */
function upcomingWeekdays(count: number) {
    const days: Date[] = [];
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    while (days.length < count) {
        d.setDate(d.getDate() + 1);
        if (d.getDay() === 0 || d.getDay() === 6) continue;
        days.push(new Date(d));
    }
    return days;
}

// The day list depends on the visitor's clock, so it is only built in the browser (never during
// server rendering, where a cached page would show stale dates).
const noopSubscribe = () => () => {};
const todayKey = () => new Date().toDateString();
const serverTodayKey = () => null;

type Status = 'idle' | 'sending' | 'done' | 'error';

export default function Booking() {
    const today = useSyncExternalStore(noopSubscribe, todayKey, serverTodayKey);
    const days = useMemo(() => (today ? upcomingWeekdays(DAYS_SHOWN) : []), [today]);

    const [dayIndex, setDayIndex] = useState<number | null>(null);
    const [time, setTime] = useState<string | null>(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [topic, setTopic] = useState('');
    const [status, setStatus] = useState<Status>('idle');
    const [error, setError] = useState('');
    const [nudge, setNudge] = useState(false);
    const [token, setToken] = useState<string | null>(null);

    const formRef = useRef<HTMLFormElement>(null);
    const captchaRef = useRef<HTMLDivElement>(null);
    const widgetId = useRef<string | null>(null);

    // Load the human check only once the form is close to the viewport.
    useEffect(() => {
        const form = formRef.current;
        const slot = captchaRef.current;
        if (!form || !slot) return;
        let cancelled = false;

        const render = () => {
            const api = turnstile();
            if (cancelled || widgetId.current !== null || !api) return;
            widgetId.current = api.render(slot, {
                sitekey: TURNSTILE_SITE_KEY,
                theme: 'dark',
                appearance: 'interaction-only',
                callback: (t: string) => setToken(t),
                'expired-callback': () => setToken(null),
                'error-callback': () => setToken(null),
            });
        };

        const load = () => {
            if (turnstile()) return render();
            let script = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;
            if (!script) {
                script = document.createElement('script');
                script.id = TURNSTILE_SCRIPT_ID;
                script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
            }
            script.addEventListener('load', render, { once: true });
        };

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    observer.disconnect();
                    load();
                }
            },
            { rootMargin: '800px' }
        );
        observer.observe(form);

        return () => {
            cancelled = true;
            observer.disconnect();
            if (widgetId.current !== null) turnstile()?.remove(widgetId.current);
            widgetId.current = null;
        };
    }, []);

    const day = dayIndex === null ? null : days[dayIndex] ?? null;

    const whenLabel =
        day && time
            ? `${shortDate(day)} · ${time}`
            : day
              ? `${shortDate(day)} · pick a time`
              : nudge
                ? 'Pick a day and a time first'
                : 'Pick a day and a time';

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (status === 'sending') return;
        setError('');
        if (!day || !time) {
            setNudge(true);
            return;
        }
        if (!token) {
            setError('Still checking that you are human. Give it a few seconds and try again.');
            return;
        }

        setStatus('sending');
        const subject = topic.trim() || 'Discovery call';
        try {
            const response = await fetch(`${API_URL}/api/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    subject: `Meeting Request: ${subject}`,
                    message: `Discovery call requested from the home page for ${longDate(day)} at ${time} (London time).\nTopic: ${subject}`,
                    date: longDate(day),
                    time: `${time} (London time)`,
                    type: 'BOOKING',
                    captchaToken: token,
                }),
            });
            const data = await response.json().catch(() => null);
            if (!response.ok) throw new Error(data?.error || 'Something went wrong. Please try again.');

            setStatus('done');
            gtagEvent('generate_lead', { event_category: 'booking', event_label: 'book_a_call' });
            gtagEvent('book_a_call');
        } catch (err) {
            setStatus('error');
            setError(err instanceof Error && err.message ? err.message : 'Could not send your request. Please try again.');
        } finally {
            // A token can only be used once.
            setToken(null);
            if (widgetId.current !== null) turnstile()?.reset(widgetId.current);
        }
    }

    const done = status === 'done';

    return (
        <form ref={formRef} className={`sched rv${done ? ' ok' : ''}`} id="sched" onSubmit={submit}>
            <h4>
                01 · Pick a day <i>London time</i>
            </h4>
            <div className="days" id="days">
                {days.map((d, i) => (
                    <button
                        key={d.toDateString()}
                        type="button"
                        className="day"
                        aria-pressed={i === dayIndex}
                        aria-label={longDate(d)}
                        onClick={() => {
                            setDayIndex(i);
                            setNudge(false);
                        }}
                    >
                        <small>{fmt(d, { weekday: 'short' })}</small>
                        <b>{d.getDate()}</b>
                        <small>{fmt(d, { month: 'short' })}</small>
                    </button>
                ))}
            </div>

            <h4>
                02 · Pick a time <i>30 min · video</i>
            </h4>
            <div className="slots" id="slots">
                {BOOKING_SLOTS.map((t) => (
                    <button
                        key={t}
                        type="button"
                        className="slot"
                        aria-pressed={t === time}
                        onClick={() => {
                            setTime(t);
                            setNudge(false);
                        }}
                    >
                        {t}
                    </button>
                ))}
            </div>

            <h4>03 · Your details</h4>
            <div className="flds">
                <input
                    name="name"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    aria-label="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="Work email"
                    aria-label="Work email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    className="w"
                    name="topic"
                    maxLength={200}
                    placeholder="What are we building?"
                    aria-label="What are we building?"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                />
            </div>

            <div className="captcha" ref={captchaRef} />

            <div className="tkt">
                <div className="when">
                    <b id="when" aria-live="polite">
                        {whenLabel}
                    </b>
                    <span>Discovery call · Alpha Devs</span>
                </div>
                <button className="btn" type="submit" data-mag disabled={status === 'sending'}>
                    {status === 'sending' ? 'Sending…' : 'Request this time'} <span>→</span>
                </button>
            </div>
            {error && (
                <p className="err" role="alert">
                    {error}
                </p>
            )}
            <div className="pvn">
                Want it locked in instantly?{' '}
                <a href={BOOKING_CALENDAR_URL} target="_blank" rel="noopener">
                    Book straight into our calendar ↗
                </a>
            </div>

            <div className="done" aria-hidden={!done} inert={!done}>
                <span className="mono">Request sent</span>
                <b id="dn">{day && time ? `${shortDate(day)}, ${time}.` : 'See you then.'}</b>
                <p>Check your inbox: we have emailed you a copy, and we will confirm the call with a video link.</p>
                <a href={BOOKING_CALENDAR_URL} target="_blank" rel="noopener">
                    Or lock it in now on our calendar ↗
                </a>
                <button type="button" id="again" onClick={() => setStatus('idle')}>
                    Pick another time
                </button>
            </div>
        </form>
    );
}
