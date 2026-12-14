import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import localFont from "next/font/local";
import "./globals.css";

import { getOptimizationData } from "@/lib/optimization";

export async function generateMetadata(): Promise<Metadata> {
  const globalData = await getOptimizationData('*');

  return {
    title: globalData?.title || "Alpha Development",
    description: globalData?.description || "Take your business to the next level with Alpha Development",
    keywords: globalData?.keywords,
    openGraph: {
      title: globalData?.ogTitle || globalData?.title || "Alpha Development",
      description: globalData?.ogDescription || globalData?.description,
      images: globalData?.ogImage && !globalData.ogImage.includes('your-cloud-name')
        ? [{ url: globalData.ogImage }]
        : [{ url: "/AlphaDevslogo.png", width: 1200, height: 630 }],
    },
    icons: {
      icon: "/favicon.png",
    },
  };
}

/**
 * Plus Jakarta Sans, self-hosted (variable weight 200-800) so builds never
 * depend on Google Fonts being reachable and there is no third-party request
 * on first paint. Same approach as portfolio/.
 */
const plusJakartaSans = localFont({
  variable: "--font-plus-jakarta-sans",
  display: "swap",
  src: [
    { path: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/plus-jakarta-sans-latin-wght-italic.woff2", weight: "200 800", style: "italic" },
  ],
});

import FloatingAvatar from "@/components/nfinite/FloatingAvatar";
import Script from "next/script";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const globalData = await getOptimizationData('*');

  return (
    <html lang="en" className={plusJakartaSans.variable}>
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
