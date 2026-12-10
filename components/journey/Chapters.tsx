import Reveal from "../type/Reveal";
import ShowreelPlayer from "../video/ShowreelPlayer";
import { site } from "@/content/site";

/**
 * The parts of the home journey that are only space: the fall, the black frame, the emergence, and the flights
 * between sections. Their heights give the camera room to travel. `journey-gap` collapses them to nothing under
 * reduced motion or the footer's motion switch (see globals.css), so those visitors get the sections back to back.
 */
export function Gap({ chapter, className }: { chapter?: string; className: string }) {
  return <div aria-hidden="true" data-chapter={chapter} className={`journey-gap ${className}`} />;
}

/** Between two sections: room for the camera to fly to the next view. */
export function Flight() {
  return <Gap className="h-[50svh] md:h-[70svh]" />;
}

/** The fall into the hole, the moment of pure black (a cut on black, which is where the name comes from), the emergence. */
export function Crossing() {
  return (
    <>
      <Gap chapter="fall" className="h-[170svh]" />
      <section data-chapter="black" className="relative flex h-[100svh] items-center justify-center">
        <Reveal>
          <p className="t-h1 text-center text-balance">
            Every story starts <strong>on black.</strong>
          </p>
        </Reveal>
      </section>
      <Gap chapter="emerge" className="h-[90svh]" />
    </>
  );
}

/** First view of the galaxy: the showreel window floating in front of its core, with the three pillars. */
export function ReelChapter() {
  return (
    <section data-chapter="reel" className="relative">
      <div className="wrap section">
        <Reveal>
          <div className="relative rounded-[20px] border border-white/12 bg-ink/85 p-1.5 md:p-2 shadow-[0_-30px_120px_-20px_rgb(123_92_255/0.45)]">
            <div className="flex items-center gap-2 px-3 py-2.5 md:py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="ml-3 t-mono text-text-3">BlackFrame Labs · Showreel</span>
            </div>
            <ShowreelPlayer />
          </div>
        </Reveal>
        <ul className="mt-10 md:mt-14 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {site.pillars.map((p, i) => (
            <li key={p.title} className="card-dash bg-ink/70 p-5 md:p-6">
              <p className="t-mono text-text-3">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-3 font-display text-[length:var(--fs-3)] leading-none">{p.title}</p>
              <p className="mt-2 t-body text-[length:var(--fs--1)] md:text-[length:var(--fs--1)]">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
