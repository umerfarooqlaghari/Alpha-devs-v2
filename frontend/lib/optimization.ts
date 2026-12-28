import type { Metadata } from 'next';

export async function getOptimizationData(path: string) {
    try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${API_URL}/api/optimization/path?path=${encodeURIComponent(path)}`, {
            next: { revalidate: 60 } // Cache for 60 seconds
        });

        if (!res.ok) return null;
        return await res.json();
    } catch (error) {
        console.error('Error fetching optimization data:', error);
        return null;
    }
}

/** Shown when a page has no share image of its own. 1200x630, with everything important inside the middle 530px because WhatsApp crops to the centre. */
export const DEFAULT_SHARE_IMAGE = {
    url: '/share-card.jpg',
    width: 1200,
    height: 630,
    alt: 'Alpha Devs: we build what your business runs on. Mobile apps and internal software.',
};

export const DEFAULT_TITLE = 'Alpha Devs · Mobile apps and internal software';
export const DEFAULT_DESCRIPTION =
    'A London studio that designs and builds mobile apps and internal enterprise software, with GTM, marketing, cloud, AI and cyber security around the build.';

/** Site-wide and home page wording seeded into the CMS before the redesign. Treated as unset; anything else typed in the admin still wins. */
const PRE_REDESIGN_COPY = new Set([
    'Alpha Development | AI, Cloud & Computer Vision Experts',
    'Alpha Development provides cutting-edge AI integration, cloud infrastructure, and computer vision solutions for modern enterprises.',
    'Alpha Development | Leading Tech Innovation',
    'Pioneering the future of digital engineering with AI-driven solutions.',
    'Alpha Development | Beyond Software Engineering',
    'Alpha Development Home',
    'We build autonomous AI pipelines and scalable cloud architectures that drive business efficiency.',
]);

export function currentCopy(value?: string | null) {
    const text = value?.trim();
    return text && !PRE_REDESIGN_COPY.has(text) ? text : undefined;
}

/** Seeded image addresses that are not usable share images: a placeholder account and the old square logo. */
const UNUSABLE_IMAGE = /your-cloud-name|AlphaDevslogo/;

/** Open Graph images for a page. Never empty: without one, apps fall back to the site icon or show no picture. */
export function shareImages(...candidates: (string | null | undefined)[]) {
    const url = candidates.find((c) => c?.trim() && !UNUSABLE_IMAGE.test(c));
    return [url ? { url } : DEFAULT_SHARE_IMAGE];
}

/** Title, description and link-card tags for a page that has no CMS record of its own. */
export function pageMetadata(title: string, description: string): Metadata {
    return {
        title,
        description,
        openGraph: { type: 'website', siteName: 'Alpha Devs', title, description, images: shareImages() },
    };
}
