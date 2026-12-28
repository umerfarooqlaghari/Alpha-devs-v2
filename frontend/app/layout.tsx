import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

import { DEFAULT_SHARE_IMAGE, getOptimizationData } from "@/lib/optimization";

export async function generateMetadata(): Promise<Metadata> {
  const globalData = await getOptimizationData('*');

  return {
    metadataBase: new URL("https://alpha-devs.cloud"),
    title: globalData?.title || "Alpha Development",
    description: globalData?.description || "Take your business to the next level with Alpha Development",
    keywords: globalData?.keywords,
    openGraph: {
      title: globalData?.ogTitle || globalData?.title || "Alpha Development",
      description: globalData?.ogDescription || globalData?.description,
      // The seeded CMS record points at the old square logo; use the share card instead.
      images: globalData?.ogImage && !/your-cloud-name|AlphaDevslogo/.test(globalData.ogImage)
        ? [{ url: globalData.ogImage }]
        : [DEFAULT_SHARE_IMAGE],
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

  return (
    <html lang="en">
      <head>
        {globalData?.structuredData && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(globalData.structuredData) }}
          />
        )}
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
        {globalData?.headerScripts && (
          <div dangerouslySetInnerHTML={{ __html: globalData.headerScripts }} />
        )}
        {globalData?.bodyScripts && (
          <div dangerouslySetInnerHTML={{ __html: globalData.bodyScripts }} />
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
