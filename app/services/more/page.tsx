import type { Metadata } from "next";
import PageHead from "@/components/sections/PageHead";
import SectionHead from "@/components/sections/SectionHead";
import Reveal from "@/components/type/Reveal";
import WorkBrowser from "@/components/work/WorkBrowser";
import FinalCta from "@/components/sections/FinalCta";
import { moreServices } from "@/content/services";

export const metadata: Metadata = {
  title: "More services",
  description: "Motion graphics, captions, thumbnails, colour grading, sound design, brand and event films, and repurposing long videos into shorts.",
  alternates: { canonical: "/services/more" },
};

export default function MorePage() {
  return (
    <>
      <PageHead label="Also available" lines={["More **services.**"]} chips={[{ label: "Services", value: String(moreServices.length) }, { label: "Quote", value: "On scope" }]} />
      <section className="wrap pb-[var(--section-y)]">
        <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {moreServices.map((m, i) => (
            <li key={m}>
              <Reveal className="h-full">
                <div className="card-dash flex h-full min-h-[140px] md:min-h-[180px] flex-col justify-between gap-6 p-4 md:p-6">
                  <span className="font-display text-[length:clamp(var(--fs-3),4vw,var(--fs-5))] leading-none text-text-3">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[length:clamp(var(--fs-0),1.3vw,var(--fs-1))] font-medium leading-snug tracking-[-0.01em]">{m}</span>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>
      <section className="wrap section pt-0">
        <SectionHead index={1} label="Examples" lines={["Brand, motion and", "**property films.**"]} size="t-h2" />
        <WorkBrowser only="more" />
      </section>
      <FinalCta index={2} />
    </>
  );
}
