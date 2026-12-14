import type { Metadata } from 'next';
import { cache } from 'react';
import { getOptimizationData } from '@/lib/optimization';
import { fetchApi, toDescription } from '@/lib/server-api';
import { STATIC_AGENTS, type AIAgentDetail } from '@/lib/ai-agents-static';
import AIAgentDetailContent from '@/components/nfinite/AIAgentDetailContent';

// Same merge rule the client page used before: API data, with the richer
// static copy (challenge, features, benefits, steps) taking precedence.
const getAgent = cache(async (slug: string): Promise<AIAgentDetail | null> => {
    const staticMatch = STATIC_AGENTS.find((a) => a.slug === slug);
    const data = await fetchApi<AIAgentDetail>(`/api/ai-agents/${encodeURIComponent(slug)}`);
    if (data) return staticMatch ? { ...data, ...staticMatch } : data;
    return staticMatch || null;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const [seo, agent] = await Promise.all([
        getOptimizationData(`/ai-agents/${slug}`),
        getAgent(slug),
    ]);
    if (!seo && !agent) return {};

    const title = seo?.title || (agent ? `${agent.name}: AI Agent | Alpha Devs` : undefined);
    const description = seo?.description || toDescription(agent?.description || agent?.tagline);

    return {
        title,
        description,
        keywords: seo?.keywords
            || (agent ? [agent.name, agent.businessFunction, agent.domain, agent.industry, 'AI agent'].filter(Boolean).join(', ') : undefined),
        alternates: { canonical: `/ai-agents/${slug}` },
        openGraph: {
            title: seo?.ogTitle || title,
            description: seo?.ogDescription || description,
            images: seo?.ogImage ? [{ url: seo.ogImage }] : [],
        },
    };
}

export default async function AIAgentPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const [seo, agent] = await Promise.all([
        getOptimizationData(`/ai-agents/${slug}`),
        getAgent(slug),
    ]);

    return (
        <>
            {seo?.structuredData && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(seo.structuredData).replace(/</g, '\\u003c') }}
                />
            )}
            <AIAgentDetailContent initialAgent={agent} />
        </>
    );
}
