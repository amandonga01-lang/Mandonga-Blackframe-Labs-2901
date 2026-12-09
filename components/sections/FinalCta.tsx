import TimecodeLabel from "../type/TimecodeLabel";
import RevealLines from "../type/RevealLines";
import Button from "../ui/Button";
import FallSection from "../brand/FallingHole";
import { bookingUrl, site } from "@/content/site";

/** Final statement. `hole` (home only) puts it over the black hole you fall into as the page ends; otherwise a violet glow. */
export default function FinalCta({ index, lines = ["**Send us one video.**", "We'll show you what it could be."], hole = false }: { index: number; lines?: string[]; hole?: boolean }) {
  const content = (
    <div className="wrap section relative grid-12 items-center gap-y-10 w-full">
      <div className={hole ? "col-span-12 lg:col-span-8" : "col-span-12"}>
        <TimecodeLabel index={index}>Final cut</TimecodeLabel>
        <RevealLines className="t-hero mt-6 max-w-[20ch]" lines={lines} />
        <div className="mt-12 flex flex-wrap items-center gap-6">
          <Button href={bookingUrl()} event="book_call_click" size="lg">Book a call</Button>
          <a href={`mailto:${site.email}`} className="t-mono text-text-2 hover:text-text">{site.email}</a>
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
