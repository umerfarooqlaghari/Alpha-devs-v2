import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import localFont from 'next/font/local';
import './globals.css';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

/**
 * Fonts are self-hosted (Geist via the `geist` package, Instrument Serif from
 * app/fonts) so builds never depend on Google Fonts being reachable, and there
 * is no third-party request on first paint.
 */
const instrumentSerif = localFont({
    variable: '--font-instrument-serif',
    display: 'swap',
    src: [
        { path: './fonts/instrument-serif-latin-400-normal.woff2', weight: '400', style: 'normal' },
        { path: './fonts/instrument-serif-latin-400-italic.woff2', weight: '400', style: 'italic' },
    ],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://work.alphadevs.co';

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: 'Alpha Devs — Selected Work',
        template: '%s — Alpha Devs',
    },
    description:
        'Case studies from Alpha Devs: platforms, automation and interfaces built for teams that need them to actually work.',
    openGraph: {
        type: 'website',
        siteName: 'Alpha Devs — Selected Work',
        title: 'Alpha Devs — Selected Work',
        description: 'Platforms, automation and interfaces, shipped for real clients.',
    },
    twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html
            lang="en"
            className={`${GeistSans.variable} ${GeistMono.variable} ${instrumentSerif.variable}`}
        >
            <body className="min-h-dvh">
                {/* Marks JS as available before first paint, which is what arms the
                    scroll-reveal styles. Without it every section renders visible. */}
                <script
                    dangerouslySetInnerHTML={{
                        __html: "document.documentElement.classList.add('js')",
                    }}
                />
                <div className="grain" aria-hidden />
                <div className="vignette" aria-hidden />
                <Navbar />
                <main>{children}</main>
                <Footer />
            </body>
        </html>
    );
}
