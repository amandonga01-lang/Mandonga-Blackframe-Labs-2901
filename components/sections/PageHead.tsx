import type { ReactNode } from "react";
import TimecodeLabel from "../type/TimecodeLabel";
import RevealLines from "../type/RevealLines";
import StatChips from "../ui/StatChip";

/**
 * Standard inner-page header: timecode label, big headline arriving from depth, intro on the right,
 * optional slanted stat chips (facts only) and an optional slot underneath (e.g. filters).
 * A faint violet glow sits behind the headline so every inner page opens with the same depth as home.
 */
export default function PageHead({
  label,
  lines,
  intro,
  chips,
  index = 0,
  children,
}: {
  label: string;
  lines: string[];
  intro?: ReactNode;
  chips?: { label: string; value: string }[];
  index?: number;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate wrap pt-36 md:pt-44 pb-16 md:pb-24">
      <div aria-hidden="true" className="pointer-events-none absolute -z-10 left-[-10%] top-[10%] h-[70%] w-[min(80vw,900px)] bg-[radial-gradient(closest-side,rgb(123_92_255/0.16),transparent_70%)] blur-[40px]" />
      <TimecodeLabel index={index}>{label}</TimecodeLabel>
      <div className="grid-12 mt-6 items-end gap-y-8">
        <RevealLines as="h1" immediate className="t-h1 col-span-12 md:col-span-8" lines={lines} />
        {(intro || chips?.length) && (
          <div className="col-span-12 md:col-span-4 flex flex-col gap-6 reveal-line" style={{ animationDelay: "0.2s" }}>
            {intro && <p className="t-body">{intro}</p>}
            {chips && chips.length > 0 && <StatChips items={chips} />}
          </div>
        )}
      </div>
      {children}
    </section>
  );
}
