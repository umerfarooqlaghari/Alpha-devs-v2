/** Server-side reads of public CMS content, so pages arrive with their content already in the HTML. */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const TIMEOUT_MS = 8000;

const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
// A build can wait longer than a visitor: 31 seconds in all, against 7.
const ATTEMPTS = isBuild ? 6 : 4;

/**
 * The backend answers 500 when a burst, such as a site build, uses up its database connections, and
 * recovers within seconds. So a failed read is tried again after 1, 2, 4... seconds.
 */
async function read(path: string, revalidate: number): Promise<Response> {
    for (let attempt = 1; ; attempt++) {
        try {
            const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, signal: AbortSignal.timeout(TIMEOUT_MS) });
            if (res.ok || res.status === 404) return res;
            throw new Error(`${path} answered ${res.status}`);
        } catch (error) {
            if (attempt === ATTEMPTS) throw error;
            await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** (attempt - 1)));
        }
    }
}

/**
 * A list from the CMS. On the live site a failure throws, so the last good copy of the page stays up
 * instead of being replaced by an empty one. A build has no earlier copy, so there it gives an empty list.
 */
export async function fetchList<T>(path: string, revalidate = 60): Promise<T[]> {
    try {
        const data: unknown = await (await read(path, revalidate)).json();
        return Array.isArray(data) ? (data as T[]) : [];
    } catch (error) {
        if (!isBuild) throw error;
        console.error(`Fetching ${path} failed:`, error);
        return [];
    }
}

/**
 * One item from the CMS, or null if it does not exist. Any other failure throws: answering "not found"
 * during an outage would tell search engines to drop a page that is only briefly unavailable.
 */
export async function fetchItem<T>(path: string, revalidate = 60): Promise<T | null> {
    const res = await read(path, revalidate);
    return res.status === 404 ? null : ((await res.json()) as T | null);
}

export interface BlogPost {
    id: string;
    title: string;
    slug: string;
    excerpt?: string;
    content: string;
    coverImage?: string;
    author: string;
    category?: string;
    published: boolean;
    metaTitle?: string;
    metaDescription?: string;
    createdAt: string;
    updatedAt: string;
}
