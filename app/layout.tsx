import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "@/styles/globals.css";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Cursor from "@/components/layout/Cursor";
import Grain from "@/components/layout/Grain";
import HashRedirect from "@/components/layout/HashRedirect";
import { site } from "@/content/site";
import { JsonLd, organizationLd } from "@/lib/seo";

// Editorial system: Geist for headlines and text, Instrument Serif italic for the one emphasised phrase,
// Geist Mono for labels. Archivo Expanded is kept only for the BLACKFRAME wordmark.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-geist-mono", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic"], variable: "--font-serif", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: video editing for founders, podcasts and Meta ads`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0D0D0D", colorScheme: "dark" };

const adobeKit = process.env.NEXT_PUBLIC_ADOBE_FONTS_KIT;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${serif.variable} ${archivo.variable}`}>
      <head>
        {adobeKit && (
          <>
            <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
            <link rel="stylesheet" href={`https://use.typekit.net/${adobeKit}.css`} />
          </>
        )}
        <JsonLd data={organizationLd()} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] rounded-full bg-signal-fill px-4 py-2 text-white">
          Skip to content
        </a>
        <HashRedirect />
        <SmoothScroll />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Grain />
        <Cursor />
        <Analytics />
      </body>
    </html>
  );
}
