import TimecodeLabel from "../type/TimecodeLabel";
import RevealLines from "../type/RevealLines";
import Button from "../ui/Button";
import FallSection from "../brand/FallingHole";
import { bookingUrl, site, cta } from "@/content/site";

/**
 * Final statement: the free sample-cut offer (one 30–60 s clip, cut and sent back within 48 hours, one per company).
 * `hole` (home only) puts it over the black hole you fall into as the page ends; otherwise a violet glow.
 */
export default function FinalCta({ index, lines = ["**Send us one clip.**", "We'll send back a sample cut in 48 hours."], hole = false }: { index: number; lines?: string[]; hole?: boolean }) {
  const content = (
    <div className="wrap section relative grid-12 items-center gap-y-10 w-full">
      <div className={hole ? "col-span-12 lg:col-span-8" : "col-span-12"}>
        <TimecodeLabel index={index}>Final cut</TimecodeLabel>
        <RevealLines className="t-hero mt-6 max-w-[20ch]" lines={lines} />
        <p className="t-body mt-8 text-text!">A free sample cut of one 30–60 second clip, delivered in 48 hours. One per company.</p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button href="/contact?intent=sample" size="lg">Send a clip</Button>
          <Button href={bookingUrl()} event="book_call_click" variant="outline" size="lg">{cta.label}</Button>
          <a
            href={`mailto:${site.email}`}
            className="inline-flex h-14 items-center rounded-full border border-white/25 px-7 text-[length:var(--fs-0)] font-medium text-text transition-colors duration-500 ease-studio hover:border-text hover:bg-white/[0.04]"
          >
            {site.email}
          </a>
        </div>
      </div>
    </div>
  );
  if (hole) return <FallSection>{content}</FallSection>;
  return (
    <section className="relative isolate">
      <div className="glow" aria-hidden="true" />
      {content}
    </section>
  );
}
