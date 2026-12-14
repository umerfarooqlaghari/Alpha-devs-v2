import type { MetadataRoute } from 'next';
import { SITE_URL, fetchApiList } from '@/lib/server-api';
import { STATIC_AGENTS } from '@/lib/ai-agents-static';

// Regenerate at most once an hour so new CMS content shows up without a deploy.
export const revalidate = 3600;

type Item = { id: string; slug?: string | null; updatedAt?: string; createdAt?: string; published?: boolean };

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
    { path: '', priority: 1, changeFrequency: 'weekly' },
    { path: '/services', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/products', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/ai-agents', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/consultancy', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/blog', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/faq', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.6, changeFrequency: 'yearly' },
];

function lastModified(item: Item): Date | undefined {
    const value = item.updatedAt || item.createdAt;
    return value ? new Date(value) : undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [services, products, agents, posts] = await Promise.all([
        fetchApiList<Item>('/api/services', 3600),
        fetchApiList<Item>('/api/products', 3600),
        fetchApiList<Item>('/api/ai-agents', 3600),
        fetchApiList<Item>('/api/blogs', 3600),
    ]);

    // Agent detail pages also render from the static list, so include those
    // slugs even if the API is unavailable.
    const agentSlugs = new Set<string>([
        ...agents.map((a) => a.slug).filter((s): s is string => Boolean(s)),
        ...STATIC_AGENTS.map((a) => a.slug),
    ]);

    return [
        ...STATIC_ROUTES.map(({ path, priority, changeFrequency }) => ({
            url: `${SITE_URL}${path}`,
            changeFrequency,
            priority,
        })),
        ...services.map((s) => ({
            url: `${SITE_URL}/services/${s.slug || s.id}`,
            lastModified: lastModified(s),
            changeFrequency: 'monthly' as const,
            priority: 0.8,
        })),
        ...products.map((p) => ({
            url: `${SITE_URL}/products/${p.slug || p.id}`,
            lastModified: lastModified(p),
            changeFrequency: 'monthly' as const,
            priority: 0.8,
        })),
        ...[...agentSlugs].map((slug) => ({
            url: `${SITE_URL}/ai-agents/${slug}`,
            changeFrequency: 'monthly' as const,
            priority: 0.8,
        })),
        ...posts
            .filter((p) => p.slug && p.published) // drafts stay out, matching the blog list page
            .map((p) => ({
                url: `${SITE_URL}/blog/${p.slug}`,
                lastModified: lastModified(p),
                changeFrequency: 'yearly' as const,
                priority: 0.6,
            })),
    ];
}
