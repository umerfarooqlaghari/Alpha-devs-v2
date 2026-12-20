/* eslint-disable @next/next/no-img-element --
   The phone frames size their screens purely with CSS (aspect-ratio + object-fit) and the
   motion layer transforms them, so plain <img> elements are used for the pre-sized JPGs. */
'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import Link from 'next/link';
import Booking from './Booking';
import {
    CASES,
    FLOOR,
    FLOOR_DIMS,
    FLOOR_WORDS,
    LAYERS,
    ROWS,
    SERVICES,
    STEPS,
    TRUSTED_BY,
    type Testimonial,
} from './data';
import { homeFontVariables } from './fonts';
import { initHome } from './motion';
import { LAYER_SVG, LOADER_SVG, SERVICE_ICONS } from './svg';
import './home.css';

const img = (name: string) => `/home/${name}.jpg`;
const figLabel: CSSProperties = { marginBottom: 22 };
const two = (n: number) => String(n).padStart(2, '0');

const SITE_LINKS = [
    { href: '/services', label: 'Services' },
    { href: '/products', label: 'Products' },
    { href: '/ai-agents', label: 'AI agents' },
    { href: '/consultancy', label: 'Consultancy' },
    { href: '/about', label: 'About' },
    { href: '/blog', label: 'Blog' },
    { href: '/faq', label: 'FAQ' },
    { href: '/contact', label: 'Contact' },
];

/* ---------- testimonials ---------- */

const FEATURE_MAX = 130;
const LOUD_MAX = 32;
const QUOTE_MAX = 220;

function clip(text: string, max: number) {
    if (text.length <= max) return text;
    const cut = text.lastIndexOf(' ', max);
    return `${text.slice(0, cut > 0 ? cut : max).replace(/[\s,;:.]+$/, '')}…`;
}

function firstSentence(text: string) {
    const m = text.match(/^[^.!?]+[.!?]/);
    return m ? m[0].trim() : text;
}

interface QuoteCard {
    t: Testimonial;
    kind: 'feature' | 'loud' | 'plain';
    head: string;
    rest?: string;
}

/** One large card for a short quote, one bold card for a punchy opener, the rest as plain cards. */
function arrangeQuotes(list: Testimonial[]): QuoteCard[] {
    const all = list.filter((t) => t.quote?.trim() && t.author?.trim()).map((t) => ({ ...t, quote: t.quote.trim() }));
    if (!all.length) return [];

    const featureIdx = Math.max(0, all.findIndex((t) => t.quote.length <= FEATURE_MAX));
    const feature = all[featureIdx];
    const others = all.filter((_, i) => i !== featureIdx);
    const loudIdx = others.findIndex((t) => firstSentence(t.quote).length <= LOUD_MAX);

    const cards: QuoteCard[] = [{ t: feature, kind: 'feature', head: clip(feature.quote, FEATURE_MAX) }];
    if (loudIdx >= 0) {
        const loud = others[loudIdx];
        const head = firstSentence(loud.quote);
        const rest = loud.quote.slice(head.length).trim();
        cards.push({ t: loud, kind: 'loud', head, rest: rest ? clip(rest, 150) : undefined });
    }
    others.forEach((t, i) => {
        if (i !== loudIdx) cards.push({ t, kind: 'plain', head: clip(t.quote, QUOTE_MAX) });
    });
    return cards;
}

/* ---------- page ---------- */

export default function HomeExperience({ testimonials }: { testimonials: Testimonial[] }) {
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!root.current) return;
        return initHome(root.current);
    }, []);

    const quotes = arrangeQuotes(testimonials);
    // The feature card takes two of the three columns; the closing card fills what is left of the last row.
    const usedCells = quotes.length + 1;
    const ctaSpan = 3 - (usedCells % 3);

    return (
        <div ref={root} className={`adx ${homeFontVariables}`}>
            <noscript>
                <style>{`.adx #ld{display:none}.adx .rv{opacity:1;transform:none}.adx .lab,.adx .an2{display:none}`}</style>
            </noscript>

            <div id="ld" aria-hidden="true">
                <span className="ico" dangerouslySetInnerHTML={{ __html: LOADER_SVG }} />
                <div className="t mono">
                    Alpha Devs / drawing set 2026
                    <br />
                    Sheet 01 of 08
                </div>
                <div className="n">000</div>
            </div>
            <div id="cur" aria-hidden="true">
                <i />
                <b />
            </div>
            <div id="pv" aria-hidden="true" />

            <nav aria-label="Main">
                <a className="logo" href="#anatomy">
                    Alpha<span>—Devs</span>
                </a>
                <ul className="mono">
                    <li>
                        <a href="#field">Work</a>
                    </li>
                    <li>
                        <a href="#ent">Internal software</a>
                    </li>
                    <li>
                        <a href="#sv">Services</a>
                    </li>
                    <li>
                        <a href="#words">Studio</a>
                    </li>
                </ul>
                <a className="go mono" href="#book" data-mag>
                    Book a call
                </a>
            </nav>
            <div id="chap" className="mono" aria-hidden="true">
                <span id="chn">01</span>
                <s>
                    <u />
                </s>
                <span id="cht">Anatomy</span>
            </div>

            <main>
                {/* 01 · anatomy */}
                <section id="anatomy" data-ch="Anatomy">
                    <div className="hl">
                        <div className="mono">Mobile apps &amp; internal software · London</div>
                        <h1>
                            <span className="l">
                                <span>We build what</span>
                            </span>
                            <span className="l">
                                <span>your business</span>
                            </span>
                            <span className="l">
                                <span>
                                    <em>runs on.</em>
                                </span>
                            </span>
                        </h1>
                        <p className="sub">
                            Apps people keep on their home screen, and the software your team opens every morning. Scroll to take
                            one apart.
                        </p>
                    </div>
                    <div className="an2">
                        <div className="mono ac">Fig. 01 · exploded view</div>
                        <h2>Every product has five layers. Most studios show you one.</h2>
                        <p>We design the part people touch, and we build everything underneath it.</p>
                    </div>
                    <div className="rig">
                        <div className="stack">
                            <div className="spin">
                                {[4, 3, 2, 1].map((i) => (
                                    <div
                                        key={i}
                                        className="ly pnl"
                                        data-i={i}
                                        aria-hidden="true"
                                        dangerouslySetInnerHTML={{ __html: LAYER_SVG[i] }}
                                    />
                                ))}
                                <div className="ly" data-i={0}>
                                    <div className="ph">
                                        <img src={img('route_hero')} alt="In Tha Route home screen" fetchPriority="high" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="labs">
                        {LAYERS.map((l, i) => (
                            <div key={l.tag} className="lab" data-i={i}>
                                <span className="mono ac">{l.tag}</span>
                                <b>{l.title}</b>
                                <p>{l.text}</p>
                            </div>
                        ))}
                    </div>
                    <div className="scrollcue mono" aria-hidden="true">
                        <span>Scroll to take it apart</span>
                        <i />
                    </div>
                </section>

                <div className="mq" aria-label="Trusted by">
                    <div id="mqd">
                        {[...TRUSTED_BY, ...TRUSTED_BY].map((name, i) => (
                            <span key={i} aria-hidden={i >= TRUSTED_BY.length}>
                                {name}
                            </span>
                        ))}
                    </div>
                </div>

                {/* 02 · the studio floor */}
                <section id="field" data-ch="The floor">
                    <div className="fhud tl">
                        <div className="mono ac">Fig. 02 · the studio floor</div>
                        <h2>
                            Everything is on the table. <em>Wander.</em>
                        </h2>
                    </div>
                    <div className="fhud br mono">
                        <span className="t-mouse">
                            Drag in any direction
                            <br />
                            Click a screen to open its file
                        </span>
                        <span className="t-touch">
                            Swipe sideways to wander
                            <br />
                            Tap a screen to open its file
                        </span>
                    </div>
                    <div id="fw">
                        <div id="world">
                            {FLOOR_WORDS.map((w) => (
                                <div key={w.text} className="big" data-x={w.x} data-y={w.y} data-d={w.depth} aria-hidden="true">
                                    {w.text}
                                </div>
                            ))}
                            {FLOOR_DIMS.map((d) => (
                                <div key={`${d.x}:${d.y}`} className="dim" data-x={d.x} data-y={d.y} data-d={0.7} aria-hidden="true">
                                    <svg width={d.width} height={30}>
                                        <path d={`M0 15h${d.width}M0 5v20M${d.width} 5v20`} stroke="currentColor" fill="none" />
                                        <text
                                            x={d.width / 2}
                                            y={9}
                                            textAnchor="middle"
                                            fill="currentColor"
                                            style={{ font: '500 10px var(--mono)' }}
                                        >
                                            {d.width * 3} px
                                        </text>
                                    </svg>
                                </div>
                            ))}
                            {FLOOR.map((t) => (
                                <a
                                    key={t.img}
                                    className="it"
                                    href={`#${t.target}`}
                                    data-cur="Open file"
                                    data-x={t.x}
                                    data-y={t.y}
                                    data-d={t.depth}
                                    data-float
                                    draggable={false}
                                >
                                    <div
                                        className="ph"
                                        style={{ '--w': `${t.width}px`, transform: `rotate(${t.rotate}deg)` } as CSSProperties}
                                    >
                                        <img src={img(t.img)} alt={`${t.app}: ${t.label}`} loading="lazy" draggable={false} />
                                    </div>
                                    <div className="cap mono">
                                        <b>{t.app}</b> · {t.label}
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 03–06 · case files */}
                <div id="cases">
                    {CASES.map((c, i) => {
                        const words = c.name.split(' ');
                        return (
                            <section key={c.id} className="case" id={c.id} data-theme={c.id} data-ch={c.name}>
                                <div className="wrap">
                                    <div className="top">
                                        <span className="mono ac">Fig. {two(i + 3)} · case file</span>
                                        <span className="mono">{c.kind}</span>
                                        <span className="mono">Designed &amp; built by Alpha-Devs</span>
                                    </div>
                                    <h2 className="name" aria-label={c.name}>
                                        {words.map((word, k) => {
                                            const chars = [...word].map((ch, n) => (
                                                <span key={n} className="ch" aria-hidden="true">
                                                    {ch}
                                                </span>
                                            ));
                                            const accent = words.length > 1 && k === words.length - 1;
                                            return (
                                                <span key={k}>
                                                    {k > 0 && ' '}
                                                    {accent ? <em>{chars}</em> : chars}
                                                </span>
                                            );
                                        })}
                                    </h2>
                                    <p className="lead rv">{c.lead}</p>
                                    <div className="split">
                                        <div className="txt">
                                            <h3>The challenge</h3>
                                            <p className="rv">{c.challenge}</p>
                                            <h3>What we built</h3>
                                            <p className="rv">{c.built}</p>
                                        </div>
                                        <div className="anat">
                                            <div className="ph">
                                                <div className="scr">
                                                    <img src={img(c.hero)} alt={`${c.name} screen`} loading="lazy" />
                                                    <div className="tint" />
                                                    {c.calls.map((k, j) => (
                                                        <div key={k.title} className="rg" style={{ top: `${k.top}%`, height: `${k.height}%` }}>
                                                            <i>{two(j + 1)}</i>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="txt">
                                            <h3>Anatomy of one screen</h3>
                                            <ul className="call">
                                                {c.calls.map((k) => (
                                                    <li key={k.title}>
                                                        <div>
                                                            <b>{k.title}</b>
                                                            <span>{k.text}</span>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                            <button className="tg mono" type="button" aria-pressed="false">
                                                <u />
                                                Blueprint view
                                            </button>
                                        </div>
                                    </div>
                                    <div className="fan">
                                        {c.fan.map((f) => (
                                            <figure key={f.img}>
                                                <div className="ph">
                                                    <img src={img(f.img)} alt={`${c.name}: ${f.label}`} loading="lazy" />
                                                </div>
                                                <figcaption className="mono">{f.label}</figcaption>
                                            </figure>
                                        ))}
                                    </div>
                                    <div className="feat">
                                        {c.features.map((f) => (
                                            <span key={f}>{f}</span>
                                        ))}
                                    </div>
                                </div>
                            </section>
                        );
                    })}
                </div>

                {/* 07 · internal software */}
                <section id="ent" data-ch="Internal software" data-theme="paper">
                    <div className="wrap">
                        <div className="intro">
                            <div>
                                <div className="mono ac" style={figLabel}>
                                    Fig. 07 · internal &amp; enterprise software
                                </div>
                                <h2 className="rv">
                                    When the spreadsheet <em>stops scaling.</em>
                                </h2>
                            </div>
                            <p className="rv">
                                The other half of the studio. Back-offices, portals, command centres and our own products, each built
                                around how one particular operation actually works. <span className="t-mouse">Hover a row.</span>
                                <span className="t-touch">Tap a row.</span>
                            </p>
                        </div>
                        <div id="rows">
                            {ROWS.map((r, i) => {
                                const inner = (
                                    <>
                                        <span className="mono ac">{two(i + 1)}</span>
                                        <span className="nm">{r.name}</span>
                                        <span className="ds">{r.text}</span>
                                        <span className="tgz">{r.tags}</span>
                                        {r.href && <span className="go">{r.href.replace('https://', '')} ↗</span>}
                                    </>
                                );
                                const shared = { className: 'row', 'data-name': r.name, 'data-img': r.img ? img(r.img) : undefined };
                                return r.href ? (
                                    <a key={r.name} {...shared} href={r.href} target="_blank" rel="noopener" data-cur="Visit">
                                        {inner}
                                    </a>
                                ) : (
                                    <div key={r.name} {...shared}>
                                        {inner}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* 08 · services */}
                <section id="sv" data-ch="Around the build" data-theme="ink">
                    <div className="wrap">
                        <div className="mono ac" style={figLabel}>
                            Fig. 08 · around the build
                        </div>
                        <h2 className="h2 rv">
                            Software still needs <em>a market.</em>
                        </h2>
                        <div className="svg5">
                            {SERVICES.map((s, i) => (
                                <div key={s.title} className="sc rv">
                                    <span className="mono ac">{String.fromCharCode(65 + i)}</span>
                                    <span className="ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SERVICE_ICONS[i] }} />
                                    <h3>{s.title}</h3>
                                    <p>{s.text}</p>
                                    <small>{s.small}</small>
                                </div>
                            ))}
                        </div>
                        <p className="more rv">
                            <Link href="/services">All services in detail →</Link>
                        </p>
                    </div>
                </section>

                {/* 09 · process */}
                <section id="how" data-ch="How it goes">
                    <div className="wrap">
                        <div className="mono ac" style={figLabel}>
                            Fig. 09 · how it goes
                        </div>
                        <h2 className="h2 rv">
                            From napkin to <em>live.</em>
                        </h2>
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

                {/* 10 · testimonials */}
                <section id="words" data-ch="Studio" data-theme="paper">
                    <div className="wrap">
                        <div className="mono ac" style={figLabel}>
                            Fig. 10 · in their words
                        </div>
                        <h2 className="h2 rv">
                            Don&apos;t take <em>our</em> word for it.
                        </h2>
                        <div className="qs">
                            {quotes.map((q) => (
                                <div
                                    key={`${q.t.author}:${q.t.company}`}
                                    className={`q rv${q.kind === 'feature' ? ' q2' : q.kind === 'loud' ? ' loud' : ''}`}
                                >
                                    <div>
                                        <span className="mk" aria-hidden="true">
                                            &ldquo;
                                        </span>
                                        <blockquote>{q.head}</blockquote>
                                        {q.rest && <p className="more-q">{q.rest}</p>}
                                    </div>
                                    <footer>
                                        <b>{q.t.author}</b>
                                        {[q.t.role, q.t.company].filter(Boolean).join(', ')}
                                    </footer>
                                </div>
                            ))}
                            <div className={`q rv inv s${ctaSpan}`}>
                                <blockquote className="cta-q">The next name on this wall could be yours.</blockquote>
                                <a className="btn" data-mag href="#book">
                                    Book a call <span>→</span>
                                </a>
                            </div>
                        </div>
                        <div className="nums">
                            <div>
                                <b data-n="2025">2025</b>
                                <span className="mono">Founded by two FAST alumni</span>
                            </div>
                            <div>
                                <b>
                                    <span data-n="15">15</span>+
                                </b>
                                <span className="mono">People in the studio</span>
                            </div>
                            <div>
                                <b data-n="7">7</b>
                                <span className="mono">Countries shipped to</span>
                            </div>
                            <div>
                                <b>LDN</b>
                                <span className="mono">Home base, London UK</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 11 · booking */}
                <section id="book" data-ch="Book a call" data-theme="ink">
                    <div className="wrap">
                        <div className="mono ac" style={figLabel}>
                            Fig. 11 · the first conversation
                        </div>
                        <h2 className="h2 rv">
                            Thirty minutes. <em>Straight answers.</em>
                        </h2>
                        <div className="bk">
                            <div>
                                <p className="rv bk-lead">
                                    Pick the time that suits you. You get an email straight away, and we confirm the call with a video
                                    link.
                                </p>
                                <ul className="pts">
                                    <li>
                                        <div>
                                            <b>You describe the problem</b>
                                            <span>Not the solution. What hurts, who it hurts, and what it costs.</span>
                                        </div>
                                    </li>
                                    <li>
                                        <div>
                                            <b>We tell you if software is the answer</b>
                                            <span>Sometimes it is a process fix. We will say so.</span>
                                        </div>
                                    </li>
                                    <li>
                                        <div>
                                            <b>You leave with a shape and a range</b>
                                            <span>A rough scope, a timeline and a price bracket, in writing.</span>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <Booking />
                        </div>
                    </div>
                </section>

                {/* contact */}
                <section id="go" data-ch="Start" data-theme="signal">
                    <div className="wrap">
                        <div className="mono" style={{ marginBottom: '4vh' }}>
                            Sheet 08 of 08 · your project
                        </div>
                        <h2>
                            Let&apos;s build
                            <br />
                            what&apos;s <em>next.</em>
                        </h2>
                        <div className="cta">
                            <a className="btn" data-mag href="#book">
                                Book a call <span>→</span>
                            </a>
                            <a className="btn o" data-mag href="mailto:info@alpha-devs.cloud">
                                info@alpha-devs.cloud <span>↗</span>
                            </a>
                            <a className="btn o" data-mag href="tel:+447882512086">
                                +44 7882 512086
                            </a>
                        </div>
                    </div>
                    <footer className="wrap">
                        <ul className="ftl mono" aria-label="Site">
                            {SITE_LINKS.map((l) => (
                                <li key={l.href}>
                                    <Link href={l.href}>{l.label}</Link>
                                </li>
                            ))}
                        </ul>
                        <div className="ft mono">
                            <span>Alpha—Devs · London, UK</span>
                            <span>alpha-devs.cloud</span>
                            <span>Forging ideas into innovations</span>
                        </div>
                    </footer>
                </section>
            </main>
        </div>
    );
}
