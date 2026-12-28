import { Metadata } from 'next';
import HomeExperience from '@/components/home/HomeExperience';
import { FALLBACK_TESTIMONIALS, type Testimonial } from '@/components/home/data';
import { getOptimizationData, shareImages } from '@/lib/optimization';

const DEFAULT_TITLE = 'Alpha Devs · Mobile apps and internal software';
const DEFAULT_DESCRIPTION =
  'A London studio that designs and builds mobile apps and internal enterprise software, with GTM, marketing, cloud, AI and cyber security around the build.';

/** Wording seeded into the CMS before the redesign. Treated as unset; anything else typed in the admin still wins. */
const PRE_REDESIGN_COPY = new Set([
  'Alpha Development | Beyond Software Engineering',
  'Alpha Development Home',
  'We build autonomous AI pipelines and scalable cloud architectures that drive business efficiency.',
]);

const current = (value?: string | null) => {
  const text = value?.trim();
  return text && !PRE_REDESIGN_COPY.has(text) ? text : undefined;
};

export async function generateMetadata(): Promise<Metadata> {
  const data = await getOptimizationData('/');
  const title = current(data?.title) || DEFAULT_TITLE;
  const description = current(data?.description) || DEFAULT_DESCRIPTION;

  return {
    title,
    description,
    keywords: data?.keywords,
    openGraph: {
      type: 'website',
      siteName: 'Alpha Devs',
      url: '/',
      title: current(data?.ogTitle) || title,
      description: current(data?.ogDescription) || description,
      images: shareImages(data?.ogImage),
    },
  };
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
      {data?.structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data.structuredData) }}
        />
      )}
      <HomeExperience testimonials={testimonials} />
    </>
  );
}
