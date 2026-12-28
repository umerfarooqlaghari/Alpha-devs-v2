import { Metadata } from 'next';
import { getOptimizationData, shareImages } from "@/lib/optimization";
import Navbar from "@/components/nfinite/Navbar";
import Footer from "@/components/nfinite/Footer";
import ProductsPageContent from "@/components/nfinite/ProductsPageContent";

export async function generateMetadata(): Promise<Metadata> {
    const data = await getOptimizationData('/products');
    if (!data) return {};

    return {
        title: data.title,
        description: data.description,
        keywords: data.keywords,
        openGraph: {
            title: data.ogTitle || data.title,
            description: data.ogDescription || data.description,
            images: shareImages(data.ogImage),
        }
    };
}

export default async function ProductsPage() {
    const data = await getOptimizationData('/products');

    return (
        <main className="min-h-screen bg-white">
            {data?.structuredData && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(data.structuredData) }}
                />
            )}
            <Navbar />
            <ProductsPageContent />
            <Footer />
        </main>
    );
}
