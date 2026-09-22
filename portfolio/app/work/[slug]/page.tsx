import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import { getProject, getProjects } from '@/lib/api';
import { img } from '@/lib/media';
import Reveal from '@/components/Reveal';
import ProjectCard from '@/components/ProjectCard';
import DemoBanner from '@/components/DemoBanner';

const MAIN_SITE = process.env.NEXT_PUBLIC_MAIN_SITE_URL || 'https://alphadevs.co';

export const revalidate = 60;

export async function generateStaticParams() {
    const projects = await getProjects();
    return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>): Promise<Metadata> {
    const { slug } = await params;
    const project = await getProject(slug);
    if (!project) return { title: 'Case study not found' };

    const image = project.heroImage || project.thumbnail;
    return {
        title: `${project.title} — ${project.clientName}`,
        description: project.summary,
        openGraph: {
            title: `${project.title} — ${project.clientName}`,
            description: project.summary,
            type: 'article',
            ...(image ? { images: [{ url: img(image, 1200) }] } : {}),
        },
    };
}

/* ------------------------------------------------------------------ */

function MetaItem({ label, value, last }: { label: string; value: string; last?: boolean }) {
    return (
        <div className={`py-6 ${last ? '' : 'sm:pr-8'}`}>
            <p className="mono mb-2">{label}</p>
            <p className="text-sm">{value}</p>
        </div>
    );
}

/* ------------------------------------------------------------------ */

export default async function CaseStudyPage({ params }: PageProps<'/work/[slug]'>) {
    const { slug } = await params;
    const project = await getProject(slug);

    if (!project || project.status === 'DRAFT') notFound();

    const all = await getProjects();
    const next = all.filter((p) => p.slug !== project.slug)[0];

    // One project is on screen at a time here, so its accent can carry identity
    // without turning the site into a swatch book the way a grid of them did.
    const brand = project.brandColor || '#EDEBE6';
    const hero = project.heroImage || project.thumbnail;

    const meta = [
        project.clientName && { label: 'Client', value: project.clientName },
        project.industry && { label: 'Industry', value: project.industry },
        project.year && { label: 'Year', value: project.year },
        project.duration && { label: 'Duration', value: project.duration },
        project.teamSize && { label: 'Team', value: project.teamSize },
    ].filter(Boolean) as { label: string; value: string }[];

    const pillars = [
        project.challenge && { label: 'The challenge', body: project.challenge },
        project.solution && { label: 'What we built', body: project.solution },
        project.outcome && { label: 'The outcome', body: project.outcome },
    ].filter(Boolean) as { label: string; body: string }[];

    return (
        <>
            <DemoBanner show={project.id.startsWith('demo-')} />

            <article>
                {/* ============================ HERO ============================ */}
                <header className="relative overflow-hidden pb-14 pt-36 sm:pt-44">
                    <div className="grid-veil" aria-hidden />
                    <div className="tooth" aria-hidden />

                    <div className="shell relative z-10">
                        <Reveal>
                            <div className="rule mb-14">
                                <Link href="/#work" className="mono transition-colors hover:text-[var(--color-bone)]">
                                    ← All work
                                </Link>
                                <span className="mono !text-[var(--color-ash)]">{project.category}</span>
                                {project.clientLogo && (
                                    <span className="ml-auto hidden sm:block">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={img(project.clientLogo, 240)} alt={project.clientName}
                                            className="h-4 w-auto max-w-[130px] object-contain opacity-60 grayscale" />
                                    </span>
                                )}
                            </div>
                        </Reveal>

                        <h1 className="display max-w-[15ch] text-[clamp(2.5rem,8vw,7rem)]">
                            <Reveal mode="rise">{project.title}</Reveal>
                        </h1>

                        <div className="mt-12 grid gap-8 border-t border-[var(--hairline)] pt-8 md:grid-cols-[1fr_auto] md:items-end">
                            <Reveal delay={160}>
                                <p className="max-w-xl text-base leading-relaxed text-[var(--color-ash)]">
                                    {project.summary}
                                </p>
                            </Reveal>

                            {(project.liveUrl || project.caseStudyUrl || project.repoUrl) && (
                                <Reveal delay={240}>
                                    <div className="flex flex-wrap gap-3">
                                        {project.liveUrl && (
                                            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                                                Visit live site
                                                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
                                                    <path d="M6 3h7v7M13 3L4 12" stroke="currentColor" strokeWidth="1.3"
                                                        strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </a>
                                        )}
                                        {project.caseStudyUrl && (
                                            <a href={project.caseStudyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                                                External write-up
                                            </a>
                                        )}
                                        {project.repoUrl && (
                                            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                                                Repository
                                            </a>
                                        )}
                                    </div>
                                </Reveal>
                            )}
                        </div>
                    </div>
                </header>

                {/* ========================== HERO MEDIA ======================== */}
                {(hero || project.videoUrl) && (
                    <div className="shell">
                        <Reveal>
                            <div className="wash group relative overflow-hidden border border-[var(--hairline)]"
                                style={{ aspectRatio: '16 / 9' }}>
                                {project.videoUrl ? (
                                    <video src={project.videoUrl} poster={hero ? img(hero, 1600) : undefined}
                                        autoPlay muted loop playsInline className="duo h-full w-full object-cover" />
                                ) : (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img src={img(hero!, 1900)} alt={project.title} className="duo h-full w-full object-cover" />
                                )}
                            </div>
                        </Reveal>
                    </div>
                )}

                {/* ============================ META ============================ */}
                {meta.length > 0 && (
                    <div className="shell">
                        <Reveal>
                            <div className="grid grid-cols-2 divide-x divide-[var(--hairline)] border-b border-[var(--hairline)] sm:grid-cols-3 lg:grid-cols-5">
                                {meta.map((item, i) => (
                                    <div key={item.label} className={i === 0 ? '' : 'pl-6'}>
                                        <MetaItem label={item.label} value={item.value} last={i === meta.length - 1} />
                                    </div>
                                ))}
                            </div>
                        </Reveal>
                    </div>
                )}

                {/* =========================== METRICS ========================== */}
                {project.metrics.length > 0 && (
                    <section className="shell py-20 sm:py-28">
                        <Reveal className="rule mb-12">
                            <span className="mono">01</span>
                            <span className="mono !text-[var(--color-ash)]">Results</span>
                        </Reveal>
                        <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                            {project.metrics.map((metric, i) => (
                                <Reveal key={metric.id} delay={i * 90}>
                                    <p className="display text-[clamp(3rem,8vw,5.5rem)] tabular-nums" style={{ color: brand }}>
                                        {metric.value}
                                    </p>
                                    <p className="mono mt-4 !text-[var(--color-ash)]">{metric.label}</p>
                                </Reveal>
                            ))}
                        </div>
                    </section>
                )}

                {/* ========================== OVERVIEW ========================== */}
                <section className="shell py-12 sm:py-16">
                    <Reveal className="rule mb-12">
                        <span className="mono">02</span>
                        <span className="mono !text-[var(--color-ash)]">Overview</span>
                    </Reveal>

                    <div className="grid gap-14 lg:grid-cols-12">
                        <Reveal className="lg:col-span-7">
                            <div className="space-y-6 text-[clamp(1rem,1.6vw,1.25rem)] leading-[1.7] text-[var(--color-ash)]">
                                {project.description.split('\n').filter(Boolean).map((para, i) => (
                                    <p key={i}>{para}</p>
                                ))}
                            </div>
                        </Reveal>

                        <Reveal className="lg:col-span-4 lg:col-start-9" delay={120}>
                            <div className="space-y-10 lg:sticky lg:top-28">
                                {project.techStack.length > 0 && (
                                    <div>
                                        <p className="mono mb-5">Stack</p>
                                        <div className="flex flex-wrap gap-2">
                                            {project.techStack.map((tech) => <span key={tech} className="chip">{tech}</span>)}
                                        </div>
                                    </div>
                                )}
                                {project.services.length > 0 && (
                                    <div>
                                        <p className="mono mb-5">Services delivered</p>
                                        <div className="flex flex-wrap gap-2">
                                            {project.services.map((service) => (
                                                <span key={service} className="chip" style={{ borderColor: `${brand}55` }}>
                                                    {service}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Reveal>
                    </div>
                </section>

                {/* ==================== CHALLENGE / SOLUTION ==================== */}
                {pillars.length > 0 && (
                    <section className="shell py-12 sm:py-20">
                        <div className={`grid border-t border-[var(--hairline)] ${pillars.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
                            {pillars.map((pillar, i) => (
                                <Reveal key={pillar.label} delay={i * 90}
                                    className={`border-b border-[var(--hairline)] py-10 md:py-12 ${i > 0 ? 'md:border-l md:pl-10' : 'md:pr-10'}`}>
                                    <span className="mb-5 block h-px w-10" style={{ background: brand }} />
                                    <h3 className="mono mb-4 !text-[var(--color-ash)]">{pillar.label}</h3>
                                    <p className="text-sm leading-relaxed text-[var(--color-ash)]">{pillar.body}</p>
                                </Reveal>
                            ))}
                        </div>
                    </section>
                )}

                {/* =========================== GALLERY ========================== */}
                {project.images.length > 0 && (
                    <section className="shell py-16 sm:py-24">
                        <Reveal className="rule mb-12">
                            <span className="mono">03</span>
                            <span className="mono !text-[var(--color-ash)]">Gallery</span>
                        </Reveal>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {project.images.map((image, i) => {
                                const wide = project.images.length % 2 === 1 && i === 0;
                                return (
                                    <Reveal key={image.id} delay={i * 70} className={wide ? 'sm:col-span-2' : ''}>
                                        <figure className="group">
                                            <div className="wash relative overflow-hidden border border-[var(--hairline)]"
                                                style={{ aspectRatio: wide ? '16 / 9' : '4 / 3' }}>
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={img(image.url, wide ? 1700 : 950)}
                                                    alt={image.caption || `${project.title} — view ${i + 1}`}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="duo h-full w-full object-cover"
                                                />
                                            </div>
                                            {image.caption && <figcaption className="mono mt-3">{image.caption}</figcaption>}
                                        </figure>
                                    </Reveal>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* ========================= TESTIMONIAL ======================== */}
                {project.testimonial && (
                    <section className="shell py-16 sm:py-28">
                        <Reveal>
                            <figure className="border-y border-[var(--hairline)] py-16 sm:py-24">
                                <blockquote className="mx-auto max-w-4xl text-center text-[clamp(1.5rem,4vw,3rem)] leading-[1.3] tracking-[-0.03em]">
                                    <span className="serif" style={{ color: brand }}>&ldquo;</span>
                                    {project.testimonial.quote}
                                    <span className="serif" style={{ color: brand }}>&rdquo;</span>
                                </blockquote>
                                <figcaption className="mt-12 flex items-center justify-center gap-3">
                                    <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-[var(--hairline)] text-xs">
                                        {project.testimonial.avatar ? (
                                            /* eslint-disable-next-line @next/next/no-img-element */
                                            <img src={img(project.testimonial.avatar, 120)} alt="" className="duo h-full w-full object-cover" />
                                        ) : (
                                            project.testimonial.author.charAt(0)
                                        )}
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-medium">{project.testimonial.author}</p>
                                        <p className="mono mt-0.5">
                                            {[project.testimonial.role, project.testimonial.company || project.clientName]
                                                .filter(Boolean).join(' · ')}
                                        </p>
                                    </div>
                                </figcaption>
                            </figure>
                        </Reveal>
                    </section>
                )}
            </article>

            {/* =========================== NEXT UP ========================== */}
            {next && (
                <section className="shell py-16 sm:py-24">
                    <Reveal className="rule mb-10">
                        <span className="mono">04</span>
                        <span className="mono !text-[var(--color-ash)]">Next project</span>
                        <Link href="/#work" className="mono ml-auto transition-colors hover:text-[var(--color-bone)]">
                            View all →
                        </Link>
                    </Reveal>
                    <Reveal delay={80}>
                        <div className="max-w-2xl">
                            <ProjectCard project={next} size="wide" />
                        </div>
                    </Reveal>
                </section>
            )}

            {/* ============================= CTA ============================ */}
            <section className="shell pb-8">
                <Reveal>
                    <div className="flex flex-col items-center gap-7 border-y border-[var(--hairline)] py-20 text-center">
                        <h2 className="display max-w-[16ch] text-[clamp(1.75rem,4.5vw,3rem)]">
                            Have something similar in <span className="serif text-[var(--color-ash)]">mind?</span>
                        </h2>
                        <a href={`${MAIN_SITE}/contact?type=booking`} className="btn btn-primary">Start a project</a>
                    </div>
                </Reveal>
            </section>
        </>
    );
}
