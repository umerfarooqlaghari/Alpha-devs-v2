'use client';

import Link from 'next/link';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { Project } from '@/lib/types';
import { img } from '@/lib/media';

/**
 * The work archive as a typographic index rather than a card grid.
 *
 * Hovering a row summons a preview that tracks the cursor. The image is moved
 * with a transform written straight to the node inside a rAF — putting the
 * pointer position into React state would re-render the whole list on every
 * mousemove. Keyboard users get the same preview anchored to the focused row,
 * and the filter rail is plain buttons so the list stays operable without a
 * pointer at all.
 */
export default function WorkIndex({ projects }: { projects: Project[] }) {
    const [active, setActive] = useState('All');
    const [hovered, setHovered] = useState<string | null>(null);

    const peekRef = useRef<HTMLDivElement>(null);
    const frame = useRef<number | null>(null);
    const target = useRef({ x: 0, y: 0 });

    const categories = useMemo(() => {
        const counts = new Map<string, number>();
        projects.forEach((p) => counts.set(p.category, (counts.get(p.category) || 0) + 1));
        return [
            { name: 'All', count: projects.length },
            ...[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
        ];
    }, [projects]);

    const visible = active === 'All' ? projects : projects.filter((p) => p.category === active);

    const move = useCallback((x: number, y: number) => {
        target.current = { x, y };
        if (frame.current !== null) return;
        frame.current = requestAnimationFrame(() => {
            frame.current = null;
            const node = peekRef.current;
            if (node) {
                node.style.transform =
                    `translate3d(${target.current.x}px, ${target.current.y}px, 0) translate(-50%, -50%)`;
            }
        });
    }, []);

    const onPointerMove = useCallback(
        (e: React.PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            move(e.clientX, e.clientY);
        },
        [move]
    );

    const enter = useCallback(
        (project: Project, el: HTMLElement) => {
            setHovered(project.id);
            // Anchor to the row when arriving by keyboard (no pointer coords yet).
            const r = el.getBoundingClientRect();
            if (target.current.x === 0 && target.current.y === 0) {
                move(r.right - r.width * 0.28, r.top + r.height / 2);
            }
        },
        [move]
    );

    const current = visible.find((p) => p.id === hovered) || null;
    const cover = current ? current.thumbnail || current.heroImage : null;

    return (
        <div>
            {/* Filters */}
            {categories.length > 2 && (
                <div className="no-bar edge-fade -mx-[var(--shell)] mb-4 overflow-x-auto px-[var(--shell)] pb-1">
                    <div className="flex w-max items-center gap-6">
                        {categories.map((cat) => {
                            const on = active === cat.name;
                            return (
                                <button
                                    key={cat.name}
                                    onClick={() => setActive(cat.name)}
                                    aria-pressed={on}
                                    className={`group flex items-baseline gap-1.5 py-2 text-sm transition-colors duration-300 ${
                                        on ? 'text-[var(--color-bone)]' : 'text-[var(--color-ash-dim)] hover:text-[var(--color-ash)]'
                                    }`}
                                >
                                    <span className="wipe">{cat.name}</span>
                                    <span className="font-mono text-[10px] text-[var(--color-ash-dim)]">
                                        {String(cat.count).padStart(2, '0')}
                                    </span>
                                    {on && <span className="ml-1 h-1 w-1 rounded-full bg-[var(--color-signal)]" />}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Index */}
            <ul
                className="index-list border-t border-[var(--hairline)]"
                onPointerMove={onPointerMove}
                onPointerLeave={() => setHovered(null)}
            >
                {visible.map((project, i) => (
                    <li key={project.id}>
                        <Link
                            href={`/work/${project.slug}`}
                            onPointerEnter={(e) => enter(project, e.currentTarget)}
                            onFocus={(e) => enter(project, e.currentTarget)}
                            onBlur={() => setHovered(null)}
                            className="row grid-cols-[2.5rem_1fr] items-baseline sm:grid-cols-[3.5rem_1fr_10rem_5rem] md:grid-cols-[4rem_1fr_15rem_6rem]"
                        >
                            <span className="mono !text-[10px]">{String(i + 1).padStart(2, '0')}</span>

                            <span className="row-title min-w-0">
                                <span className="block truncate text-[clamp(1.35rem,3.6vw,2.6rem)] font-medium tracking-[-0.035em]">
                                    {project.title}
                                </span>
                                <span className="mt-1.5 block truncate text-xs text-[var(--color-ash-dim)] sm:hidden">
                                    {project.clientName} — {project.category}
                                </span>
                            </span>

                            <span className="mono hidden truncate sm:block">{project.clientName}</span>
                            <span className="mono hidden truncate text-right sm:block">
                                {project.year || project.category}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>

            {visible.length === 0 && (
                <p className="py-20 text-center text-sm text-[var(--color-ash-dim)]">
                    Nothing filed under {active} yet.
                </p>
            )}

            {/* Cursor-tracked preview */}
            <div ref={peekRef} className={`peek hidden md:block ${current && cover ? 'on' : ''}`} aria-hidden>
                {cover && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={img(cover, 700)} alt="" className="peek-img h-full w-full object-cover" />
                )}
            </div>
        </div>
    );
}
