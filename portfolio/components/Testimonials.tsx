import type { Project } from '@/lib/types';
import { img } from '@/lib/media';
import Reveal from './Reveal';

export default function Testimonials({ projects }: { projects: Project[] }) {
    const quotes = projects.filter((p) => p.testimonial).map((p) => ({ ...p.testimonial!, project: p }));
    if (quotes.length === 0) return null;

    return (
        <div>
            {quotes.map((quote, i) => (
                <Reveal key={quote.id} as="figure" delay={i * 80}
                    className="grid gap-6 border-b border-[var(--hairline)] py-12 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-12 md:py-16">
                    <figcaption className="flex min-w-0 items-start gap-3 md:flex-col md:gap-4">
                        <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-[var(--hairline)] text-xs">
                            {quote.avatar ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={img(quote.avatar, 120)} alt="" loading="lazy" className="duo h-full w-full object-cover" />
                            ) : (
                                quote.author.charAt(0)
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{quote.author}</p>
                            <p className="mono mt-1 truncate">
                                {[quote.role, quote.company || quote.project.clientName].filter(Boolean).join(' · ')}
                            </p>
                        </div>
                    </figcaption>

                    <blockquote className="min-w-0 text-[clamp(1.25rem,2.4vw,1.875rem)] leading-[1.45] tracking-[-0.02em]">
                        <span className="serif mr-1 text-[var(--color-ash-dim)]">&ldquo;</span>
                        {quote.quote}
                        <span className="serif ml-0.5 text-[var(--color-ash-dim)]">&rdquo;</span>
                    </blockquote>
                </Reveal>
            ))}
        </div>
    );
}
