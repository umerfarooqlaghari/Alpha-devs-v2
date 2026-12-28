/** Who we are and how pages describe themselves to search engines (schema.org). */
export const SITE_URL = 'https://www.alpha-devs.cloud';

const ORG_ID = `${SITE_URL}/#organization`;
export const absolute = (path: string) => new URL(path, SITE_URL).toString();

/** Facts only: these must match what the site itself says. */
export const ORGANIZATION = {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'Alpha Devs',
    alternateName: 'Alpha-Devs',
    url: SITE_URL,
    logo: absolute('/icon-512.png'),
    description: 'A London studio that designs and builds mobile apps and internal enterprise software.',
    foundingDate: '2025',
    email: 'info@alpha-devs.cloud',
    telephone: '+447882512086',
    address: { '@type': 'PostalAddress', addressLocality: 'London', addressCountry: 'GB' },
    sameAs: ['https://www.linkedin.com/company/106025983'],
};

export const WEBSITE = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'Alpha Devs',
    url: SITE_URL,
    publisher: { '@id': ORG_ID },
};

export function serviceSchema(name: string, description: string, path: string) {
    return {
        '@type': 'Service',
        name,
        serviceType: name,
        description,
        url: absolute(path),
        provider: { '@id': ORG_ID },
    };
}

export function breadcrumbs(...trail: [name: string, path: string][]) {
    return {
        '@type': 'BreadcrumbList',
        itemListElement: [['Home', '/'] as [string, string], ...trail].map(([name, path], i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name,
            item: absolute(path),
        })),
    };
}

export function articleSchema(post: {
    title: string;
    slug: string;
    excerpt?: string | null;
    coverImage?: string | null;
    createdAt: string;
    updatedAt?: string;
}) {
    return {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt || undefined,
        image: absolute(post.coverImage || '/share-card.jpg'),
        datePublished: post.createdAt,
        dateModified: post.updatedAt || post.createdAt,
        mainEntityOfPage: absolute(`/blog/${post.slug}`),
        author: { '@id': ORG_ID },
        publisher: { '@id': ORG_ID },
    };
}

/** Emits schema.org data. "<" is escaped so CMS text can never close the script tag. */
export function JsonLd({ items }: { items: object[] }) {
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': items }).replace(/</g, '\\u003c');
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** The structured data typed in the admin, unless it is the seeded data naming a different company and domain. */
export function CmsJsonLd({ data }: { data?: { structuredData?: unknown } | null }) {
    if (!data?.structuredData) return null;
    const json = JSON.stringify(data.structuredData);
    if (/Alpha Development|alpha-devs\.com|"What is Retrieval-Augmented Generation \(RAG\)\?"|^\{"name":"Home"/.test(json)) return null;
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, '\\u003c') }} />;
}
