import Navbar from "@/components/nfinite/Navbar";
import Hero, { type HeroMedia } from "@/components/nfinite/Hero";
import ServicesMarquee, { type MarqueeService } from "@/components/nfinite/ServicesMarquee";
import PerformanceGrid from "@/components/nfinite/PerformanceGrid";
import TechnicalAccordion from "@/components/nfinite/TechnicalAccordion";
import GrainScroll from "@/components/nfinite/GrainScroll";
import Testimonials, { type TestimonialData } from "@/components/nfinite/Testimonials";
import Footer from "@/components/nfinite/Footer";
import { Metadata } from 'next';
import { getOptimizationData } from "@/lib/optimization";
import { fetchApiList } from "@/lib/server-api";

interface PageMediaItem {
  pageName: string;
  sectionName: string;
  fieldName: string;
  url: string;
}

function pickHeroMedia(items: PageMediaItem[]): HeroMedia {
  const find = (fieldName: string) =>
    items.find((m) => m.pageName === 'Home' && m.sectionName === 'Hero' && m.fieldName === fieldName)?.url;
  return { video: find('backgroundVideo'), image: find('backgroundImage') };
}

export async function generateMetadata(): Promise<Metadata> {
  const data = await getOptimizationData('/');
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

export default async function Home() {
  // Fetch everything the page needs on the server, in parallel, so the
  // first HTML response already contains hero media, services and testimonials.
  const [data, pageMedia, services, testimonials] = await Promise.all([
    getOptimizationData('/'),
    fetchApiList<PageMediaItem>('/api/pagemedia'),
    fetchApiList<MarqueeService>('/api/services'),
    fetchApiList<TestimonialData>('/api/testimonials'),
  ]);

  return (
    <main className="min-h-screen bg-cream">
      {data?.structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data.structuredData) }}
        />
      )}
      <Navbar />
      <Hero media={pickHeroMedia(pageMedia)} />
      <GrainScroll />
      <ServicesMarquee initialServices={services} />
      <PerformanceGrid />
      <TechnicalAccordion />
      <Testimonials testimonials={testimonials} />
      <Footer />
    </main>
  );
}
