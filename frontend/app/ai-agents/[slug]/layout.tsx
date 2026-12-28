import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { STATIC_AGENTS } from '@/lib/ai-agents-static';
import { pageMetadata } from '@/lib/optimization';

async function getAgent(slug: string): Promise<{ name?: string; tagline?: string; description?: string } | null> {
    const known = STATIC_AGENTS.find((a) => a.slug === slug);
    if (known) return known;
    try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${API_URL}/api/ai-agents/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
        return res.ok ? await res.json() : null;
    } catch {
        return null;
    }
}

/** The agent page is a client component, so its title and link-card tags are set here. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const agent = await getAgent(slug);
    if (!agent?.name) return {};
    return pageMetadata(`${agent.name} | Alpha Devs`, agent.description || agent.tagline || '');
}

export default function AgentLayout({ children }: { children: ReactNode }) {
    return children;
}
