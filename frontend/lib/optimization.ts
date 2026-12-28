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

/** Open Graph images for a page. Never empty: without one, WhatsApp falls back to the site icon. */
export function shareImages(...candidates: (string | null | undefined)[]) {
    const url = candidates.find((c) => c?.trim());
    return [url ? { url } : DEFAULT_SHARE_IMAGE];
}
