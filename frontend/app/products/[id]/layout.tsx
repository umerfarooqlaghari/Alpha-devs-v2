import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { pageMetadata } from '@/lib/optimization';

/** The product page is a client component, so its title and link-card tags are set here. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${API_URL}/api/products/${encodeURIComponent(id)}`, { next: { revalidate: 60 } });
        if (!res.ok) return {};
        const product = await res.json();
        if (!product?.name) return {};
        return pageMetadata(`${product.name} | Alpha Devs`, product.tagline || product.description);
    } catch {
        return {};
    }
}

export default function ProductLayout({ children }: { children: ReactNode }) {
    return children;
}
