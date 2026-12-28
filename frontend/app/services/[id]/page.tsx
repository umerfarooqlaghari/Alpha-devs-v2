import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ComponentProps } from 'react';
import Navbar from '@/components/nfinite/Navbar';
import Footer from '@/components/nfinite/Footer';
import ServiceDetailPageContent from '@/components/nfinite/ServiceDetailPageContent';
import { fetchItem } from '@/lib/api';
import { clipDescription, cmsPageMetadata } from '@/lib/optimization';
import { breadcrumbs, JsonLd, serviceSchema } from '@/lib/seo';

type Props = { params: Promise<{ id: string }> };
type Service = ComponentProps<typeof ServiceDetailPageContent>['service'] & { id: string; slug?: string };

const getService = async ({ params }: Props) =>
    fetchItem<Service>(`/api/services/${encodeURIComponent((await params).id)}`);
const pathOf = (service: Service) => `/services/${service.slug || service.id}`;

export async function generateMetadata(props: Props): Promise<Metadata> {
    const service = await getService(props);
    if (!service) return {};
    return cmsPageMetadata(pathOf(service), {
        title: `${service.title} | Alpha Devs`,
        description: clipDescription(service.description) ?? '',
        image: service.imageUrl,
    });
}

export default async function ServiceDetailPage(props: Props) {
    const service = await getService(props);
    if (!service) notFound();

    const path = pathOf(service);
    return (
        <main>
            <JsonLd
                items={[
                    serviceSchema(service.title, service.description ?? '', path),
                    breadcrumbs(['Services', '/services'], [service.title, path]),
                ]}
            />
            <Navbar />
            <ServiceDetailPageContent service={service} />
            <Footer />
        </main>
    );
}
