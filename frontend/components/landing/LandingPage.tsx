'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Booking from '@/components/home/Booking';
import { STEPS, type CaseStudy } from '@/components/home/data';
import { homeFontVariables } from '@/components/home/fonts';
import SiteNav, { SITE_LINKS } from '@/components/home/SiteNav';
import { initSurveillance } from '@/components/surveillance/motion';
import type { Landing } from './data';
import '@/components/home/home.css';
import './landing.css';

function Heading({ text: [plain, accent] }: { text: [string, string] }) {
    return (
        <h2 className="h2 rv">
            {plain} <em>{accent}</em>
        </h2>
    );
}

/** One real screen with its parts explained. Pointing at a line, or tapping it, marks that part on the phone. */
function OpenedApp({ app, priority }: { app: CaseStudy; priority?: boolean }) {
    const [on, setOn] = useState(0);
    return (
        <article className="app">
            <div className="anat">
                <div className="ph">
                    <div className="scr">
                        <Image
                            src={`/home/${app.hero}.jpg`}
                            alt={`${app.name}, ${app.kind}`}
                            width={500}
                            height={1082}
                            sizes="340px"
                            loading={priority ? 'eager' : 'lazy'}
                        />
                        {app.calls.map((c, i) => (
                            <div key={c.title} className={`rg${i === on ? ' on' : ''}`} style={{ top: `${c.top}%`, height: `${c.height}%` }} />
                        ))}
                    </div>
                </div>
            </div>
            <div className="about">
                <p className="mono ac">{app.kind}</p>
                <h3>{app.name}</h3>
                <p>{app.built}</p>
                <ul>
                    {app.calls.map((c, i) => (
                        <li key={c.title}>
                            <button
                                type="button"
                                aria-pressed={i === on}
                                onClick={() => setOn(i)}
                                onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(i)}
                            >
                                <b>{c.title}</b>
                                <span>{c.text}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </article>
    );
}

export default function LandingPage({ page }: { page: Landing }) {
    const root = useRef<HTMLDivElement>(null);
    useEffect(() => (root.current ? initSurveillance(root.current) : undefined), []);

    return (
        <div ref={root} className={`adx lnd ${homeFontVariables}`}>
            <noscript>
                <style>{`.adx .rv{opacity:1;transform:none}`}</style>
            </noscript>
            <div id="cur" aria-hidden="true">
                <i />
                <b />
            </div>
            <SiteNav page="landing" />

            <main>
                <section className="hero">
                    <div className="wrap">
                        <p className="mono ac">{page.kicker}</p>
                        <h1>
                            {page.h1[0]} <em>{page.h1[1]}</em>
                        </h1>
                        <p className="intro">{page.intro}</p>
                        <div className="cta">
                            <a className="btn" data-mag href="#book">
                                Book a free call
                            </a>
                            <a className="btn o" data-mag href="#work">
                                See the work
                            </a>
                        </div>
                    </div>
                </section>

                <section className="signs" data-theme="paper">
                    <div className="wrap">
                        <Heading text={page.signs.heading} />
                        <ul>
                            {page.signs.items.map((s) => (
                                <li key={s.title}>
                                    <h3>{s.title}</h3>
                                    <p>{s.text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section id="work" data-theme="ink">
                    <div className="wrap">
                        <Heading text={page.work.heading} />
                        {page.work.cases.map((app, i) => (
                            <OpenedApp key={app.id} app={app} priority={i === 0} />
                        ))}
                        {page.work.rows.length > 0 && (
                            <ul className="sys">
                                {page.work.rows.map((r) => (
                                    <li key={r.name}>
                                        <h3>{r.name}</h3>
                                        <p>{r.text}</p>
                                        {r.href && (
                                            <a className="mono" href={r.href} target="_blank" rel="noopener">
                                                {r.href.replace('https://', '')} ↗
                                            </a>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>

                <section className="incl" data-theme="paper">
                    <div className="wrap">
                        <Heading text={page.included.heading} />
                        <ul>
                            {page.included.items.map((s) => (
                                <li key={s.title}>
                                    <h3>{s.title}</h3>
                                    <p>{s.text}</p>
                                </li>
                            ))}
                        </ul>
                        <figure className="rv">
                            <blockquote>{page.quote.text}</blockquote>
                            <figcaption>
                                <b>{page.quote.author}</b>, {page.quote.role}
                            </figcaption>
                        </figure>
                    </div>
                </section>

                <section id="how" data-theme="ink">
                    <div className="wrap">
                        <Heading text={['From napkin to', 'live.']} />
                        <div className="steps">
                            {STEPS.map((s) => (
                                <div key={s.title} className="st">
                                    <span className="mono ac">{s.when}</span>
                                    <b>{s.title}</b>
                                    <p>{s.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="faq" data-theme="paper">
                    <div className="wrap">
                        <Heading text={['Asked before', 'every project.']} />
                        <div>
                            {page.faqs.map((f, i) => (
                                <details key={f.q} open={i === 0}>
                                    <summary>{f.q}</summary>
                                    <p>{f.a}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="book" data-theme="ink">
                    <div className="wrap">
                        <Heading text={['Thirty minutes.', 'Straight answers.']} />
                        <div className="bk">
                            <div>
                                <p className="bk-lead">
                                    Pick the time that suits you. You get an email straight away, and we confirm the call with a video link.
                                </p>
                                <p className="direct">
                                    Or write to <a href="mailto:info@alpha-devs.cloud">info@alpha-devs.cloud</a>
                                    <br />
                                    or call <a href="tel:+447882512086">+44 7882 512086</a>
                                </p>
                            </div>
                            <Booking source={page.name} />
                        </div>
                    </div>
                    <footer className="wrap">
                        <p className="other">
                            <Link href={page.other.path}>{page.other.label} →</Link>
                        </p>
                        <ul className="ftl mono" aria-label="Site">
                            <li>
                                <Link href="/">Home</Link>
                            </li>
                            {SITE_LINKS.filter((l) => l.href !== page.path).map((l) => (
                                <li key={l.href}>
                                    <Link href={l.href}>{l.label}</Link>
                                </li>
                            ))}
                        </ul>
                    </footer>
                </section>
            </main>
        </div>
    );
}
