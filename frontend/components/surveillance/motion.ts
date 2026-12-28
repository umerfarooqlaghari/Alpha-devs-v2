import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { THEMES, type ThemeName } from '@/components/home/data';

/**
 * Page motion for Alpha Surveillance and the service landing pages: smooth scrolling, the colour change between sections, the cursor and
 * the nav. The camera view runs on its own (scene.ts). Returns a function that undoes everything.
 */
export function initSurveillance(root: HTMLElement): () => void {
    gsap.registerPlugin(ScrollTrigger);

    const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
    const $$ = <T extends HTMLElement = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
    const listeners = new AbortController();
    const { signal } = listeners;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let alive = true;

    /* ---------- cursor ---------- */
    const cursor = $('#cur');
    const cursorLabel = cursor.querySelector('b')!;
    const moveX = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3' });
    const moveY = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3' });
    window.addEventListener(
        'pointermove',
        (e) => {
            moveX(e.clientX);
            moveY(e.clientY);
            const labelled = e.target instanceof Element ? e.target.closest('[data-cur]') : null;
            if (labelled) cursorLabel.textContent = labelled.getAttribute('data-cur');
            cursor.classList.toggle('lab', !!labelled);
        },
        { signal }
    );

    /* ---------- smooth scrolling ---------- */
    let lenis: Lenis | null = null;
    const raf = (time: number) => lenis?.raf(time * 1000);
    if (!reduced) {
        lenis = new Lenis({ lerp: 0.09, prevent: (node) => !root.contains(node) });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
    }
    $$<HTMLAnchorElement>('main a[href^="#"],nav a[href^="#"]').forEach((a) =>
        a.addEventListener(
            'click',
            (e) => {
                const target = $(a.getAttribute('href')!);
                if (!target) return;
                e.preventDefault();
                if (lenis) lenis.scrollTo(target, { duration: 1.4 });
                else target.scrollIntoView();
            },
            { signal }
        )
    );

    const setTheme = (name?: string) => {
        const [bg, fg, accent] = THEMES[(name as ThemeName) || 'ink'] ?? THEMES.ink;
        root.style.setProperty('--bg', bg);
        root.style.setProperty('--fg', fg);
        root.style.setProperty('--ac', accent);
    };

    const nav = $('nav');
    const ctx = gsap.context(() => {
        $$('[data-theme]').forEach((section) => {
            ScrollTrigger.create({
                trigger: section,
                start: 'top 55%',
                end: 'bottom 55%',
                onToggle: (self) => self.isActive && setTheme(section.dataset.theme),
            });
        });
        ScrollTrigger.create({
            start: 0,
            end: 'max',
            onUpdate: (self) => {
                nav.classList.toggle('hid', self.direction === 1 && self.scroll() > 300);
                nav.classList.toggle('sol', self.scroll() > 40);
            },
        });

        if (reduced) {
            gsap.set('.rv', { opacity: 1, y: 0 });
            gsap.set($$('.path,.steps'), { '--p': 1 });
            return;
        }

        $$('.rv').forEach((e) => {
            gsap.to(e, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 92%' } });
        });
        // The signal travels along the line as you scroll, and each drawing wakes up when it gets there.
        const steps = $$('.path li');
        if (steps.length) gsap.to('.path', {
            '--p': 1,
            ease: 'none',
            scrollTrigger: {
                trigger: '.path',
                start: 'top 78%',
                end: () => (innerWidth <= 900 ? 'bottom 62%' : 'top 28%'),
                scrub: 0.5,
                invalidateOnRefresh: true,
                onUpdate: (self) => steps.forEach((li, i) => li.classList.toggle('on', self.progress >= (i + 0.15) / steps.length)),
            },
        });
        gsap.to('.steps', { '--p': 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 80%', end: 'top 35%', scrub: 0.5 } });

        $$('[data-mag]').forEach((button) => {
            button.addEventListener(
                'pointermove',
                (e) => {
                    if (e.pointerType !== 'mouse') return;
                    const r = button.getBoundingClientRect();
                    gsap.to(button, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4 });
                },
                { signal }
            );
            button.addEventListener('pointerleave', () => gsap.to(button, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.4)' }), { signal });
        });
    }, root);

    const refresh = () => {
        if (alive) ScrollTrigger.refresh();
    };
    window.addEventListener('load', refresh, { signal });
    document.fonts?.ready.then(refresh);

    return () => {
        alive = false;
        listeners.abort();
        ctx.revert();
        gsap.killTweensOf(cursor);
        gsap.ticker.remove(raf);
        lenis?.destroy();
        nav.classList.remove('hid', 'sol');
        ['--bg', '--fg', '--ac'].forEach((p) => root.style.removeProperty(p));
    };
}
