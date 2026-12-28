import { Metadata } from 'next';
import { cmsPageMetadata, getOptimizationData } from "@/lib/optimization";
import { CmsJsonLd } from "@/lib/seo";
import Navbar from "@/components/nfinite/Navbar";
import Footer from "@/components/nfinite/Footer";
import AboutUsHero from "@/components/nfinite/AboutUsHero";
import AboutUsScroll from "@/components/nfinite/AboutUsScroll";

export function generateMetadata(): Promise<Metadata> {
    return cmsPageMetadata('/about', {
        title: 'About Alpha Devs · London app and software studio',
        description:
            'Alpha Devs is a London studio of 15+ people, founded in 2025 by two FAST alumni. We build mobile apps and internal software for clients in 7 countries.',
    });
}

export default async function AboutPage() {
    const data = await getOptimizationData('/about');

    return (
        <main className="bg-[#121212] min-h-screen">
            <CmsJsonLd data={data} />
            <Navbar />
            <AboutUsHero />
            <AboutUsScroll />
            <Footer />
        </main>
    );
}
