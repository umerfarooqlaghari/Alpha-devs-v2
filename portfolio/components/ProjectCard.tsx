import Link from 'next/link';
import type { Project } from '@/lib/types';
import { img } from '@/lib/media';

type Size = 'feature' | 'standard' | 'wide';

const RATIO: Record<Size, string> = {
    feature: '16 / 11',
    wide: '16 / 9',
    standard: '4 / 3',
};

/**
 * Deliberately monochrome. Client imagery is desaturated until hover and
 * metrics are set in bone rather than a per-project colour — a grid of cards
 * each glowing in its own brand hue turned the page into a swatch book. The
 * client's accent is saved for its case study, where only one is on screen.
 */
export default function ProjectCard({
    project,
    size = 'standard',
    index,
}: {
    project: Project;
    size?: Size;
    index?: number;
}) {
    const cover = project.thumbnail || project.heroImage;
    const isFeature = size === 'feature';

    return (
        <Link href={`/work/${project.slug}`} className="card group flex h-full flex-col">
            {/* Cover */}
            <div
                className={`wash relative overflow-hidden ${isFeature ? 'min-h-[16rem] flex-1' : ''}`}
                style={isFeature ? undefined : { aspectRatio: RATIO[size] }}
            >
                {cover ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                        src={img(cover, isFeature ? 1500 : 850)}
                        alt={project.title}
                        loading="lazy"
                        decoding="async"
                        className="duo h-full w-full object-cover group-hover:scale-[1.03]"
                    />
                ) : (
                    <div className="grid h-full w-full place-items-center bg-[var(--color-ink-2)]">
                        <span className="mono">{project.clientName}</span>
                    </div>
                )}

                {/* Index number, top-left, sitting on the image like a plate number */}
                {typeof index === 'number' && (
                    <span className="mono absolute left-5 top-4 !text-[10px] !text-[var(--color-bone)]/70">
                        {String(index + 1).padStart(2, '0')}
                    </span>
                )}

                <span className="mono absolute right-5 top-4 !text-[10px] !text-[var(--color-bone)]/70">
                    {project.category}
                </span>

                {project.clientLogo && (
                    <span className="absolute bottom-4 left-5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={img(project.clientLogo, 220)}
                            alt={project.clientName}
                            className="h-4 w-auto max-w-[110px] object-contain opacity-55 grayscale transition-opacity duration-500 group-hover:opacity-90"
                        />
                    </span>
                )}
            </div>

            {/* Body */}
            <div className={`flex flex-col ${isFeature ? 'gap-5 p-7 sm:p-9' : 'flex-1 gap-3 p-6'}`}>
                <div className="flex items-center gap-2.5">
                    <span className="mono truncate">{project.clientName}</span>
                    {project.year && (
                        <>
                            <span className="h-px w-4 bg-[var(--hairline-lit)]" />
                            <span className="mono">{project.year}</span>
                        </>
                    )}
                </div>

                <h3
                    className={`display font-medium ${
                        isFeature ? 'text-[clamp(1.75rem,3.4vw,2.75rem)]' : 'text-xl'
                    }`}
                >
                    {project.title}
                </h3>

                <p className={`text-sm leading-relaxed text-[var(--color-ash)] ${isFeature ? 'max-w-xl' : 'line-clamp-2'}`}>
                    {project.summary}
                </p>

                {project.metrics.length > 0 && (
                    <div className="flex flex-wrap gap-x-10 gap-y-4 pt-2">
                        {project.metrics.slice(0, isFeature ? 3 : 2).map((metric) => (
                            <div key={metric.id}>
                                <p
                                    className={`display font-medium tabular-nums ${
                                        isFeature ? 'text-3xl' : 'text-xl'
                                    }`}
                                >
                                    {metric.value}
                                </p>
                                <p className="mono mt-1.5 !text-[10px] !tracking-[0.14em]">{metric.label}</p>
                            </div>
                        ))}
                    </div>
                )}

                {isFeature && project.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.techStack.slice(0, 6).map((tech) => (
                            <span key={tech} className="chip">{tech}</span>
                        ))}
                    </div>
                )}

                <span className="mt-auto flex items-center gap-2 pt-4 text-sm">
                    <span className="wipe">Case study</span>
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden
                        className="transition-transform duration-500 group-hover:translate-x-1.5">
                        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.3"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
            </div>
        </Link>
    );
}
