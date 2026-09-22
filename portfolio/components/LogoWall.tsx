import type { Project } from '@/lib/types';
import { img } from '@/lib/media';

export default function LogoWall({ projects }: { projects: Project[] }) {
    const logos = projects.filter((p) => p.clientLogo);
    const names = logos.length === 0 ? [...new Set(projects.map((p) => p.clientName))] : [];
    if (logos.length === 0 && names.length === 0) return null;

    const items = logos.length > 0 ? logos : names;
    // Duplicated so the track can loop seamlessly at -50%.
    const track = [...items, ...items];

    return (
        <div className="marquee edge-fade relative overflow-hidden">
            <div className="marquee-track items-center gap-14 sm:gap-20">
                {track.map((item, i) =>
                    typeof item === 'string' ? (
                        <span
                            key={`${item}-${i}`}
                            className="whitespace-nowrap text-base font-medium tracking-tight text-[var(--color-ash-dim)] transition-colors duration-500 hover:text-[var(--color-bone)]"
                        >
                            {item}
                        </span>
                    ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                            key={`${item.id}-${i}`}
                            src={img(item.clientLogo!, 260)}
                            alt={item.clientName}
                            loading="lazy"
                            decoding="async"
                            className="h-6 w-auto max-w-[140px] shrink-0 object-contain opacity-35 grayscale transition-opacity duration-500 hover:opacity-80 sm:h-7"
                        />
                    )
                )}
            </div>
        </div>
    );
}
