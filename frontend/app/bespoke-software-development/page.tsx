import type { Metadata } from 'next';
import { BESPOKE } from '@/components/landing/data';
import LandingPage from '@/components/landing/LandingPage';
import { cmsPageMetadata } from '@/lib/optimization';
import { breadcrumbs, JsonLd, serviceSchema } from '@/lib/seo';

export function generateMetadata(): Promise<Metadata> {
    return cmsPageMetadata(BESPOKE.path, BESPOKE);
}

export default function Page() {
    return (
        <>
            <JsonLd items={[serviceSchema(BESPOKE.name, BESPOKE.description, BESPOKE.path), breadcrumbs([BESPOKE.name, BESPOKE.path])]} />
            <LandingPage page={BESPOKE} />
        </>
    );
}
