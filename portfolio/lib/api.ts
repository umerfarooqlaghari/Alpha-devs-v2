import type { CategoryCount, Project } from './types';
import { DEMO_PROJECTS } from './demo';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Demo content is opt-in. It stands in only when the API returns nothing,
 * so an empty database never ships fake client work by accident.
 */
const DEMO_ENABLED = process.env.NEXT_PUBLIC_PORTFOLIO_DEMO === 'true';

const REVALIDATE = 60;

async function request<T>(path: string, fallback: T): Promise<T> {
    try {
        const res = await fetch(`${API_URL}/api/portfolio${path}`, {
            next: { revalidate: REVALIDATE },
        });
        if (!res.ok) return fallback;
        return (await res.json()) as T;
    } catch {
        // The portfolio is a shop window: never let an API hiccup break the page.
        return fallback;
    }
}

export async function getProjects(): Promise<Project[]> {
    const projects = await request<Project[]>('', []);
    if (projects.length === 0 && DEMO_ENABLED) return DEMO_PROJECTS;
    return projects;
}

export async function getFeaturedProjects(): Promise<Project[]> {
    const projects = await request<Project[]>('?featured=true', []);
    if (projects.length === 0 && DEMO_ENABLED) return DEMO_PROJECTS.filter((p) => p.featured);
    return projects;
}

export async function getProject(slug: string): Promise<Project | null> {
    try {
        const res = await fetch(`${API_URL}/api/portfolio/${encodeURIComponent(slug)}`, {
            next: { revalidate: REVALIDATE },
        });
        if (res.ok) return (await res.json()) as Project;
    } catch {
        // fall through to demo lookup
    }
    if (DEMO_ENABLED) return DEMO_PROJECTS.find((p) => p.slug === slug) ?? null;
    return null;
}

export async function getCategories(): Promise<CategoryCount[]> {
    const categories = await request<CategoryCount[]>('/categories', []);
    if (categories.length === 0 && DEMO_ENABLED) {
        const counts = new Map<string, number>();
        DEMO_PROJECTS.forEach((p) => counts.set(p.category, (counts.get(p.category) || 0) + 1));
        return [...counts.entries()].map(([category, count]) => ({ category, count }));
    }
    return categories;
}
