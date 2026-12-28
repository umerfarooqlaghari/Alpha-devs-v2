import type { MetadataRoute } from 'next';
import { STATIC_AGENTS } from '@/lib/ai-agents-static';
import { fetchList } from '@/lib/api';
import { absolute } from '@/lib/seo';

// New CMS content shows up within the hour, without a deploy.
export const revalidate = 3600;

interface Item {
    id: string;
    slug?: string | null;
    updatedAt?: string;
    published?: boolean;
}

const PAGES = [
    '/',
    '/mobile-app-development',
    '/bespoke-software-development',
    '/alpha-surveillance',
    '/services',
    '/products',
    '/ai-agents',
    '/consultancy',
    '/about',
    '/blog',
    '/faq',
    '/contact',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [services, products, agents, posts] = await Promise.all([
        fetchList<Item>('/api/services', 3600),
        fetchList<Item>('/api/products', 3600),
        fetchList<Item>('/api/ai-agents', 3600),
        fetchList<Item>('/api/blogs', 3600),
    ]);
    const entry = (base: string) => (item: Item) => ({
        url: absolute(`${base}/${item.slug || item.id}`),
        lastModified: item.updatedAt,
    });
    // The agent pages also work from the built-in list, which the CMS list may repeat.
    const agentSlugs = new Set([...STATIC_AGENTS.map((a) => a.slug), ...agents.map((a) => a.slug || a.id)]);

    return [
        ...PAGES.map((path) => ({ url: absolute(path) })),
        ...services.map(entry('/services')),
        ...products.map(entry('/products')),
        ...[...agentSlugs].map((slug) => ({ url: absolute(`/ai-agents/${slug}`) })),
        ...posts.filter((p) => p.published && p.slug).map(entry('/blog')),
    ];
}
