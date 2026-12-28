import type { Metadata } from 'next';
import SurveillanceExperience from '@/components/surveillance/SurveillanceExperience';
import { cmsPageMetadata, getOptimizationData } from '@/lib/optimization';
import { CmsJsonLd } from '@/lib/seo';

const PATH = '/alpha-surveillance';
const DEFAULT_TITLE = 'Alpha Surveillance · AI video analytics for factories | Alpha Devs';
const DEFAULT_DESCRIPTION =
    'Turn the CCTV you already have into live alerts for missing PPE, no-go zones, fire and smoke, unsafe lifting and empty stations, with the evidence saved for every audit. Runs on site, on your existing IP cameras.';

export function generateMetadata(): Promise<Metadata> {
    return cmsPageMetadata(PATH, { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, image: '/home/surveillance.jpg' });
}

export default async function AlphaSurveillancePage() {
    const data = await getOptimizationData(PATH);

    return (
        <>
            <CmsJsonLd data={data} />
            <SurveillanceExperience />
        </>
    );
}
