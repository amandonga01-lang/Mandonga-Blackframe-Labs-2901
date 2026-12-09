import Image from "next/image";
import TimecodeLabel from "../type/TimecodeLabel";
import RevealLines from "../type/RevealLines";
import Button from "../ui/Button";
import VideoPlayer from "../video/VideoPlayer";
import MediaReveal from "../ui/MediaReveal";
import StatChips from "../ui/StatChip";
import type { Service } from "@/content/services";
import { bySlug } from "@/content/portfolio";
import { bookingUrl, cta } from "@/content/site";

export default function ServiceHero({ s }: { s: Service }) {
  const sample = bySlug(s.sample);
  const vertical = sample?.format === "vertical";
  return (
    <section className="wrap pt-36 md:pt-44 pb-[var(--section-y)]">
      <div className="grid-12 gap-y-12 items-end">
        <div className={vertical ? "col-span-12 md:col-span-7" : "col-span-12 md:col-span-6"}>
          <TimecodeLabel index={0}>{`Service ${s.number}`}</TimecodeLabel>
          <RevealLines as="h1" immediate className="t-h1 mt-6" lines={[s.title]} />
          <p className="mt-6 font-medium text-[length:clamp(var(--fs-1),1.8vw,var(--fs-2))] leading-[1.3] tracking-[-0.01em] text-text-2 max-w-[22ch]">{s.promise}</p>
          <StatChips
            className="mt-8"
            items={[
              { label: "First cut", value: /24/.test(s.turnaround) ? "24–48 h" : "Agreed date" },
              { label: "Deliverables", value: String(s.deliverables.length) },
              { label: "Price", value: s.priceFrom ? s.priceFrom.replace(/^from\s*/i, "From ") : "Quote" },
            ]}
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={bookingUrl()} event="book_call_click" size="lg">{cta.label}</Button>
            <Button href="#work" variant="outline" size="lg">See the work</Button>
          </div>
        </div>
        {sample && (
          <MediaReveal className={vertical ? "col-span-8 col-start-3 md:col-start-9 md:col-span-4" : "col-span-12 md:col-start-7 md:col-span-6"}>
            <div className={`relative overflow-hidden rounded-lg bg-surface ${vertical ? "aspect-[9/16]" : "aspect-video"}`}>
              {/* Poster as a real, prioritised image (the LCP); the loop plays on top once loaded. */}
              <Image src={sample.poster} alt="" fill priority fetchPriority="high" sizes={vertical ? "(max-width:768px) 66vw, 30vw" : "(max-width:768px) 100vw, 50vw"} className="object-cover" />
              <VideoPlayer src={sample.previewSrc} mode="preview" active lazy={false} label={`${sample.title} sample`} className="absolute inset-0 h-full w-full" />
            </div>
          </MediaReveal>
        )}
      </div>
    </section>
  );
}
