// Server-side helpers for reading public content from the backend API.
// Used by server components, generateMetadata, sitemap.ts and robots.ts so
// pages arrive with their content already in the HTML (better first paint
// and crawlable by search engines).

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// GUESS: canonical domain. The portfolio site links to https://alphadevs.co;
// set NEXT_PUBLIC_SITE_URL in Vercel if the main site lives elsewhere.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://alphadevs.co').replace(/\/$/, '');

const DEFAULT_REVALIDATE = 60; // seconds, same as getOptimizationData
const TIMEOUT_MS = 8000;

/**
 * Fetch JSON from the backend. Returns null on any failure (network error,
 * non-2xx, timeout) so a slow or down API never breaks page rendering.
 */
export async function fetchApi<T>(path: string, revalidate: number = DEFAULT_REVALIDATE): Promise<T | null> {
    try {
        const res = await fetch(`${API_URL}${path}`, {
            next: { revalidate },
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch (error) {
        console.error(`fetchApi ${path} failed:`, error);
        return null;
    }
}

/** Like fetchApi, but always returns an array (empty on failure or wrong shape). */
export async function fetchApiList<T>(path: string, revalidate?: number): Promise<T[]> {
    const data = await fetchApi<unknown>(path, revalidate);
    return Array.isArray(data) ? (data as T[]) : [];
}

/** Trim text to a search-friendly description length without cutting mid-word. */
export function toDescription(text: string | null | undefined, max = 160): string | undefined {
    if (!text) return undefined;
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean.length <= max) return clean;
    const cut = clean.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[\s,;:—–-]+$/, '')}…`;
}
