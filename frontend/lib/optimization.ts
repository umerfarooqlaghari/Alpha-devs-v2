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

/** Wording seeded into the CMS before the redesign. Treated as unset; anything else typed in the admin still wins. */
const PRE_REDESIGN_COPY = new Set([
    'Alpha Development | AI, Cloud & Computer Vision Experts',
    'Alpha Development provides cutting-edge AI integration, cloud infrastructure, and computer vision solutions for modern enterprises.',
    'Alpha Development | Leading Tech Innovation',
    'Pioneering the future of digital engineering with AI-driven solutions.',
    'Alpha Development | Beyond Software Engineering',
    'Alpha Development Home',
    'We build autonomous AI pipelines and scalable cloud architectures that drive business efficiency.',
    'About Alpha Development | Our Team & Vision',
    'Learn about our mission to bring machine intelligence to every industry through expert engineering.',
    'Technical Consultancy | AI Strategy & Cloud Architecture | Alpha Development',
    'Expert technical consultancy for digital transformation. We provide AI roadmaps, cloud cost optimization, and scalable SaaS architecture design.',
    'Contact Us | Partner with Alpha Development',
    'Ready to scale? Contact our team for custom AI solutions, cloud infrastructure builds, and software engineering inquiries.',
    'Frequently Asked Questions | Alpha Support',
    'Common questions about our AI, Cloud, and Software development processes.',
    'AI Products & Solutions | Alpha Intelligence & Alief Wellness',
    'Explore our ecosystem of high-performance products, including Alpha Intelligence analytics and Alief Wellness health-tech solutions.',
    'Our Services | AI, Cloud & Vision Solutions',
    'Explore our specialized services including Cognitive LLM Pipelines, Multi-Cloud Orchestration, and Real-time PPE Detection.',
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

/** Search results cut descriptions at about this length. */
const DESCRIPTION_MAX = 160;

export function clipDescription(text?: string | null) {
    const clean = text?.replace(/\s+/g, ' ').trim();
    if (!clean || clean.length <= DESCRIPTION_MAX) return clean || undefined;
    const cut = clean.slice(0, DESCRIPTION_MAX - 1);
    return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.–—-]+$/, '')}…`;
}

/** Title, description, canonical address and link-card tags for a page. `path` is the page's one true address. */
export function pageMetadata(title: string, description: string | undefined, path: string, ...images: (string | null | undefined)[]): Metadata {
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: { type: 'website', siteName: 'Alpha Devs', url: path, title, description, images: shareImages(...images) },
    };
}

/** The same for a page whose wording can be changed in the admin, with the wording to use until someone does. */
export async function cmsPageMetadata(path: string, defaults: { title: string; description: string; image?: string }): Promise<Metadata> {
    const data = await getOptimizationData(path);
    const title = currentCopy(data?.title) || defaults.title;
    const description = currentCopy(data?.description) || defaults.description;
    const base = pageMetadata(title, description, path, data?.ogImage, defaults.image);
    return {
        ...base,
        // Seeded keywords belong to the seeded title.
        keywords: currentCopy(data?.title) ? data.keywords : undefined,
        openGraph: {
            ...base.openGraph,
            title: currentCopy(data?.ogTitle) || title,
            description: currentCopy(data?.ogDescription) || description,
        },
    };
}

/** Tracking code typed in the admin, unless it still has the seeded placeholder ids (G-XXXXXXXXXX, GTM-XXXXXX). */
export function realScripts(html?: string | null) {
    return html && !/XXXXXX/.test(html) ? html : undefined;
}
