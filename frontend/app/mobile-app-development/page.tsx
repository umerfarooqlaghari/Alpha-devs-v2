import type { Metadata } from 'next';
import { MOBILE } from '@/components/landing/data';
import LandingPage from '@/components/landing/LandingPage';
import { cmsPageMetadata } from '@/lib/optimization';
import { breadcrumbs, JsonLd, serviceSchema } from '@/lib/seo';

export function generateMetadata(): Promise<Metadata> {
    return cmsPageMetadata(MOBILE.path, MOBILE);
}

export default function Page() {
    return (
        <>
            <JsonLd items={[serviceSchema(MOBILE.name, MOBILE.description, MOBILE.path), breadcrumbs([MOBILE.name, MOBILE.path])]} />
            <LandingPage page={MOBILE} />
        </>
    );
}
