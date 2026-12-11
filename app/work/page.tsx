import type { Metadata } from "next";
import PageHead from "@/components/sections/PageHead";
import WorkBrowser from "@/components/work/WorkBrowser";
import FinalCta from "@/components/sections/FinalCta";
import { episodes, portfolio } from "@/content/portfolio";
import { JsonLd, breadcrumbLd, videoLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Work",
  description: `${portfolio.length} edits for podcasts, founders, SaaS teams and Meta advertisers. Filter by service and format.`,
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHead
        index={1}
        label="Work"
        lines={["The **work.**"]}
        intro={
          <>
            {portfolio.length} pieces of real client work. <span className="[@media(hover:none)]:hidden">Hover to preview, click</span><span className="[@media(hover:hover)]:hidden">Tap any piece</span> to watch with sound.
          </>
        }
        chips={[
          { label: "Pieces", value: String(portfolio.length) },
          ...(episodes.length ? [{ label: "Full episodes", value: String(episodes.length) }] : []),
          { label: "Formats", value: "16:9 · 9:16" },
        ]}
      />
      <section className="wrap -mt-12 md:-mt-16 pb-[var(--section-y)]">
        <WorkBrowser />
      </section>
      <FinalCta index={2} lines={["Want one of these", "**for your brand?**"]} />
      {/* Only the first page is in the server HTML (the grid pages 24 at a time), so only those get VideoObject. */}
      <JsonLd data={[...videoLd(portfolio.slice(0, 24)), breadcrumbLd([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }])]} />
    </>
  );
}
