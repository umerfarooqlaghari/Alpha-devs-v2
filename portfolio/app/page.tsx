import { getProjects, getFeaturedProjects } from '@/lib/api';
import ProjectCard from '@/components/ProjectCard';
import WorkIndex from '@/components/WorkIndex';
import LogoWall from '@/components/LogoWall';
import Testimonials from '@/components/Testimonials';
import Reveal from '@/components/Reveal';
import DemoBanner from '@/components/DemoBanner';

const MAIN_SITE = process.env.NEXT_PUBLIC_MAIN_SITE_URL || 'https://alphadevs.co';

const CAPABILITIES = [
    { title: 'Platform engineering', body: 'Multi-tenant SaaS, internal tools and the unglamorous plumbing that keeps them upright.' },
    { title: 'AI & automation', body: 'Document pipelines, agents and assistive features that remove work rather than add dashboards.' },
    { title: 'Product & interface', body: 'Design systems and interfaces built to be used daily, not just demoed once.' },
    { title: 'Data & analytics', body: 'Warehouses, metric layers and reporting that leadership can actually agree on.' },
];

/** Section marker: a number, a label and a rule across the page. */
function Marker({ n, label }: { n: string; label: string }) {
    return (
        <Reveal className="rule mb-12">
            <span className="mono">{n}</span>
            <span className="mono !text-[var(--color-ash)]">{label}</span>
        </Reveal>
    );
}

export default async function HomePage() {
    const [projects, featuredRaw] = await Promise.all([getProjects(), getFeaturedProjects()]);

    const featured = (featuredRaw.length > 0 ? featuredRaw : projects).slice(0, 3);
    const isDemo = projects.some((p) => p.id.startsWith('demo-'));
    const hasWork = projects.length > 0;

    const stats = [
        { value: String(projects.length || 0), label: 'Projects shipped' },
        { value: String(new Set(projects.map((p) => p.clientName)).size || 0), label: 'Clients served' },
        { value: String(new Set(projects.flatMap((p) => p.techStack)).size || 0), label: 'Technologies' },
        { value: String(new Set(projects.map((p) => p.industry).filter(Boolean)).size || 0), label: 'Industries' },
    ];

    return (
        <>
            <DemoBanner show={isDemo} />

            {/* ============================ HERO ============================ */}
            <section className="relative flex min-h-[92svh] flex-col justify-between overflow-hidden pb-14 pt-36 sm:pt-44">
                <div className="grid-veil" aria-hidden />
                <div className="tooth" aria-hidden />

                <div className="shell relative z-10 flex-1">
                    <Reveal>
                        <div className="rule mb-14">
                            <span className="mono">Alpha Devs</span>
                            <span className="mono !text-[var(--color-ash)]">Selected work · 2024—2026</span>
                            <span className="ml-auto hidden items-center gap-2 sm:flex">
                                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-signal)]" />
                                <span className="mono !text-[var(--color-ash)]">Open for work</span>
                            </span>
                        </div>
                    </Reveal>

                    <h1 className="display max-w-[16ch] text-[clamp(3rem,11vw,9.5rem)]">
                        <Reveal mode="rise">Work that</Reveal>
                        <Reveal mode="rise" delay={110}>
                            <span className="serif text-[var(--color-ash)]">ships</span>, and
                        </Reveal>
                        <Reveal mode="rise" delay={220}>keeps working.</Reveal>
                    </h1>

                    <div className="mt-14 grid gap-10 border-t border-[var(--hairline)] pt-8 md:grid-cols-[1fr_auto] md:items-end">
                        <Reveal delay={300}>
                            <p className="max-w-lg text-base leading-relaxed text-[var(--color-ash)]">
                                Alpha Devs builds platforms, automation and interfaces for teams with real
                                operational weight behind them. Everything below shipped to production.
                            </p>
                        </Reveal>
                        <Reveal delay={380}>
                            <div className="flex flex-wrap gap-3">
                                <a href="#work" className="btn btn-primary">
                                    See the work
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
                                        <path d="M8 3v10M4 9l4 4 4-4" stroke="currentColor" strokeWidth="1.3"
                                            strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </a>
                                <a href={`${MAIN_SITE}/contact?type=booking`} className="btn btn-ghost">Start a project</a>
                            </div>
                        </Reveal>
                    </div>
                </div>

                {hasWork && (
                    <Reveal delay={460} className="shell relative z-10 mt-16">
                        <div className="border-t border-[var(--hairline)] pt-7">
                            <LogoWall projects={projects} />
                        </div>
                    </Reveal>
                )}
            </section>

            {/* ========================= FEATURED WORK ======================= */}
            {featured.length > 0 && (
                <section className="shell py-24 sm:py-36">
                    <Marker n="01" label="Featured" />

                    <Reveal className="mb-14 max-w-3xl">
                        <h2 className="display text-[clamp(2rem,5vw,4rem)]">
                            Three projects where the brief was ambiguous and the deadline
                            <span className="serif text-[var(--color-ash)]"> wasn&rsquo;t</span>.
                        </h2>
                    </Reveal>

                    <div className="grid gap-4 lg:grid-cols-12">
                        <Reveal className="lg:col-span-7">
                            <ProjectCard project={featured[0]} size="feature" index={0} />
                        </Reveal>
                        <div className="grid gap-4 lg:col-span-5">
                            {featured.slice(1, 3).map((project, i) => (
                                <Reveal key={project.id} delay={(i + 1) * 100}>
                                    <ProjectCard project={project} size="wide" index={i + 1} />
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ============================ STATS =========================== */}
            {hasWork && (
                <section className="shell">
                    <Reveal>
                        <div className="grid grid-cols-2 border-t border-[var(--hairline)] md:grid-cols-4">
                            {stats.map((stat, i) => (
                                <div
                                    key={stat.label}
                                    className={`border-b border-[var(--hairline)] py-10 md:border-b-0 ${
                                        i > 0 ? 'md:border-l md:pl-8' : ''
                                    } ${i % 2 === 1 ? 'border-l pl-8 md:pl-8' : ''}`}
                                >
                                    <p className="display text-[clamp(2.5rem,6vw,4.5rem)] tabular-nums">{stat.value}</p>
                                    <p className="mono mt-3">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </Reveal>
                </section>
            )}

            {/* =========================== ALL WORK ========================= */}
            <section id="work" className="shell scroll-mt-24 py-24 sm:py-36">
                <Marker n="02" label="Archive" />

                <Reveal className="mb-12 max-w-2xl">
                    <h2 className="display text-[clamp(2rem,5vw,4rem)]">
                        Everything, <span className="serif text-[var(--color-ash)]">in full</span>.
                    </h2>
                    <p className="mt-5 text-sm leading-relaxed text-[var(--color-ash)]">
                        Hover a line to preview it. Each one opens the full case study — the problem, what we
                        built, and what changed afterwards.
                    </p>
                </Reveal>

                {hasWork ? (
                    <WorkIndex projects={projects} />
                ) : (
                    <div className="flex flex-col items-start gap-5 border-y border-[var(--hairline)] py-24">
                        <p className="display text-3xl">Case studies publishing soon</p>
                        <p className="max-w-md text-sm leading-relaxed text-[var(--color-ash)]">
                            We are writing up our most recent client work. In the meantime, we are happy to walk
                            you through relevant projects on a call.
                        </p>
                        <a href={`${MAIN_SITE}/contact?type=booking`} className="btn btn-ghost mt-2">
                            Book a walkthrough
                        </a>
                    </div>
                )}
            </section>

            {/* ========================= CAPABILITIES ======================= */}
            <section id="capabilities" className="shell scroll-mt-24 py-24 sm:py-36">
                <Marker n="03" label="Capabilities" />

                <div className="grid md:grid-cols-2">
                    {CAPABILITIES.map((capability, i) => (
                        <Reveal
                            key={capability.title}
                            delay={i * 80}
                            className={`border-b border-[var(--hairline)] py-10 md:py-14 ${
                                i % 2 === 1 ? 'md:border-l md:pl-12' : 'md:pr-12'
                            }`}
                        >
                            <div className="flex items-baseline gap-5">
                                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                                <div>
                                    <h3 className="display text-2xl sm:text-3xl">{capability.title}</h3>
                                    <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--color-ash)]">
                                        {capability.body}
                                    </p>
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* ========================= TESTIMONIALS ======================= */}
            {projects.some((p) => p.testimonial) && (
                <section id="clients" className="shell scroll-mt-24 py-24 sm:py-36">
                    <Marker n="04" label="Clients" />
                    <Testimonials projects={projects} />
                </section>
            )}

            {/* ============================= CTA ============================ */}
            <section className="shell py-24 sm:py-40">
                <Reveal>
                    <div className="relative overflow-hidden border-y border-[var(--hairline)] py-24 text-center">
                        <div className="tooth" aria-hidden />
                        <div className="relative z-10">
                            <p className="mono mb-8">Next</p>
                            <h2 className="display mx-auto max-w-[14ch] text-[clamp(2.25rem,7vw,5.5rem)]">
                                Let&rsquo;s make yours the
                                <span className="serif text-[var(--color-ash)]"> next one</span>.
                            </h2>
                            <p className="mx-auto mt-8 max-w-md text-sm leading-relaxed text-[var(--color-ash)]">
                                Tell us what is slowing your team down. We will tell you honestly whether we are
                                the right people to fix it.
                            </p>
                            <div className="mt-12 flex flex-wrap justify-center gap-3">
                                <a href={`${MAIN_SITE}/contact?type=booking`} className="btn btn-primary">Book a call</a>
                                <a href={MAIN_SITE} className="btn btn-ghost">Explore Alpha Devs</a>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </section>
        </>
    );
}
