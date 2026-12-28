import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

import { currentCopy, DEFAULT_DESCRIPTION, DEFAULT_TITLE, getOptimizationData, realScripts, shareImages } from "@/lib/optimization";
import { CmsJsonLd, JsonLd, ORGANIZATION, SITE_URL, WEBSITE } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const globalData = await getOptimizationData('*');

  const title = currentCopy(globalData?.title) || DEFAULT_TITLE;
  const description = currentCopy(globalData?.description) || DEFAULT_DESCRIPTION;

  return {
    // The bare domain redirects here; some apps do not follow a redirect to the share image.
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: currentCopy(globalData?.title) ? globalData.keywords : undefined,
    openGraph: {
      type: "website",
      siteName: "Alpha Devs",
      title: currentCopy(globalData?.ogTitle) || title,
      description: currentCopy(globalData?.ogDescription) || description,
      images: shareImages(globalData?.ogImage),
    },
    icons: {
      // favicon.png is a white mark on transparent, so it disappears on white backgrounds.
      icon: "/icon-512.png",
      apple: "/icon-512.png",
    },
    twitter: { card: "summary_large_image" },
  };
}

import FloatingAvatar from "@/components/nfinite/FloatingAvatar";
import Script from "next/script";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const globalData = await getOptimizationData('*');
  const headerScripts = realScripts(globalData?.headerScripts);
  const bodyScripts = realScripts(globalData?.bodyScripts);

  return (
    <html lang="en">
      <head>
        <JsonLd items={[ORGANIZATION, WEBSITE]} />
        <CmsJsonLd data={globalData} />
      </head>
      <body className="antialiased">
        {/* Google Analytics 4 */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-JYL7NLM3ZZ"
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-JYL7NLM3ZZ',{page_path:window.location.pathname});`}
        </Script>
        {headerScripts && (
          <div dangerouslySetInnerHTML={{ __html: headerScripts }} />
        )}
        {bodyScripts && (
          <div dangerouslySetInnerHTML={{ __html: bodyScripts }} />
        )}
        {children}
        <FloatingAvatar />
        <Analytics />
        {globalData?.footerScripts && (
          <div dangerouslySetInnerHTML={{ __html: globalData.footerScripts }} />
        )}
      </body>
    </html>
  );
}
