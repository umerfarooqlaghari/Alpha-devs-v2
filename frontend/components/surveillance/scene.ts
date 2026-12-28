import { RULES, type RuleId } from './data';
import { inside, scaleAt, type Point } from './geometry';
import { BACK_LIMIT, liftPose } from './lift';

const ZONE: Point[] = [
    { x: 430, y: 440 },
    { x: 650, y: 440 },
    { x: 725, y: 585 },
    { x: 385, y: 585 },
];
const AREA: Point[] = [
    { x: 390, y: 430 },
    { x: 655, y: 430 },
    { x: 690, y: 585 },
    { x: 330, y: 585 },
];
const FULL_VIEW = '0 0 1000 620';
/** Phones get the middle of the scene, so people and corners stay large enough to touch. */
const CLOSE_VIEW = '222 128 580 480';
const WALK = { from: 262, to: 762, y: 522, speed: 74 };
const STATION = { x: 700, away: 905 };
const GRACE_SECONDS = 4;
const GATE_X = 500;
const BIN = { x: 590, y: 505 };
const LIFT = { x: 520, y: 525 };
/** Seconds from the first wisp of smoke to a smoke alert, and to flames. */
const BURN = { smoke: 1, flames: 4 };
const LIFT_SECONDS = 2.6;
const GEAR = ['helmet', 'vest', 'gloves', 'mask'] as const;
/** Delay before each step of the trail, in seconds. */
const TRAIL_AT = [0, 0.9, 1.8];

/** Something the camera can put a box and a label on. */
interface Subject {
    el: SVGGElement;
    tag: SVGTextElement;
    tagBox: SVGRectElement;
    x: number;
    y: number;
    /** What the label last said, so the DOM is only touched on a change. */
    said: string;
}

interface Person extends Subject {
    legs: SVGPathElement[];
    missing: (typeof GEAR)[number] | null;
    moving: boolean;
    phase: number;
}

interface Violation {
    /** What each step of the trail says once it has happened. */
    says: string[];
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
    const evidence = $('.ev');

    const subject = (el: SVGGElement, at: Point): Subject => ({
        el,
        tag: $<SVGTextElement>('.tag text', el),
        tagBox: $<SVGRectElement>('.tag rect', el),
        ...at,
        said: '-',
    });
    const people: Person[] = $$<SVGGElement>('.wk:not(.lift)')
        .sort((a, b) => Number(a.dataset.w) - Number(b.dataset.w))
        .map((el, i) => ({
            ...subject(el, { x: [310, 455, STATION.x, reduced ? 545 : WALK.from][i], y: [330, 330, 330, WALK.y][i] }),
            legs: $$<SVGPathElement>('.leg', el),
            missing: null,
            moving: false,
            phase: i,
        }));
    const [, , keeper, walker] = people;

    const fire = subject($<SVGGElement>('.fire'), BIN);
    const smoke = $$<SVGCircleElement>('.smoke circle', fire.el);
    const flames = $$<SVGPathElement>('.flame', fire.el);
    fire.el.setAttribute('transform', `translate(${BIN.x} ${BIN.y})`);

    const lifter = subject($<SVGGElement>('.lift'), LIFT);
    const lift = {
        limbs: $<SVGPathElement>('.limbs', lifter.el),
        back: $<SVGPathElement>('.back', lifter.el),
        head: $<SVGCircleElement>('.head', lifter.el),
        helmet: $<SVGPathElement>('.helmet', lifter.el),
        plumb: $<SVGPathElement>('.plumb', lifter.el),
        load: $<SVGPathElement>('.load', lifter.el),
        joints: $$<SVGCircleElement>('.joints circle', lifter.el),
    };
    lifter.el.setAttribute('transform', `translate(${LIFT.x} ${LIFT.y}) scale(${scaleAt(LIFT.y).toFixed(3)})`);

    let rule: RuleId = 'zone';
    const corners = (from: Point[]) => from.map((p) => ({ ...p }));
    const zones = { zone: corners(ZONE), geofence: corners(AREA) };
    const zoneId = () => (rule === 'geofence' ? 'geofence' : 'zone');
    let direction = 1;
    let onBreak = false;
    let empty = 0;
    let time = 0;
    let violation: Violation | null = null;
    /** Who is breaking the rule, and how. Null stands for the empty station. */
    let flagged = new Map<Subject | null, string>();
    let burning = false;
    let burn = 0;
    let goodForm = false;
    let lifting = 0;
    let backAngle = 0;
    let closed = false;
    /** 0 with the lights on, 1 with the plant closed. */
    let dark = 0;
    let staff = 104;
    let onSite = 3;
    let pastGate = false;
    let clocked = '';

    const ruleNow = () => RULES.find((r) => r.id === rule)!;
    const now = () => new Date().toLocaleTimeString('en-GB');

    /* ---------- the trail: detect, alert, prove ---------- */

    const clearTrail = () => {
        violation = null;
        trail.forEach((li, i) => {
            li.classList.remove('on');
            [$('b', li).textContent, trailText[i].textContent] = ruleNow().trail[i];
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

    const report = (who: Subject | null, what: string, saved = 'Frame saved') => {
        clearTrail();
        violation = { says: [what, ruleNow().told, saved], age: 0, shown: 0 };
        takeFrame(who ?? { x: STATION.x, y: 380 }, who ? scaleAt(who.y) : 0.8);
    };

    const advanceTrail = (dt: number) => {
        if (!violation) return;
        violation.age += dt;
        while (violation.shown < TRAIL_AT.length && (reduced || violation.age >= TRAIL_AT[violation.shown])) {
            const i = violation.shown++;
            trailText[i].textContent = violation.says[i];
            $('time', trail[i]).textContent = now();
            trail[i].classList.add('on');
        }
    };

    /* ---------- drawing ---------- */

    const say = (p: Subject, text: string, bad: boolean) => {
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
        // Gear only comes off while PPE is being checked.
        if (rule === 'ppe' && p.missing) p.el.dataset.no = p.missing;
        else delete p.el.dataset.no;
    };

    const drawFire = () => {
        const thick = burning ? Math.min(1, burn / BURN.smoke) : 0;
        smoke.forEach((c, i) => {
            const up = (time * 0.42 + i / smoke.length) % 1;
            c.setAttribute('cx', (Math.sin(up * 5 + i * 2) * 13 * up).toFixed(1));
            c.setAttribute('cy', (-46 - up * 92).toFixed(1));
            c.setAttribute('r', (7 + up * 17).toFixed(1));
            c.style.opacity = (thick * 0.42 * Math.sin(up * Math.PI)).toFixed(3);
        });
        const height = burning ? Math.max(0, Math.min(1, (burn - BURN.flames) / 0.8)) : 0;
        flames.forEach((f, i) => {
            const flicker = 1 + Math.sin(time * (13 + i * 6) + i) * 0.09;
            f.setAttribute('transform', `translate(0 -42) scale(${(1 + (flicker - 1) * 0.5).toFixed(3)} ${(height * flicker).toFixed(3)})`);
        });
    };

    const drawLift = () => {
        // One cycle is down for the crate, up with it, down to put it back, and up again.
        const at = reduced ? 0.5 : (lifting / LIFT_SECONDS) % 2;
        const down = (1 - Math.cos(at * 2 * Math.PI)) / 2;
        const carrying = at >= 0.5 && at < 1.5;
        const { knee, hip, shoulder, head, hand, back } = liftPose(down, goodForm);
        const to = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
        const crate = carrying ? hand : { x: 42, y: -24 };
        backAngle = Math.round(back);
        lift.limbs.setAttribute('d', `M12 0H0L${to(knee)}L${to(hip)}M${to(shoulder)}L${to(hand)}`);
        lift.back.setAttribute('d', `M${to(hip)}L${to(shoulder)}`);
        // The dashed line is upright; the gap between it and the back is the angle being measured.
        lift.plumb.setAttribute('d', `M${to(hip)}v-72`);
        lift.head.setAttribute('cx', head.x.toFixed(1));
        lift.head.setAttribute('cy', head.y.toFixed(1));
        lift.helmet.setAttribute('transform', `translate(${to(head)}) rotate(${(back * 0.85).toFixed(1)})`);
        lift.load.setAttribute('transform', `translate(${to(crate)})`);
        [knee, hip, shoulder, hand].forEach((p, i) => {
            lift.joints[i].setAttribute('cx', p.x.toFixed(1));
            lift.joints[i].setAttribute('cy', p.y.toFixed(1));
        });
    };

    const drawZone = () => {
        const zone = zones[zoneId()];
        zoneEl.setAttribute('points', zone.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
        handles.forEach((h, i) => h.setAttribute('transform', `translate(${zone[i].x} ${zone[i].y})`));
    };

    const drawAction = () => {
        const base = ruleNow();
        const other: Partial<Record<RuleId, string | false>> = {
            ppe: !people.some((p) => p.missing) && 'Take a helmet off',
            station: onBreak && 'Bring them back',
            fire: !burning && 'Light it again',
            ergonomics: goodForm && 'Lift with the back',
            night: !closed && 'Close the plant',
        };
        hint.textContent = base.hint;
        action.textContent = other[rule] || base.action;
    };

    /* ---------- one step of the scene ---------- */

    /** What the camera makes of one person under the current rule: a label, and what they did wrong if anything. */
    const judge = (p: Person): [label: string, wrong?: string] => {
        switch (rule) {
            case 'zone':
                return inside(p, zones.zone) ? ['No-go zone', 'Person in the no-go zone'] : [''];
            case 'geofence':
                if (p !== walker) return [''];
                return inside(p, zones.geofence) ? ['In area'] : ['Left area', 'Left their assigned area'];
            case 'ppe':
                return p.missing ? [`No ${p.missing}`, `${p.missing[0].toUpperCase()}${p.missing.slice(1)} missing`] : ['PPE on'];
            case 'attendance':
                return [p === walker ? clocked || `Staff ${staff}` : ''];
            case 'night':
                return p === walker && dark === 1 ? ['Intruder', 'Person on site after hours'] : [''];
            default:
                return [''];
        }
    };

    const watchGate = () => {
        const past = walker.x > GATE_X;
        if (past === pastGate) return;
        pastGate = past;
        onSite += past ? 1 : -1;
        const at = now().slice(0, 5);
        clocked = `${past ? 'In' : 'Out'} ${at}`;
        say(walker, clocked, false);
        report(walker, `Staff ${staff} walks ${past ? 'in' : 'out'}`, `${past ? 'In' : 'Out'} at ${at}, ${onSite} on site`);
    };

    const check = (dt: number) => {
        const next = new Map<Subject | null, string>();

        people.forEach((p) => {
            const [label, wrong] = judge(p);
            if (wrong) next.set(p, wrong);
            say(p, label, Boolean(wrong));
        });
        if (rule === 'attendance') watchGate();

        if (rule === 'fire') {
            const seen = !burning || burn < BURN.smoke ? '' : burn < BURN.flames + 0.6 ? 'Smoke' : 'Fire';
            if (seen) next.set(fire, `${seen} at the waste bin`);
            say(fire, seen, Boolean(seen));
        }
        if (rule === 'ergonomics') {
            const deep = backAngle > BACK_LIMIT;
            if (deep) next.set(lifter, 'Back bent too far on a lift');
            say(lifter, `Back ${backAngle}\u00b0`, deep);
        }

        if (rule === 'station') {
            const gone = onBreak && keeper.x > STATION.x + 90;
            empty = gone ? empty + dt : 0;
            const out = gone && (reduced || empty >= GRACE_SECONDS);
            root.classList.toggle('grace', gone && !out);
            root.classList.toggle('empty', out);
            if (out) {
                next.set(null, 'Station left with no cover');
            } else if (gone) {
                trailText[0].textContent = `Station empty, ${Math.max(1, Math.ceil(GRACE_SECONDS - empty))}s of grace left`;
            }
        }

        for (const [who, what] of next) {
            if (flagged.get(who) !== what) {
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
            // Nobody strolls past a fire.
            if (walker.x > (rule === 'fire' ? BIN.x - 190 : WALK.to)) direction = -1;
            if (walker.x < WALK.from) direction = 1;
            burn += dt;
            lifting += dt;
        }
        dark = reduced ? Number(closed) : Math.max(0, Math.min(1, dark + (closed ? dt : -dt) / 0.7));
        root.classList.toggle('dark', closed);
        const target = onBreak ? STATION.away : STATION.x;
        const left = target - keeper.x;
        keeper.moving = !reduced && Math.abs(left) > 1;
        keeper.phase += dt;
        keeper.x = keeper.moving ? keeper.x + Math.sign(left) * Math.min(Math.abs(left), 95 * dt) : target;
        const atWork = 1 - dark;
        people[0].el.style.opacity = people[1].el.style.opacity = String(atWork);
        keeper.el.style.opacity = String(atWork * Math.max(0, Math.min(1, (STATION.away - keeper.x) / 60)));

        people.forEach(drawPerson);
        if (rule === 'fire') drawFire();
        if (rule === 'ergonomics') drawLift();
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
        $$('.hit').forEach((el) => el.setAttribute('tabindex', id === 'ppe' ? '0' : '-1'));
        flagged = new Map();
        empty = 0;
        root.classList.remove('grace', 'empty');
        clearTrail();
        // Show the rule at work straight away instead of waiting for a second click.
        onBreak = id === 'station';
        closed = id === 'night';
        goodForm = false;
        lifting = 0;
        people.forEach((p, i) => (p.missing = id === 'ppe' && i > 0 ? (['helmet', 'gloves', 'vest'] as const)[i - 1] : null));
        if (id === 'fire') light();
        if (id === 'attendance') {
            onSite = 3;
            enter(GATE_X - 130);
        }
        if (id === 'fire' && walker.x > BIN.x - 190) walker.x = WALK.from;
        drawZone();
        nudge();
    };
    const light = () => {
        burning = true;
        burn = reduced ? BURN.flames + 1 : 0;
    };
    /** Puts someone outside the entrance, on their way in. */
    const enter = (x: number) => {
        pastGate = false;
        clocked = '';
        direction = 1;
        walker.x = reduced ? GATE_X + 50 : x;
    };
    buttons.forEach((b) => b.addEventListener('click', () => setRule(b.dataset.rule as RuleId), { signal }));

    action.addEventListener(
        'click',
        () => {
            switch (rule) {
                case 'zone':
                case 'geofence':
                    zones[rule] = corners(rule === 'zone' ? ZONE : AREA);
                    drawZone();
                    break;
                case 'ppe':
                    if (people.some((p) => p.missing)) people.forEach((p) => (p.missing = null));
                    else people[1].missing = 'helmet';
                    break;
                case 'attendance':
                    staff += 1;
                    enter(WALK.from);
                    break;
                case 'fire':
                    if (burning) burning = false;
                    else light();
                    if (!burning) clearTrail();
                    break;
                case 'ergonomics':
                    goodForm = !goodForm;
                    if (goodForm) clearTrail();
                    break;
                case 'station':
                    onBreak = !onBreak;
                    if (!onBreak) clearTrail();
                    break;
                case 'night':
                    closed = !closed;
                    if (!closed) clearTrail();
                    break;
            }
            nudge();
        },
        { signal }
    );

    people.forEach((p) => {
        const hit = $<SVGRectElement>('.hit', p.el);
        const swap = () => {
            if (rule !== 'ppe') return;
            // Everything on, then one piece missing at a time.
            p.missing = GEAR[p.missing ? GEAR.indexOf(p.missing) + 1 : 0] ?? null;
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
        const zone = zones[zoneId()];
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
                const { x, y } = zones[zoneId()][i];
                moveCorner(i, { x: x + by[0], y: y + by[1] });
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
        root.classList.remove('grace', 'empty', 'dark');
    };
}
