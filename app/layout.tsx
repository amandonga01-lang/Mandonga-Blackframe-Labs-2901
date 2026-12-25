import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Sans, League_Gothic } from "next/font/google";
import RefreshWorkCache from "@/components/layout/RefreshWorkCache";
import { Analytics } from "@vercel/analytics/next";
import "@/styles/globals.css";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Cursor from "@/components/layout/Cursor";
import Grain from "@/components/layout/Grain";
import PageGrid from "@/components/layout/PageGrid";
import TiltField from "@/components/layout/TiltField";
import HashRedirect from "@/components/layout/HashRedirect";
import JourneyCanvas from "@/components/journey/JourneyCanvas";
import { MOTION_SCRIPT } from "@/lib/motionScript";
import { site } from "@/content/site";
import { JsonLd, organizationLd, websiteLd } from "@/lib/seo";

// Type system from fourhorsemenmedia.com: a tall condensed gothic in caps for headlines (they use Champion
// Gothic; League Gothic is the free look-alike from the same Alternate Gothic lineage) and Instrument Sans for
// everything else. Archivo Expanded is kept only for the BLACKFRAME wordmark.
const gothic = League_Gothic({ subsets: ["latin"], variable: "--font-gothic", display: "swap" });
const sans = Instrument_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans-text", display: "swap" });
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
    <html lang="en" suppressHydrationWarning className={`${gothic.variable} ${sans.variable} ${archivo.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
        {adobeKit && (
          <>
            <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
            <link rel="stylesheet" href={`https://use.typekit.net/${adobeKit}.css`} />
          </>
        )}
        <JsonLd data={[organizationLd(), websiteLd()]} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] rounded-full bg-signal-fill px-4 py-2 text-white">
          Skip to content
        </a>
        <JourneyCanvas />
        <PageGrid />
        <HashRedirect />
        <SmoothScroll />
        <Nav />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        <Grain />
        <Cursor />
        <TiltField />
        <RefreshWorkCache />
        <Analytics />
      </body>
    </html>
  );
}
