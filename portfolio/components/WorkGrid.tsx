'use client';

import { useMemo, useState } from 'react';
import type { Project } from '@/lib/types';
import ProjectCard from './ProjectCard';

export default function WorkGrid({ projects }: { projects: Project[] }) {
    const [active, setActive] = useState('All');

    const categories = useMemo(() => {
        const counts = new Map<string, number>();
        projects.forEach((p) => counts.set(p.category, (counts.get(p.category) || 0) + 1));
        return [
            { name: 'All', count: projects.length },
            ...[...counts.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([name, count]) => ({ name, count })),
        ];
    }, [projects]);

    const visible = active === 'All' ? projects : projects.filter((p) => p.category === active);

    return (
        <div>
            {/* Filters */}
            {categories.length > 2 && (
                <div className="no-bar edge-fade -mx-[var(--shell)] mb-10 overflow-x-auto px-[var(--shell)] pb-1">
                    <div className="flex w-max gap-2">
                        {categories.map((cat) => {
                            const isActive = active === cat.name;
                            return (
                                <button
                                    key={cat.name}
                                    onClick={() => setActive(cat.name)}
                                    aria-pressed={isActive}
                                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all duration-300 ${
                                        isActive
                                            ? 'border-transparent bg-[var(--color-bone)] text-[#07070C]'
                                            : 'border-[var(--hairline)] bg-white/[0.03] text-[var(--color-ash)] hover:border-[var(--hairline-lit)] hover:text-[var(--color-bone)]'
                                    }`}
                                >
                                    {cat.name}
                                    <span className={`text-[11px] ${isActive ? 'text-[#07070C]/50' : 'text-[var(--color-ash-dim)]'}`}>
                                        {cat.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Grid */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                ))}
            </div>

            {visible.length === 0 && (
                <p className="py-16 text-center text-sm text-[var(--color-ash-dim)]">
                    No projects in this category yet.
                </p>
            )}
        </div>
    );
}
