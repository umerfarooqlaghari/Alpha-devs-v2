import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { THEMES, type ThemeName } from './data';

const LOADER_SEEN_KEY = 'adx-loader-seen';
/** Distance between the exploded phone layers, in px before scaling. */
const GAP = 138;
const K = 0.85;

/**
 * Wires up all motion and pointer behaviour for the home page markup rendered by
 * HomeExperience. Returns a function that undoes everything.
 */
export function initHome(root: HTMLElement): () => void {
    gsap.registerPlugin(ScrollTrigger);

    const $ = <T extends HTMLElement = HTMLElement>(sel: string, ctx: ParentNode = root) => ctx.querySelector<T>(sel)!;
    const $$ = <T extends HTMLElement = HTMLElement>(sel: string, ctx: ParentNode = root) =>
        Array.from(ctx.querySelectorAll<T>(sel));

    const listeners = new AbortController();
    const { signal } = listeners;
    const timers: number[] = [];
    const undo: Array<() => void> = [];
    let alive = true;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- case files: region highlights and blueprint toggle ---------- */
    $$('.case').forEach((section) => {
        const anat = $('.anat', section);
        const regions = $$('.rg', section);
        $$('.call li', section).forEach((li, j) => {
            li.addEventListener('mouseenter', () => regions[j]?.classList.add('on'), { signal });
            li.addEventListener('mouseleave', () => regions[j]?.classList.remove('on'), { signal });
        });
        const toggle = $('.tg', section);
        toggle.addEventListener(
            'click',
            () => {
                const next = toggle.getAttribute('aria-pressed') !== 'true';
                toggle.setAttribute('aria-pressed', String(next));
                anat.classList.toggle('bp', next);
            },
            { signal }
        );
        undo.push(() => {
            toggle.setAttribute('aria-pressed', 'false');
            anat.classList.remove('bp');
        });
    });

    /* ---------- internal software rows: floating preview ---------- */
    const preview = $('#pv');
    $$('#rows .row').forEach((row) => {
        row.addEventListener(
            'mouseenter',
            () => {
                preview.replaceChildren();
                if (row.dataset.img) {
                    const image = document.createElement('img');
                    image.src = row.dataset.img;
                    image.alt = '';
                    preview.append(image);
                } else {
                    const card = document.createElement('div');
                    card.className = 'ph0';
                    card.textContent = row.dataset.name ?? '';
                    preview.append(card);
                }
                preview.classList.add('on');
            },
            { signal }
        );
        row.addEventListener('mouseleave', () => preview.classList.remove('on'), { signal });
    });

    /* ---------- the studio floor: drag, inertia, parallax ---------- */
    const field = $('#field');
    const floor = $$('#world > *').map((e, i) => ({
        e,
        x: Number(e.dataset.x),
        y: Number(e.dataset.y),
        d: Number(e.dataset.d),
        phase: 'float' in e.dataset ? (i * 2.4) % 6 : null,
    }));
    let px = 0,
        py = 0,
        tx = 0,
        ty = 0,
        vx = 0,
        vy = 0,
        drag = false,
        lastX = 0,
        lastY = 0,
        moved = 0,
        mx = 0,
        my = 0,
        floorActive = false;

    field.addEventListener(
        'pointerdown',
        (e) => {
            drag = true;
            moved = 0;
            lastX = e.clientX;
            lastY = e.clientY;
            vx = vy = 0;
        },
        { signal }
    );
    window.addEventListener(
        'pointermove',
        (e) => {
            mx = e.clientX / innerWidth - 0.5;
            my = e.clientY / innerHeight - 0.5;
            if (!drag) return;
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            lastX = e.clientX;
            lastY = e.clientY;
            moved += Math.abs(dx) + Math.abs(dy);
            tx += dx * 1.4;
            ty += dy * 1.4;
            vx = dx;
            vy = dy;
        },
        { signal }
    );
    const endDrag = () => {
        drag = false;
    };
    window.addEventListener('pointerup', endDrag, { signal });
    window.addEventListener('pointercancel', endDrag, { signal });
    // A drag that ends on a screen must not count as a click on it.
    field.addEventListener(
        'click',
        (e) => {
            if (moved > 8) {
                e.preventDefault();
                e.stopPropagation();
            }
        },
        { capture: true, signal }
    );

    const floorTick = (t: number) => {
        if (!alive) return;
        if (floorActive) {
            if (!drag) {
                tx += vx;
                ty += vy;
                vx *= 0.94;
                vy *= 0.94;
            }
            tx = Math.max(-1500, Math.min(1500, tx));
            ty = Math.max(-420, Math.min(420, ty));
            px += (tx - px) * 0.09;
            py += (ty - py) * 0.09;
            for (const o of floor) {
                const bob = o.phase !== null ? Math.sin(t / 1400 + o.phase) * 8 : 0;
                o.e.style.transform = `translate3d(${o.x + (px - mx * 60) * o.d}px,${o.y + (py - my * 40) * o.d + bob}px,0)`;
            }
        }
        requestAnimationFrame(floorTick);
    };
    requestAnimationFrame(floorTick);
    undo.push(() => floor.forEach((o) => (o.e.style.transform = '')));

    /* ---------- cursor ---------- */
    const cursor = $('#cur');
    const cursorLabel = $('b', cursor);
    let cx = 0,
        cy = 0,
        ax = 0,
        ay = 0;
    window.addEventListener(
        'pointermove',
        (e) => {
            cx = e.clientX;
            cy = e.clientY;
            const target = e.target instanceof Element ? e.target : null;
            const labelled = target?.closest<HTMLElement>('[data-cur]');
            if (labelled && root.contains(labelled)) {
                cursorLabel.textContent = labelled.dataset.cur ?? '';
                cursor.classList.add('lab');
            } else if (target && field.contains(target)) {
                cursorLabel.textContent = 'Drag';
                cursor.classList.add('lab');
            } else {
                cursor.classList.remove('lab');
            }
        },
        { signal }
    );
    const cursorTick = () => {
        if (!alive) return;
        ax += (cx - ax) * 0.25;
        ay += (cy - ay) * 0.25;
        cursor.style.transform = `translate3d(${ax}px,${ay}px,0)`;
        preview.style.left = `${ax}px`;
        preview.style.top = `${ay}px`;
        requestAnimationFrame(cursorTick);
    };
    requestAnimationFrame(cursorTick);

    /* ---------- smooth scrolling ---------- */
    let lenis: Lenis | null = null;
    let lenisRaf: ((time: number) => void) | null = null;
    if (!reducedMotion) {
        lenis = new Lenis({
            lerp: 0.09,
            // Anything outside the page itself (the chat widget, for example) keeps its own scrolling.
            prevent: (node) => !root.contains(node),
        });
        lenis.on('scroll', ScrollTrigger.update);
        lenisRaf = (time) => lenis?.raf(time * 1000);
        gsap.ticker.add(lenisRaf);
        gsap.ticker.lagSmoothing(0);
    }
    $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
        a.addEventListener(
            'click',
            (e) => {
                const id = a.getAttribute('href') ?? '';
                const target = id.length > 1 ? root.querySelector<HTMLElement>(`#${CSS.escape(id.slice(1))}`) : null;
                if (!target) return;
                e.preventDefault();
                if (lenis) lenis.scrollTo(target, { duration: 1.6 });
                else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
            },
            { signal }
        )
    );

    /* ---------- themes ---------- */
    const setTheme = (name?: string) => {
        const [bg, fg, accent] = THEMES[(name as ThemeName) || 'ink'] ?? THEMES.ink;
        root.style.setProperty('--bg', bg);
        root.style.setProperty('--fg', fg);
        root.style.setProperty('--ac', accent);
    };

    /* ---------- hero layout ---------- */
    const anatomy = $('#anatomy');
    const stack = $('.stack');
    const headline = $('#anatomy h1');
    const hero = { x: 0, s: 1 };
    const exploded = { s: 1, x: 0 };
    const isMobile = () => innerWidth <= 900;

    /** Places the phone beside the headline (measured, so it never covers it) and sizes the exploded view. */
    function layoutHero() {
        const W = innerWidth;
        const base = Math.min(1, innerHeight / 860);
        headline.style.fontSize = '';
        if (isMobile()) {
            hero.x = 0;
            hero.s = base * 0.5;
            exploded.s = base * 0.43;
        } else {
            const left = $('#anatomy .hl').offsetLeft;
            if (left + headline.offsetWidth > W * 0.6) {
                headline.style.fontSize = `${(parseFloat(getComputedStyle(headline).fontSize) * (W * 0.6 - left)) / headline.offsetWidth}px`;
            }
            const headlineRight = left + headline.offsetWidth;
            const available = W - headlineRight - 48 - 24;
            hero.s = Math.max(0.38, Math.min(base, available / 330));
            hero.x = headlineRight + 48 + available / 2 - W * 0.55;
            exploded.s = Math.min(base * 0.86, W / 1500);
        }
        const line = Math.max(40, Math.min((110 * exploded.s) / 0.86, W - (W * 0.55 + 250 * exploded.s + 62) - 300));
        const labelLeft = W * 0.55 + 250 * exploded.s + line + 34;
        const labelWidth = W - labelLeft - 28;
        anatomy.classList.toggle('stk', isMobile() || labelWidth < 285);
        exploded.x = !isMobile() && labelWidth < 285 ? W * 0.1 : 0;
        anatomy.style.setProperty('--ll', `${labelLeft}px`);
        anatomy.style.setProperty('--lw', `${Math.min(300, labelWidth)}px`);
        anatomy.style.setProperty('--ln', `${line}px`);
        $$('.lab').forEach((label) => {
            label.style.top = `calc(50% + ${((Number(label.dataset.i) - 2) * GAP * K * exploded.s) / 0.86 - 30}px)`;
        });
    }
    undo.push(() => {
        headline.style.fontSize = '';
        anatomy.classList.remove('stk');
        ['--ll', '--lw', '--ln'].forEach((p) => anatomy.style.removeProperty(p));
        $$('.lab').forEach((label) => (label.style.top = ''));
    });

    /* ---------- everything GSAP ---------- */
    const loader = $('#ld');
    const loaderCount = $('.n', loader);
    const chapter = $('#chap');
    const chapterNumber = $('#chn');
    const chapterTitle = $('#cht');
    const nav = $('nav');
    const counters = $$('[data-n]');

    let loaderSeen = reducedMotion;
    try {
        loaderSeen = loaderSeen || sessionStorage.getItem(LOADER_SEEN_KEY) === '1';
    } catch {
        /* storage unavailable: just play the loader */
    }

    const ctx = gsap.context(() => {
        layoutHero();
        ScrollTrigger.addEventListener('refreshInit', layoutHero);

        /* loader, then the hero comes in */
        const count = { v: 0 };
        gsap.set('#anatomy h1 .l>span', { yPercent: 110 });
        gsap.set('#anatomy .hl .mono,#anatomy .sub,.scrollcue', { opacity: 0, y: 20 });
        gsap.set(stack, { rotateY: -24, rotateX: 8, rotateZ: 3, x: hero.x, scale: hero.s });
        gsap.set('.rig', { opacity: 0, scale: 0.85 });

        const intro = gsap.timeline({
            onComplete: () => {
                try {
                    sessionStorage.setItem(LOADER_SEEN_KEY, '1');
                } catch {
                    /* ignore */
                }
            },
        });
        if (loaderSeen) {
            intro.to(loader, { autoAlpha: 0, duration: 0.35, ease: 'power2.out' }).set(loader, { display: 'none' });
        } else {
            intro
                .to('#ld path,#ld circle,#ld line', { strokeDashoffset: 0, duration: 1.2, stagger: 0.08, ease: 'power2.inOut' })
                .to(
                    count,
                    {
                        v: 100,
                        duration: 1.4,
                        ease: 'power2.inOut',
                        onUpdate: () => {
                            loaderCount.textContent = String(Math.round(count.v)).padStart(3, '0');
                        },
                    },
                    0
                )
                .to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=.1')
                .set(loader, { display: 'none' });
        }
        intro
            .to('#anatomy h1 .l>span', { yPercent: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out' }, loaderSeen ? 0.1 : '-=.5')
            .to('.rig', { opacity: 1, scale: 1, duration: 1.4, ease: 'expo.out' }, '<')
            .to('#anatomy .hl .mono,#anatomy .sub,.scrollcue', { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, '-=.9');

        /* the phone leans toward the pointer */
        const rig = $('.rig');
        const tilt = { x: 0, y: 0 };
        window.addEventListener(
            'pointermove',
            (e) => {
                gsap.to(tilt, {
                    x: (e.clientY / innerHeight - 0.5) * -10,
                    y: (e.clientX / innerWidth - 0.5) * 14,
                    duration: 0.8,
                    overwrite: true,
                    onUpdate: () => {
                        gsap.set(rig, { rotateX: tilt.x, rotateY: tilt.y, transformPerspective: 1800 });
                    },
                });
            },
            { signal }
        );

        /* scroll takes the phone apart, layer by layer */
        const layers = $$('.ly');
        const labels = $$('.lab');
        const index = (e: HTMLElement) => Number(e.dataset.i);
        const explode = gsap.timeline({
            scrollTrigger: {
                trigger: anatomy,
                start: 'top top',
                end: '+=340%',
                pin: true,
                scrub: 0.7,
                anticipatePin: 1,
                invalidateOnRefresh: true,
            },
        });
        explode
            .to('#anatomy .hl', { autoAlpha: 0, x: -80, duration: 0.12 }, 0)
            .to('.scrollcue', { autoAlpha: 0, duration: 0.05 }, 0)
            .fromTo(
                stack,
                { x: () => hero.x, scale: () => hero.s, rotateX: 8, rotateY: -24, rotateZ: 3 },
                { x: () => exploded.x, scale: () => exploded.s, rotateX: 58, rotateY: 0, rotateZ: 0, duration: 0.2, ease: 'power2.inOut' },
                0
            )
            .to('.spin', { rotateZ: -38, duration: 0.2, ease: 'power2.inOut' }, 0)
            .to('.ly.pnl', { opacity: 1, duration: 0.08 }, 0.08)
            .to('.an2', { autoAlpha: 1, duration: 0.1 }, 0.14);
        layers.forEach((layer) => {
            explode.to(layer, { z: (2 - index(layer)) * GAP, duration: 0.22, ease: 'power3.out' }, 0.1);
        });
        labels.forEach((label) => {
            const i = index(label);
            const at = 0.2 + i * 0.11;
            explode
                .fromTo(label, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.07 }, at)
                .fromTo(label, { '--sx': 0 }, { '--sx': 1, duration: 0.07 }, at);
            if (i) {
                explode.to(
                    labels.filter((other) => index(other) === i - 1),
                    { opacity: () => (anatomy.classList.contains('stk') ? 0 : 1), duration: 0.04 },
                    at - 0.02
                );
            }
            explode
                .to(layers.filter((layer) => index(layer) !== i), { opacity: 0.28, duration: 0.05 }, at)
                .to(layers.filter((layer) => index(layer) === i), { opacity: 1, duration: 0.05 }, at);
        });
        explode
            .to(layers, { opacity: 1, duration: 0.05 }, 0.8)
            .to(labels, { opacity: 0, duration: 0.05 }, 0.82)
            .to('.an2', { autoAlpha: 0, duration: 0.05 }, 0.82)
            .to(layers, { z: 0, duration: 0.14, ease: 'power3.in' }, 0.84)
            .to('.ly.pnl', { opacity: 0, duration: 0.03 }, 0.97)
            .to(stack, { rotateX: 0, duration: 0.16, ease: 'power2.inOut' }, 0.84)
            .to('.spin', { rotateZ: 0, duration: 0.16, ease: 'power2.inOut' }, 0.84);

        /* per-section colour world and chapter marker (must be created after the pin above) */
        $$('[data-ch]').forEach((section, i) => {
            ScrollTrigger.create({
                trigger: section,
                start: 'top 55%',
                end: 'bottom 55%',
                onToggle: (self) => {
                    if (!self.isActive) return;
                    setTheme(section.dataset.theme);
                    chapterNumber.textContent = String(i + 1).padStart(2, '0');
                    chapterTitle.textContent = section.dataset.ch ?? '';
                },
            });
        });
        gsap.to('#chap u', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

        /* the floor only animates while it is on screen; its screens load just before that */
        ScrollTrigger.create({
            trigger: field,
            start: 'top bottom',
            end: 'bottom top',
            onToggle: (self) => {
                floorActive = self.isActive;
            },
        });
        ScrollTrigger.create({
            trigger: field,
            start: 'top bottom+=150%',
            once: true,
            onEnter: () => $$<HTMLImageElement>('img', field).forEach((image) => (image.loading = 'eager')),
        });

        /* reveals */
        $$('.rv').forEach((e) => {
            gsap.to(e, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 92%' } });
        });
        $$('.case').forEach((section) => {
            gsap.from($$('.name .ch', section), {
                yPercent: 120,
                rotate: 8,
                opacity: 0,
                duration: 1,
                stagger: 0.035,
                ease: 'expo.out',
                scrollTrigger: { trigger: $('.name', section), start: 'top 88%' },
            });
            gsap.fromTo(
                $('.anat .ph', section),
                { rotate: -7, y: 90 },
                { rotate: 0, y: 0, ease: 'none', scrollTrigger: { trigger: $('.split', section), start: 'top 95%', end: 'center 55%', scrub: 0.6 } }
            );
            gsap.from($$('.call li', section), {
                opacity: 0,
                x: 40,
                stagger: 0.08,
                duration: 0.8,
                ease: 'expo.out',
                scrollTrigger: { trigger: $('.call', section), start: 'top 85%' },
            });
            const figures = $$('.fan figure', section);
            figures.forEach((figure, i) => {
                const off = i - (figures.length - 1) / 2;
                gsap.fromTo(
                    figure,
                    // On phones the screens sit in a swipeable row, so they only rise into place.
                    {
                        xPercent: () => (isMobile() ? 0 : -off * 92),
                        rotate: () => (isMobile() ? 0 : off * -7),
                        y: () => (isMobile() ? 50 + i * 26 : 160 - Math.abs(off) * 20),
                    },
                    {
                        xPercent: 0,
                        rotate: () => (isMobile() ? 0 : off * 2.2),
                        y: () => (isMobile() ? 0 : Math.abs(off) * 18),
                        ease: 'none',
                        scrollTrigger: {
                            trigger: $('.fan', section),
                            start: 'top 100%',
                            end: () => (isMobile() ? 'top 65%' : 'top 30%'),
                            scrub: 0.7,
                            invalidateOnRefresh: true,
                        },
                    }
                );
            });
            gsap.from($$('.feat span', section), {
                opacity: 0,
                y: 20,
                scale: 0.9,
                stagger: 0.04,
                duration: 0.6,
                ease: 'back.out(2)',
                scrollTrigger: { trigger: $('.feat', section), start: 'top 92%' },
            });
            // Flash the blueprint view once as the annotated screen arrives.
            ScrollTrigger.create({
                trigger: $('.anat', section),
                start: 'top 40%',
                once: true,
                onEnter: () => {
                    const toggle = $('.tg', section);
                    if (toggle.getAttribute('aria-pressed') === 'true') return;
                    toggle.click();
                    timers.push(
                        window.setTimeout(() => {
                            if (toggle.getAttribute('aria-pressed') === 'true') toggle.click();
                        }, 2200)
                    );
                },
            });
        });
        gsap.from('.row', { opacity: 0, y: 30, stagger: 0.07, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '#rows', start: 'top 85%' } });
        gsap.to('.steps', { '--p': 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 80%', end: 'top 35%', scrub: 0.5 } });
        gsap.from('.st', { opacity: 0, y: 30, stagger: 0.12, duration: 0.8, scrollTrigger: { trigger: '.steps', start: 'top 80%' } });
        counters.forEach((counter) => {
            const value = Number(counter.dataset.n);
            const state = { v: value > 100 ? value - 40 : 0 };
            counter.textContent = String(Math.round(state.v));
            gsap.to(state, {
                v: value,
                duration: 1.6,
                ease: 'power2.out',
                onUpdate: () => {
                    counter.textContent = String(Math.round(state.v));
                },
                scrollTrigger: { trigger: counter, start: 'top 90%' },
            });
        });
        gsap.from('#go h2', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#go', start: 'top 60%' } });

        /* magnetic buttons */
        $$('[data-mag]').forEach((button) => {
            button.addEventListener(
                'pointermove',
                (e) => {
                    const r = button.getBoundingClientRect();
                    gsap.to(button, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4 });
                },
                { signal }
            );
            button.addEventListener('pointerleave', () => gsap.to(button, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.4)' }), { signal });
        });

        /* the chapter marker makes room for the footer */
        ScrollTrigger.create({
            trigger: '#go footer',
            start: 'top bottom',
            onToggle: (self) => chapter.classList.toggle('off', self.isActive),
        });

        /* the nav steps aside while scrolling down */
        ScrollTrigger.create({
            start: 0,
            end: 'max',
            onUpdate: (self) => {
                nav.classList.toggle('hid', self.direction === 1 && self.scroll() > 300);
                nav.classList.toggle('sol', self.scroll() > 40);
            },
        });
    }, root);

    const refresh = () => {
        if (alive) ScrollTrigger.refresh();
    };
    window.addEventListener('load', refresh, { signal });
    document.fonts?.ready.then(refresh);

    // Arriving from another page on a section link (/#book): the pinned hero, fonts and late images change the
    // page height after the browser has already jumped. Stay on the section until the layout settles or the
    // visitor takes over.
    const arrivedAt = location.hash.length > 1 ? root.querySelector<HTMLElement>(`#${CSS.escape(location.hash.slice(1))}`) : null;
    if (arrivedAt) {
        const settle = () => {
            if (!alive) return;
            if (lenis) {
                lenis.resize();
                lenis.scrollTo(arrivedAt, { immediate: true, force: true });
            } else arrivedAt.scrollIntoView();
        };
        const height = new ResizeObserver(settle);
        const letGo = () => {
            height.disconnect();
            ScrollTrigger.removeEventListener('refresh', settle);
        };
        height.observe(root);
        ScrollTrigger.addEventListener('refresh', settle);
        ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => window.addEventListener(type, letGo, { signal, passive: true }));
        timers.push(window.setTimeout(letGo, 3000));
        undo.push(letGo);
    }

    return () => {
        alive = false;
        listeners.abort();
        timers.forEach((id) => clearTimeout(id));
        ScrollTrigger.removeEventListener('refreshInit', layoutHero);
        ctx.revert();
        if (lenisRaf) gsap.ticker.remove(lenisRaf);
        lenis?.destroy();
        undo.forEach((fn) => fn());
        counters.forEach((counter) => (counter.textContent = counter.dataset.n ?? ''));
        loaderCount.textContent = '000';
        nav.classList.remove('hid', 'sol');
        chapter.classList.remove('off');
        cursor.classList.remove('lab');
        cursor.style.transform = '';
        preview.classList.remove('on');
        preview.replaceChildren();
        ['--bg', '--fg', '--ac'].forEach((p) => root.style.removeProperty(p));
    };
}
