import type { Metadata } from 'next';
import { cache } from 'react';
import { getOptimizationData } from '@/lib/optimization';
import { fetchApi, toDescription } from '@/lib/server-api';
import ProductDetailContent, { type Product } from '@/components/nfinite/ProductDetailContent';

// cache() so generateMetadata and the page share one request per render.
const getProduct = cache((id: string) => fetchApi<Product>(`/api/products/${encodeURIComponent(id)}`));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const [seo, product] = await Promise.all([
        getOptimizationData(`/products/${id}`),
        getProduct(id),
    ]);
    if (!seo && !product) return {};

    // CMS (Optimization manager) values win; otherwise build from the product itself.
    const title = seo?.title || (product ? `${product.name} | Alpha Devs` : undefined);
    const description = seo?.description
        || toDescription(product?.tagline && product?.description ? `${product.tagline} ${product.description}` : product?.description || product?.tagline);
    const image = seo?.ogImage || product?.imageUrl;

    return {
        title,
        description,
        keywords: seo?.keywords,
        alternates: { canonical: `/products/${product?.slug || id}` },
        openGraph: {
            title: seo?.ogTitle || title,
            description: seo?.ogDescription || description,
            images: image ? [{ url: image }] : [],
        },
    };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [seo, product] = await Promise.all([
        getOptimizationData(`/products/${id}`),
        getProduct(id),
    ]);

    return (
        <>
            {seo?.structuredData && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(seo.structuredData).replace(/</g, '\\u003c') }}
                />
            )}
            <ProductDetailContent initialProduct={product} />
        </>
    );
}
