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
                <path className="arm" d="M-20 -114-29 -92-25 -70" />
                <path className="arm" d="M20 -114 29 -92 25 -70" />
                <circle className="head" cx="0" cy="-146" r="15" />
                <path className="net" d="M-19 -146C-20 -170 20 -170 19 -146Z" />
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
                    <g className="ppl front">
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
                <li>
                    <b>Detect</b>
                    <span className="d">Watching for a broken rule</span>
                    <time />
                </li>
                <li>
                    <b>Alert</b>
                    <span className="d">Goes to the area supervisor</span>
                    <time />
                </li>
                <li>
                    <b>Prove</b>
                    <span className="d">The frame is saved here</span>
                    <time />
                    <span className="ev" />
                </li>
            </ol>
        </div>
    );
}
