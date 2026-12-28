/** Server-side reads of public CMS content, so pages arrive with their content already in the HTML. */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const TIMEOUT_MS = 8000;

/** A list from the CMS. Empty if it cannot be reached, so an outage never breaks a page. */
export async function fetchList<T>(path: string, revalidate = 60): Promise<T[]> {
    try {
        const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (!res.ok) return [];
        const data: unknown = await res.json();
        return Array.isArray(data) ? (data as T[]) : [];
    } catch (error) {
        console.error(`Fetching ${path} failed:`, error);
        return [];
    }
}

/**
 * One item from the CMS, or null if it does not exist. Any other failure throws: answering "not found"
 * during an outage would tell search engines to drop a page that is only briefly unavailable.
 */
export async function fetchItem<T>(path: string, revalidate = 60): Promise<T | null> {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${path} answered ${res.status}`);
    return (await res.json()) as T | null;
}
