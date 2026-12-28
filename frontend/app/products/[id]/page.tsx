import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetailContent, { type Product } from '@/components/nfinite/ProductDetailContent';
import { fetchItem } from '@/lib/api';
import { clipDescription, pageMetadata } from '@/lib/optimization';
import { breadcrumbs, JsonLd } from '@/lib/seo';

type Props = { params: Promise<{ id: string }> };

const getProduct = async ({ params }: Props) =>
    fetchItem<Product>(`/api/products/${encodeURIComponent((await params).id)}`);
const pathOf = (product: Product) => `/products/${product.slug || product.id}`;

export async function generateMetadata(props: Props): Promise<Metadata> {
    const product = await getProduct(props);
    if (!product) return {};
    return pageMetadata(`${product.name} | Alpha Devs`, clipDescription(product.description || product.tagline), pathOf(product));
}

export default async function ProductPage(props: Props) {
    const product = await getProduct(props);
    if (!product) notFound();

    return (
        <>
            <JsonLd items={[breadcrumbs(['Products', '/products'], [product.name, pathOf(product)])]} />
            <ProductDetailContent product={product} />
        </>
    );
}
