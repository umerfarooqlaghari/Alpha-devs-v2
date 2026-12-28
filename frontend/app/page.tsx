import { Metadata } from 'next';
import HomeExperience from '@/components/home/HomeExperience';
import { FALLBACK_TESTIMONIALS, type Testimonial } from '@/components/home/data';
import { cmsPageMetadata, DEFAULT_DESCRIPTION, DEFAULT_TITLE, getOptimizationData } from '@/lib/optimization';
import { CmsJsonLd } from '@/lib/seo';

export function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata('/', { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION });
}

/** Testimonials come from the CMS; if it cannot be reached the page still renders with a few known ones. */
async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(`${API_URL}/api/testimonials`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return FALLBACK_TESTIMONIALS;

    const data: unknown = await res.json();
    if (!Array.isArray(data)) return FALLBACK_TESTIMONIALS;

    const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
    const list = data
      .map((item): Testimonial => ({
        author: text(item?.author),
        role: text(item?.role),
        company: text(item?.company),
        quote: text(item?.quote),
      }))
      .filter((t) => t.author && t.quote);

    return list.length ? list : FALLBACK_TESTIMONIALS;
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    return FALLBACK_TESTIMONIALS;
  }
}

export default async function Home() {
  const [data, testimonials] = await Promise.all([getOptimizationData('/'), getTestimonials()]);

  return (
    <>
      <CmsJsonLd data={data} />
      <HomeExperience testimonials={testimonials} />
    </>
  );
}
