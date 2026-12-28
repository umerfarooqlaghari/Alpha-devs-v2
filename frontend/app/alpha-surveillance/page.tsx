import type { Metadata } from 'next';
import SurveillanceExperience from '@/components/surveillance/SurveillanceExperience';
import { getOptimizationData } from '@/lib/optimization';

const PATH = '/alpha-surveillance';
const DEFAULT_TITLE = 'Alpha Surveillance · AI video analytics for factories | Alpha Devs';
const DEFAULT_DESCRIPTION =
    'Turn the CCTV you already have into live alerts for missing PPE, no-go zones, fire and smoke, unsafe lifting and empty stations, with the evidence saved for every audit. Runs on site, on your existing IP cameras.';

export async function generateMetadata(): Promise<Metadata> {
    const data = await getOptimizationData(PATH);
    const title = data?.title || DEFAULT_TITLE;
    const description = data?.description || DEFAULT_DESCRIPTION;

    return {
        title,
        description,
        keywords: data?.keywords,
        openGraph: {
            title: data?.ogTitle || title,
            description: data?.ogDescription || description,
            images: [{ url: data?.ogImage || '/home/surveillance.jpg' }],
        },
    };
}

export default async function AlphaSurveillancePage() {
    const data = await getOptimizationData(PATH);

    return (
        <>
            {data?.structuredData && (
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data.structuredData) }} />
            )}
            <SurveillanceExperience />
        </>
    );
}
