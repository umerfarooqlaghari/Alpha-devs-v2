'use client';

import { useCallback } from 'react';

type Tag = 'div' | 'section' | 'li' | 'article' | 'header' | 'figure' | 'span' | 'h1' | 'h2';

/**
 * Scroll-triggered entrance.
 *
 * Stateless by design: it toggles the class on the DOM node directly rather
 * than through React state, so a re-render can never re-hide revealed content,
 * and one shared observer serves every instance. Anything already in view when
 * it mounts is revealed on the next frame so the hero still animates without
 * waiting for a scroll that may never come.
 *
 * mode="rise" clips the element and slides its child up from the baseline —
 * used for headlines, where a plain fade reads as cheap.
 */
let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
    if (typeof IntersectionObserver === 'undefined') return null;
    if (!observer) {
        observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in');
                        observer?.unobserve(entry.target);
                    }
                }
            },
            { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
        );
    }
    return observer;
}

export default function Reveal({
    children,
    delay = 0,
    className = '',
    as = 'div',
    mode = 'fade',
}: {
    children: React.ReactNode;
    delay?: number;
    className?: string;
    as?: Tag;
    mode?: 'fade' | 'rise';
}) {
    const attach = useCallback((node: HTMLElement | null) => {
        if (!node || node.classList.contains('in')) return;

        const obs = getObserver();
        if (!obs) {
            node.classList.add('in');
            return;
        }

        const rect = node.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            requestAnimationFrame(() => requestAnimationFrame(() => node.classList.add('in')));
            return;
        }

        obs.observe(node);
    }, []);

    const Component = as as React.ElementType;

    return (
        <Component
            ref={attach}
            className={`${mode === 'rise' ? 'rise' : 'reveal'} ${className}`}
            style={{ ['--delay' as string]: `${delay}ms` }}
        >
            {mode === 'rise' ? <span>{children}</span> : children}
        </Component>
    );
}
