import { RULES, type RuleId } from './data';
import { inside, scaleAt, type Point } from './geometry';

const ZONE: Point[] = [
    { x: 430, y: 440 },
    { x: 650, y: 440 },
    { x: 725, y: 585 },
    { x: 385, y: 585 },
];
const FULL_VIEW = '0 0 1000 620';
/** Phones get the middle of the scene, so people and corners stay large enough to touch. */
const CLOSE_VIEW = '222 128 580 480';
const WALK = { from: 262, to: 762, y: 522, speed: 74 };
const STATION = { x: 700, away: 905 };
const GRACE_SECONDS = 4;
/** Delay before each step of the trail, in seconds. */
const TRAIL_AT = [0, 0.9, 1.8];

interface Person {
    el: SVGGElement;
    legs: SVGPathElement[];
    tag: SVGTextElement;
    tagBox: SVGRectElement;
    x: number;
    y: number;
    net: boolean;
    moving: boolean;
    phase: number;
    /** What the label last said, so the DOM is only touched on a change. */
    said: string;
}

interface Violation {
    person: Person | null;
    what: string;
    age: number;
    shown: number;
}

/** Runs the camera view rendered by LiveView.tsx. Returns a function that stops it. */
export function initLiveView(root: HTMLElement): () => void {
    const $ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = root) => ctx.querySelector<T>(sel)!;
    const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = root) => Array.from(ctx.querySelectorAll<T>(sel));
    const listeners = new AbortController();
    const { signal } = listeners;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const svg = $<SVGSVGElement>('.cam');
    const zoneEl = $<SVGPolygonElement>('.zone');
    const handles = $$<SVGGElement>('.h');
    const crates = $$<SVGPathElement>('.crate');
    const clock = $('.clk');
    const hint = $('.hint');
    const action = $<HTMLButtonElement>('.act');
    const trail = $$<HTMLLIElement>('.trail li');
    const trailText = trail.map((li) => $('.d', li));
    const idleText = trailText.map((el) => el.textContent ?? '');
    const evidence = $('.ev');

    const people: Person[] = $$<SVGGElement>('.wk')
        .sort((a, b) => Number(a.dataset.w) - Number(b.dataset.w))
        .map((el, i) => ({
            el,
            legs: $$<SVGPathElement>('.leg', el),
            tag: $<SVGTextElement>('.tag text', el),
            tagBox: $<SVGRectElement>('.tag rect', el),
            x: [310, 455, STATION.x, reduced ? 545 : WALK.from][i],
            y: [330, 330, 330, WALK.y][i],
            net: i !== 1,
            moving: false,
            phase: i,
            said: '-',
        }));
    const [, , keeper, walker] = people;

    let rule: RuleId = 'zone';
    let zone = ZONE.map((p) => ({ ...p }));
    let direction = 1;
    let onBreak = false;
    let empty = 0;
    let time = 0;
    let violation: Violation | null = null;
    let flagged = new Set<Person | null>();

    const now = () => new Date().toLocaleTimeString('en-GB');

    /* ---------- the trail: detect, alert, prove ---------- */

    const clearTrail = () => {
        violation = null;
        trail.forEach((li, i) => {
            li.classList.remove('on');
            trailText[i].textContent = idleText[i];
            $('time', li).textContent = '';
        });
        evidence.replaceChildren();
    };

    /** A still of the scene as it is now, cropped to where the rule was broken. */
    const takeFrame = (at: Point, scale: number) => {
        const still = svg.cloneNode(true) as SVGSVGElement;
        $$('.hs,.hit', still).forEach((el) => el.remove());
        const height = 270 * scale;
        const width = height * 1.5;
        still.setAttribute('viewBox', `${at.x - width / 2} ${at.y - height * 0.84} ${width} ${height}`);
        still.setAttribute('aria-hidden', 'true');
        still.removeAttribute('role');
        still.removeAttribute('aria-label');
        still.dataset.rule = rule;
        evidence.replaceChildren(still);
    };

    const report = (person: Person | null, what: string) => {
        clearTrail();
        violation = { person, what, age: 0, shown: 0 };
        takeFrame(person ?? { x: STATION.x, y: 380 }, person ? scaleAt(person.y) : 0.8);
    };

    const advanceTrail = (dt: number) => {
        if (!violation) return;
        violation.age += dt;
        while (violation.shown < TRAIL_AT.length && (reduced || violation.age >= TRAIL_AT[violation.shown])) {
            const i = violation.shown++;
            trailText[i].textContent = [violation.what, 'Area supervisor told', 'Frame saved'][i];
            $('time', trail[i]).textContent = now();
            trail[i].classList.add('on');
        }
    };

    /* ---------- drawing ---------- */

    const say = (p: Person, text: string, bad: boolean) => {
        p.el.classList.toggle('bad', bad);
        if (p.said === text) return;
        p.said = text;
        p.tag.textContent = text;
        p.el.classList.toggle('quiet', !text);
        p.tagBox.setAttribute('width', String(text.length * 11.4 + 18));
    };

    const drawPerson = (p: Person) => {
        p.el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y}) scale(${scaleAt(p.y).toFixed(3)})`);
        const swing = p.moving ? Math.sin(p.phase * 7) * 15 : 0;
        // Feet point outwards when standing, and in the direction of travel when walking.
        const foot = p.moving ? 7 * (p === walker ? direction : onBreak ? 1 : -1) : -6;
        p.legs[0].setAttribute('d', `M-9 -70L${(-9 + swing).toFixed(1)} 0h${foot}`);
        p.legs[1].setAttribute('d', `M9 -70L${(9 - swing).toFixed(1)} 0h${p.moving ? foot : -foot}`);
        p.el.classList.toggle('bare', !p.net);
    };

    const drawZone = () => {
        zoneEl.setAttribute('points', zone.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
        handles.forEach((h, i) => h.setAttribute('transform', `translate(${zone[i].x} ${zone[i].y})`));
    };

    const drawAction = () => {
        const base = RULES.find((r) => r.id === rule)!;
        hint.textContent = base.hint;
        if (rule === 'hairnet') action.textContent = people.some((p) => !p.net) ? 'Hairnets on' : 'Take one off';
        else if (rule === 'station') action.textContent = onBreak ? 'Bring them back' : 'Send on a break';
        else action.textContent = base.action;
    };

    /* ---------- one step of the scene ---------- */

    const check = (dt: number) => {
        const next = new Set<Person | null>();
        let what = '';

        people.forEach((p) => {
            let text = '';
            let bad = false;
            if (rule === 'zone') {
                bad = inside(p, zone);
                text = bad ? 'No-go zone' : '';
                if (bad) what = 'Person in the no-go zone';
            } else if (rule === 'hairnet') {
                bad = !p.net;
                text = bad ? 'No hairnet' : 'Hairnet';
            }
            if (bad) next.add(p);
            say(p, text, bad);
        });
        if (rule === 'hairnet') what = 'Hairnet missing';

        if (rule === 'station') {
            const gone = onBreak && keeper.x > STATION.x + 90;
            empty = gone ? empty + dt : 0;
            const out = gone && (reduced || empty >= GRACE_SECONDS);
            root.classList.toggle('grace', gone && !out);
            root.classList.toggle('empty', out);
            if (out) {
                next.add(null);
                what = 'Station left with no cover';
            } else if (gone) {
                trailText[0].textContent = `Station empty, ${Math.max(1, Math.ceil(GRACE_SECONDS - empty))}s of grace left`;
            }
        }

        for (const who of next) {
            if (!flagged.has(who)) {
                report(who, what);
                break;
            }
        }
        flagged = next;
    };

    const step = (dt: number) => {
        time += dt;
        if (!reduced) {
            walker.moving = true;
            walker.phase += dt;
            walker.x += direction * WALK.speed * dt;
            if (walker.x > WALK.to) direction = -1;
            if (walker.x < WALK.from) direction = 1;
        }
        const target = onBreak ? STATION.away : STATION.x;
        const left = target - keeper.x;
        keeper.moving = !reduced && Math.abs(left) > 1;
        keeper.phase += dt;
        keeper.x = keeper.moving ? keeper.x + Math.sign(left) * Math.min(Math.abs(left), 95 * dt) : target;
        keeper.el.style.opacity = String(Math.max(0, Math.min(1, (STATION.away - keeper.x) / 60)));

        people.forEach(drawPerson);
        crates.forEach((c, i) => {
            const at = (i * 66 + time * 26) % 330;
            c.setAttribute('transform', `translate(${(216 + at).toFixed(1)} 344)`);
            c.style.opacity = String(Math.min(1, at / 24, (312 - at) / 24));
        });
        check(dt);
        advanceTrail(dt);
    };

    /** With motion off nothing runs by itself, so each action redraws the scene once. */
    const nudge = () => {
        drawAction();
        if (reduced) step(0);
    };

    /* ---------- controls ---------- */

    const buttons = $$<HTMLButtonElement>('.tabs button');
    const setRule = (id: RuleId) => {
        rule = id;
        root.dataset.rule = id;
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rule === id)));
        $$('.hit').forEach((el) => el.setAttribute('tabindex', id === 'hairnet' ? '0' : '-1'));
        flagged = new Set();
        empty = 0;
        root.classList.remove('grace', 'empty');
        clearTrail();
        // Show the rule at work straight away instead of waiting for a second click.
        onBreak = id === 'station';
        nudge();
    };
    buttons.forEach((b) => b.addEventListener('click', () => setRule(b.dataset.rule as RuleId), { signal }));

    action.addEventListener(
        'click',
        () => {
            if (rule === 'zone') {
                zone = ZONE.map((p) => ({ ...p }));
                drawZone();
            } else if (rule === 'hairnet') {
                if (people.some((p) => !p.net)) people.forEach((p) => (p.net = true));
                else people[1].net = false;
            } else {
                onBreak = !onBreak;
                if (!onBreak) clearTrail();
            }
            nudge();
        },
        { signal }
    );

    people.forEach((p) => {
        const hit = $<SVGRectElement>('.hit', p.el);
        const swap = () => {
            if (rule !== 'hairnet') return;
            p.net = !p.net;
            nudge();
        };
        hit.addEventListener('click', swap, { signal });
        hit.addEventListener(
            'keydown',
            (e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                swap();
            },
            { signal }
        );
    });

    const moveCorner = (i: number, to: Point) => {
        const [vx, vy, vw, vh] = svg.getAttribute('viewBox')!.split(' ').map(Number);
        zone[i] = {
            x: Math.max(vx + 24, Math.min(vx + vw - 24, to.x)),
            // The zone lies on the floor, so corners stop where the wall starts.
            y: Math.max(262, Math.min(vy + vh - 20, to.y)),
        };
        drawZone();
        if (reduced) step(0);
    };
    handles.forEach((h, i) => {
        h.addEventListener(
            'pointerdown',
            (e) => {
                e.preventDefault();
                h.setPointerCapture(e.pointerId);
                h.classList.add('held');
            },
            { signal }
        );
        h.addEventListener(
            'pointermove',
            (e) => {
                if (!h.hasPointerCapture(e.pointerId)) return;
                const matrix = svg.getScreenCTM();
                if (matrix) moveCorner(i, new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse()));
            },
            { signal }
        );
        h.addEventListener('lostpointercapture', () => h.classList.remove('held'), { signal });
        h.addEventListener(
            'keydown',
            (e) => {
                const by = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key];
                if (!by) return;
                e.preventDefault();
                moveCorner(i, { x: zone[i].x + by[0], y: zone[i].y + by[1] });
            },
            { signal }
        );
    });

    /* ---------- run ---------- */

    const narrow = matchMedia('(max-width:600px)');
    const setView = () => svg.setAttribute('viewBox', narrow.matches ? CLOSE_VIEW : FULL_VIEW);
    narrow.addEventListener('change', setView, { signal });
    setView();
    drawZone();
    drawAction();

    let frame = 0;
    let last = 0;
    const tick = (t: number) => {
        const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
        last = t;
        step(dt);
        frame = requestAnimationFrame(tick);
    };
    const showTime = () => (clock.textContent = now());
    showTime();
    const seconds = window.setInterval(showTime, 1000);

    // Only runs while it can be seen.
    const watcher = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        last = 0;
        if (entry.isIntersecting && !reduced) frame = requestAnimationFrame(tick);
    });
    watcher.observe(svg);
    step(0);

    return () => {
        listeners.abort();
        watcher.disconnect();
        cancelAnimationFrame(frame);
        clearInterval(seconds);
        clearTrail();
        root.classList.remove('grace', 'empty');
    };
}
