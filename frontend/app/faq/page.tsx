import { Metadata } from 'next';
import { getOptimizationData } from "@/lib/optimization";
import FAQContent, { type FAQ } from "@/components/nfinite/FAQContent";
import { fetchApiList } from "@/lib/server-api";

export async function generateMetadata(): Promise<Metadata> {
    const data = await getOptimizationData('/faq');
    if (!data) return {};

    return {
        title: data.title,
        description: data.description,
        keywords: data.keywords,
        openGraph: {
            title: data.ogTitle || data.title,
            description: data.ogDescription || data.description,
            images: data.ogImage ? [{ url: data.ogImage }] : [],
        }
    };
}

export default async function FAQPage() {
    const [data, faqs] = await Promise.all([
        getOptimizationData('/faq'),
        fetchApiList<FAQ>('/api/faqs'),
    ]);

    // If the CMS has no structured data for /faq, describe the questions as
    // a schema.org FAQPage so search engines can show them as rich results.
    const structuredData = data?.structuredData || (faqs.length > 0 ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
    } : null);

    return (
        <div className="min-h-screen bg-cream">
            {structuredData && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
                />
            )}
            <FAQContent faqs={faqs} />
        </div>
    );
}
