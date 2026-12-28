import { Metadata } from 'next';
import { cmsPageMetadata, getOptimizationData } from "@/lib/optimization";
import { CmsJsonLd } from "@/lib/seo";
import FAQContent, { type FAQ } from "@/components/nfinite/FAQContent";
import { fetchList } from "@/lib/api";

export function generateMetadata(): Promise<Metadata> {
    return cmsPageMetadata('/faq', {
        title: 'Questions about working with us | Alpha Devs',
        description:
            'Answers to common questions about our apps, software, AI, cloud and security work. Not here? Book a free 30-minute call and ask us directly.',
    });
}

export default async function FAQPage() {
    const [data, all] = await Promise.all([getOptimizationData('/faq'), fetchList<FAQ>('/api/faqs')]);
    // The CMS holds some questions twice.
    const faqs = all.filter((faq, i) => all.findIndex((other) => other.question === faq.question) === i);

    return (
        <div className="min-h-screen bg-cream">
            <CmsJsonLd data={data} />
            <FAQContent faqs={faqs} />
        </div>
    );
}
