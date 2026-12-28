'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import SiteNav, { SITE_LINKS, SURVEILLANCE_PATH } from '@/components/home/SiteNav';
import { homeFontVariables } from '@/components/home/fonts';
import LiveView from './LiveView';
import { FILMS, NEEDS, PATH_STEPS, PILOTS, PILOT_JOBS, PILOT_STEPS, PRODUCT_URL, ROOMS, SCORECARD } from './data';
import { initSurveillance } from './motion';
import '@/components/home/home.css';
import './surveillance.css';

/** Decorative line drawings; the markup is authored in data.ts, never user input. */
function Drawing({ svg, box }: { svg: string; box: string }) {
    return <svg className="dw" viewBox={box} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function FloorPlan() {
    const [active, setActive] = useState(ROOMS[3].id);
    const room = ROOMS.find((r) => r.id === active)!;

    return (
        <div className="plan">
            <div className="fp" role="group" aria-label="Areas of a food plant">
                {ROOMS.map((r) => (
                    <button
                        key={r.id}
                        type="button"
                        className={`bay ${r.id}`}
                        aria-pressed={r.id === active}
                        onClick={() => setActive(r.id)}
                        onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(r.id)}
                    >
                        <Drawing svg={r.svg} box="0 0 200 120" />
                        <i className="cone" aria-hidden="true" />
                        <span>{r.name}</span>
                    </button>
                ))}
            </div>
            <div className="legend" aria-live="polite">
                <h3>{room.name}</h3>
                <ul>
                    {room.rules.map((rule) => (
                        <li key={rule}>{rule}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

function Films() {
    const [index, setIndex] = useState(0);
    const [picked, setPicked] = useState(false);
    const film = FILMS[index];

    return (
        <div className="films">
            <div className="screen">
                <div className="bezel">
                    <video
                        key={film.file}
                        src={`/surveillance/${film.file}.mp4`}
                        poster={`/surveillance/${film.file}.jpg`}
                        controls
                        playsInline
                        preload="none"
                        // Only after a film has been chosen from the list, never on page load.
                        autoPlay={picked}
                        aria-label={film.title}
                    />
                </div>
                <i className="stand" aria-hidden="true" />
                <p>{film.text}</p>
            </div>
            <ul className="reel">
                {FILMS.map((f, i) => (
                    <li key={f.file}>
                        <button
                            type="button"
                            aria-pressed={i === index}
                            onClick={() => {
                                setPicked(true);
                                setIndex(i);
                            }}
                        >
                            <b>{f.title}</b>
                            <span className="mono">{f.time}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function SurveillanceExperience() {
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!root.current) return;
        return initSurveillance(root.current);
    }, []);

    return (
        <div ref={root} className={`adx svl ${homeFontVariables}`}>
            <noscript>
                <style>{`.adx .rv{opacity:1;transform:none}`}</style>
            </noscript>
            <div id="cur" aria-hidden="true">
                <i />
                <b />
            </div>
            <SiteNav page="surveillance" />

            <main>
                <section id="watch" data-theme="ink">
                    <div className="wrap hero">
                        <div className="say">
                            <h1>
                                The cameras are already on your wall. <em>We make them watch your rules.</em>
                            </h1>
                            <p>
                                Alpha Surveillance checks every frame against the rules your plant already has, tells the right person
                                when one is broken, and keeps the proof.
                            </p>
                            <div className="cta">
                                <Link className="btn" data-mag href="/#book">
                                    Book a walkthrough
                                </Link>
                                <a className="btn o" data-mag href="#films">
                                    Watch the films
                                </a>
                            </div>
                        </div>
                        <LiveView />
                    </div>
                </section>

                <section id="path" data-theme="ink">
                    <div className="wrap">
                        <h2 className="h2 rv">
                            From camera <em>to proof.</em>
                        </h2>
                        <ol className="path">
                            {PATH_STEPS.map((s) => (
                                <li key={s.title}>
                                    <Drawing svg={s.svg} box="0 0 140 100" />
                                    <div>
                                        <h3>{s.title}</h3>
                                        <p>{s.text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section id="plan" data-theme="paper">
                    <div className="wrap">
                        <div className="duo">
                            <h2 className="h2 rv">
                                Every room has <em>its own rules.</em>
                            </h2>
                            <p className="rv">
                                Hairnets matter in packing, not at the gate. Walk through a typical food plant and see what the cameras
                                would look for in each area.
                            </p>
                        </div>
                        <FloorPlan />
                    </div>
                </section>

                <section id="films" data-theme="ink">
                    <div className="wrap">
                        <div className="duo">
                            <h2 className="h2 rv">
                                Six <em>short films.</em>
                            </h2>
                            <p className="rv">Under a minute each, with sound. The scenes are animated and the console shows sample data.</p>
                        </div>
                        <Films />
                    </div>
                </section>

                <section id="pilot" data-theme="signal">
                    <div className="wrap">
                        <h2 className="where">Pilots</h2>
                        <p className="lead">Four organisations in Pakistan. Two proofs of concept running, two to be installed next.</p>
                        <ul className="who">
                            {PILOTS.map((p) => (
                                <li key={p.id}>
                                    <span className="plate">
                                        {p.logo ? (
                                            <Image src={`/surveillance/logos/${p.logo.file}`} alt="" width={p.logo.width} height={p.logo.height} unoptimized />
                                        ) : (
                                            <i aria-hidden="true">{p.name}</i>
                                        )}
                                    </span>
                                    <b>{p.name}</b>
                                    <span>{p.full}</span>
                                    {p.status && <em>{p.status}</em>}
                                </li>
                            ))}
                        </ul>
                        <div className="first">
                            <h3>First in: Dawlance</h3>
                            <p>
                                It went in during November 2026, on the CCTV network the site already had, to prove what it can do on a real
                                floor. One set of cameras, five jobs.
                            </p>
                        </div>
                        <ul className="jobs">
                            {PILOT_JOBS.map((j) => (
                                <li key={j.name}>
                                    <Drawing svg={j.svg} box="0 0 88 88" />
                                    <h3>{j.name}</h3>
                                    <p>{j.text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section id="start" data-theme="paper">
                    <div className="wrap">
                        <h2 className="h2 rv">
                            Try it on <em>one line first.</em>
                        </h2>
                        <ol className="steps">
                            {PILOT_STEPS.map((s) => (
                                <li className="st" key={s.title}>
                                    <b>{s.title}</b>
                                    <p>{s.text}</p>
                                </li>
                            ))}
                        </ol>
                        <div className="sheets">
                            <div>
                                <h3>On the scorecard</h3>
                                <ul>
                                    {SCORECARD.map((t) => (
                                        <li key={t}>{t}</li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h3>What we need from you</h3>
                                <ul>
                                    {NEEDS.map((t) => (
                                        <li key={t}>{t}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="go" data-theme="ink">
                    <div className="wrap">
                        <h2>
                            See it on <em>your line.</em>
                        </h2>
                        <div className="cta">
                            <Link className="btn" data-mag href="/#book">
                                Book a walkthrough
                            </Link>
                            <a className="btn o" data-mag href={PRODUCT_URL} target="_blank" rel="noopener">
                                Open the product site <span>↗</span>
                            </a>
                        </div>
                    </div>
                    <footer className="wrap">
                        <ul className="ftl mono" aria-label="Site">
                            <li>
                                <Link href="/">Home</Link>
                            </li>
                            {SITE_LINKS.filter((l) => l.href !== SURVEILLANCE_PATH).map((l) => (
                                <li key={l.href}>
                                    <Link href={l.href}>{l.label}</Link>
                                </li>
                            ))}
                        </ul>
                        <div className="ft mono">
                            <span>Alpha—Devs · London, UK</span>
                            <a href="mailto:info@alpha-devs.cloud">info@alpha-devs.cloud</a>
                        </div>
                    </footer>
                </section>
            </main>
        </div>
    );
}
