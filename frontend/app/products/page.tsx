import { Metadata } from 'next';
import { cmsPageMetadata, getOptimizationData } from "@/lib/optimization";
import { CmsJsonLd } from "@/lib/seo";
import Navbar from "@/components/nfinite/Navbar";
import Footer from "@/components/nfinite/Footer";
import ProductsPageContent from "@/components/nfinite/ProductsPageContent";
import type { Product } from "@/components/nfinite/ProductExplorer";
import { fetchList } from "@/lib/api";

export function generateMetadata(): Promise<Metadata> {
    return cmsPageMetadata('/products', {
        title: 'Software Products: ERP, Supply Chain, Surveys | Alpha Devs',
        description:
            'Software products from Alpha Devs: AI-powered ERP, supply chain, field sales scheduling, multi-tenant surveys, safety monitoring and learning platforms.',
    });
}

export default async function ProductsPage() {
    const [data, products] = await Promise.all([getOptimizationData('/products'), fetchList<Product>('/api/products')]);

    return (
        <main className="min-h-screen bg-white">
            <CmsJsonLd data={data} />
            <Navbar />
            <ProductsPageContent products={products} />
            <Footer />
        </main>
    );
}
