'use client';

import { useEffect, useRef } from 'react';
import { RULES } from './data';
import { initLiveView } from './scene';

const WORKERS = ['Worker at the bench, left', 'Worker at the bench, right', 'Worker at the station', 'Worker walking the floor'];

/** A line-drawn worker. The origin is the point between the feet. */
function Worker({ i }: { i: number }) {
    return (
        <g className="wk" data-w={i}>
            <g className="fig">
                <path className="leg" d="M-9 -70V0H-15" />
                <path className="leg" d="M9 -70V0H15" />
                <path className="coat" d="M-20 -118Q0 -132 20 -118L19 -70H-19Z" />
                <path className="vest" d="M-15 -124L-15 -74H15L15 -124L6 -108H-6ZM-15 -92H15" />
                <path className="arm" d="M-20 -114-29 -92-25 -70" />
                <path className="arm" d="M20 -114 29 -92 25 -70" />
                <circle className="glove" cx="-25" cy="-68" r="5.5" />
                <circle className="glove" cx="25" cy="-68" r="5.5" />
                <circle className="head" cx="0" cy="-146" r="15" />
                <path className="mask" d="M-13 -144H13L8 -133H-8Z" />
                <path className="helmet" d="M-17 -152C-17 -174 17 -174 17 -152ZM-22 -152H22" />
            </g>
            <g className="box">
                <rect x="-42" y="-176" width="84" height="184" />
                <path d="M-42 -156V-176H-22M22 -176H42V-156M42 -12V8H22M-22 8H-42V-12" />
            </g>
            <g className="tag">
                <rect x="-42" y="-206" width="100" height="26" />
                <text x="-34" y="-187" />
            </g>
            <rect className="hit" x="-50" y="-180" width="100" height="196" tabIndex={-1} role="button" aria-label={WORKERS[i]} />
        </g>
    );
}

/** A worker in side view lifting a crate; scene.ts sets the pose. */
function Lifter() {
    return (
        <g className="wk lift">
            <path className="load" d="M-15 -4H15V24H-15ZM-15 5H15" />
            <g className="fig">
                <path className="limbs" />
                <path className="back" />
                <circle className="head" r="15" />
                <path className="helmet" d="M-17 -6C-17 -28 17 -28 17 -6ZM-17 -6H24" />
            </g>
            <path className="plumb" />
            <g className="joints">
                {[0, 1, 2, 3].map((i) => (
                    <circle key={i} r="4.5" />
                ))}
            </g>
            <g className="box">
                <rect x="-44" y="-178" width="126" height="188" />
                <path d="M-44 -158V-178H-24M62 -178H82V-158M82 -10V10H62M-24 10H-44V-10" />
            </g>
            <g className="tag">
                <rect x="-44" y="-208" width="100" height="26" />
                <text x="-36" y="-189" />
            </g>
        </g>
    );
}

/** A waste bin that starts to smoke and then burns. */
function Fire() {
    return (
        <g className="fire">
            <g className="smoke">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                    <circle key={i} r="10" />
                ))}
            </g>
            <path className="flame" d="M-24 0C-34 -26 -14 -34 -16 -60C-4 -50 0 -42 2 -32C8 -40 8 -50 6 -62C24 -44 34 -24 24 0Z" />
            <path className="flame in" d="M-11 0C-16 -14 -4 -18 -4 -32C6 -24 16 -14 11 0Z" />
            <path className="bin" d="M-30 -44H30L24 0H-24ZM-33 -44H33M-10 -36L-8 -8M10 -36L8 -8" />
            <g className="box">
                <rect x="-52" y="-148" width="104" height="156" />
                <path d="M-52 -128V-148H-32M32 -148H52V-128M52 -12V8H32M-32 8H-52V-12" />
            </g>
            <g className="tag">
                <rect x="-52" y="-178" width="100" height="26" />
                <text x="-44" y="-159" />
            </g>
        </g>
    );
}

/**
 * The camera view a visitor can operate. The markup is static; scene.ts moves the people, checks the
 * selected rule and fills in the event trail.
 */
export default function LiveView() {
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!root.current) return;
        return initLiveView(root.current);
    }, []);

    return (
        <div className="lv" ref={root} data-rule="zone">
            <div className="tabs" role="group" aria-label="Rule to watch for">
                {RULES.map((r, i) => (
                    <button key={r.id} type="button" data-rule={r.id} aria-pressed={i === 0}>
                        {r.label}
                    </button>
                ))}
            </div>
            <div className="view">
                <svg className="cam" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" aria-label="Sample camera view of a packing floor" role="group">
                    <g className="room" aria-hidden="true">
                        <path d="M0 250H1000M150 250 0 330M850 250 1000 330M150 250V0M850 250V0" />
                        <path className="fl" d="M300 250 90 620M400 250 280 620M500 250 500 620M600 250 720 620M700 250 910 620M0 300H1000M0 368H1000M0 468H1000" />
                        <path d="M205 110h150v140H205zM205 150h150M225 170h40v30h-40zM285 170h50M285 185h50M285 200h30" />
                        <path d="M420 90h110v160H420zM440 110h70v50h-70z" />
                        <circle cx="475" cy="205" r="22" />
                        <path d="M600 130h170v120H600zM600 165h170M650 165v85M720 165v85" />
                    </g>
                    <g className="ppl back">
                        <Worker i={0} />
                        <Worker i={1} />
                        <Worker i={2} />
                    </g>
                    <g className="room solid" aria-hidden="true">
                        <path d="M232 318H545L565 344H212Z" />
                        <path d="M212 344H565V362H212ZM230 362V410M547 362V410" />
                        <path d="M640 318H765L778 340H627Z" />
                        <path d="M627 340H778V356H627ZM640 356V400M765 356V400" />
                    </g>
                    <g className="belt" aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <path key={i} className="crate" d="M0 0h34v-20H0zM0 -13h34" />
                        ))}
                    </g>
                    <polygon className="stz" points="615,300 790,300 812,412 596,412" />
                    <polygon className="zone" points="430,440 650,440 725,585 385,585" />
                    <path className="gate" d="M500 432V604M488 432H512M488 604H512" />
                    <g className="ppl front">
                        <Fire />
                        <Lifter />
                        <Worker i={3} />
                    </g>
                    <g className="hs">
                        {[0, 1, 2, 3].map((i) => (
                            <g key={i} className="h" tabIndex={0} role="button" aria-label={`Zone corner ${i + 1}. Move it with the arrow keys.`} data-cur="Drag">
                                <circle className="g" r="34" />
                                <circle className="k" r="9" />
                            </g>
                        ))}
                    </g>
                </svg>
                <span className="hud tl mono">Cam 04 · Packing</span>
                <span className="hud tr mono">
                    <i /> <span className="clk">--:--:--</span>
                </span>
                <span className="hud bl mono">Sample view</span>
            </div>
            <div className="under">
                <p className="hint">{RULES[0].hint}</p>
                <button type="button" className="act">
                    {RULES[0].action}
                </button>
            </div>
            <ol className="trail">
                {RULES[0].trail.map(([title, idle], i) => (
                    <li key={title}>
                        <b>{title}</b>
                        <span className="d">{idle}</span>
                        <time />
                        {i === 2 && <span className="ev" />}
                    </li>
                ))}
            </ol>
        </div>
    );
}
