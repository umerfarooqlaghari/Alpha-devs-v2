import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AIAgentDetailContent from '@/components/nfinite/AIAgentDetailContent';
import { STATIC_AGENTS, type AIAgentDetail } from '@/lib/ai-agents-static';
import { fetchItem } from '@/lib/api';
import { clipDescription, pageMetadata } from '@/lib/optimization';
import { breadcrumbs, JsonLd } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

/** The built-in agents need no CMS; anything else is looked up there. */
async function getAgent({ params }: Props): Promise<AIAgentDetail | null> {
    const { slug } = await params;
    const known = STATIC_AGENTS.find((a) => a.slug === slug);
    if (known) return known;
    const agent = await fetchItem<AIAgentDetail>(`/api/ai-agents/${encodeURIComponent(slug)}`);
    return (
        agent && {
            ...agent,
            coreFeatures: agent.coreFeatures ?? [],
            keyBenefits: agent.keyBenefits ?? [],
            howItWorks: agent.howItWorks ?? [],
        }
    );
}
const pathOf = (agent: AIAgentDetail) => `/ai-agents/${agent.slug || agent.id}`;

export async function generateMetadata(props: Props): Promise<Metadata> {
    const agent = await getAgent(props);
    if (!agent) return {};
    return pageMetadata(`${agent.name} | Alpha Devs`, clipDescription(agent.description || agent.tagline), pathOf(agent));
}

export default async function AgentPage(props: Props) {
    const agent = await getAgent(props);
    if (!agent) notFound();

    return (
        <>
            <JsonLd items={[breadcrumbs(['AI agents', '/ai-agents'], [agent.name, pathOf(agent)])]} />
            <AIAgentDetailContent agent={agent} />
        </>
    );
}
