import { Metadata } from 'next';
import { cmsPageMetadata, getOptimizationData } from "@/lib/optimization";
import { CmsJsonLd } from "@/lib/seo";

export function generateMetadata(): Promise<Metadata> {
    return cmsPageMetadata('/services', {
        title: 'App and Software Development Services | Alpha Devs',
        description:
            'Mobile apps, web apps, internal software, ERP, cloud, AI and cyber security from one London studio. See what each service covers and book a free call.',
    });
}

import Navbar from "@/components/nfinite/Navbar";
import ServicesHero from "@/components/nfinite/ServicesHero";
import ServicesGrid, { type Service } from "@/components/nfinite/ServicesGrid";
import { fetchList } from "@/lib/api";
import IntroSection from "@/components/nfinite/IntroSection";
import StatsSection from "@/components/nfinite/StatsSection";
import ProjectsSection from "@/components/nfinite/ProjectsSection";
import Footer from "@/components/nfinite/Footer";

export default async function ServicesPage() {
    const [data, services] = await Promise.all([getOptimizationData('/services'), fetchList<Service>('/api/services')]);

    return (
        <main className="min-h-screen bg-cream selection:bg-light-blue selection:text-black">
            <CmsJsonLd data={data} />
            <Navbar />

            <article>
                <ServicesHero />
                <ServicesGrid services={services} />
                {/* <IntroSection /> */}
                <StatsSection />
                <ProjectsSection />
            </article>

            <Footer />
        </main>
    );
}
