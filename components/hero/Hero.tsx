"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import RevealLines from "../type/RevealLines";
import Button from "../ui/Button";
import Rich from "../type/Rich";
import BlackHole from "../brand/BlackHole";
import Sparkle from "../brand/Sparkle";
import ShowreelPlayer from "../video/ShowreelPlayer";
import { bookingUrl, site } from "@/content/site";

/**
 * Centred statement on top. Below it, the showreel sits in a framed window and the black hole rises out of
 * the window's top edge. On scroll, the hole climbs and swells, the window tilts flat and the headline drifts
 * up at its own speed (parallax). Reduced motion gets the same layout, still.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const holeY = useTransform(scrollYProgress, [0, 0.6], ["0%", "-14%"]);
  const holeScale = useTransform(scrollYProgress, [0, 0.6], [1, 1.18]);
  const tilt = useTransform(scrollYProgress, [0, 0.35], [16, 0]);
  const lift = useTransform(scrollYProgress, [0, 0.35], [40, 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.5], [0, -90]);
  const copyFade = useTransform(scrollYProgress, [0.15, 0.5], [1, 0.25]);

  return (
    <section ref={ref} className="relative isolate overflow-clip">
      <motion.div style={still ? undefined : { y: copyY, opacity: copyFade }} className="wrap relative z-20 flex flex-col items-center text-center pt-32 md:pt-40">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] backdrop-blur px-3.5 py-1.5 t-mono text-text">
          <Sparkle className="text-signal-text" />
          {site.hero.chip}
        </p>
        <RevealLines as="h1" immediate className="t-hero mt-7 max-w-[13ch] sm:max-w-[30ch]" lines={site.hero.lines} />
        <p className="t-body mt-6 max-w-[52ch] mx-auto"><Rich text={site.hero.sub} /></p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={bookingUrl()} event="book_call_click" size="lg">Book a call</Button>
          <Button href="#showreel" variant="outline" size="lg">Watch showreel</Button>
        </div>
      </motion.div>

      {/* The stage: black hole behind, showreel window in front, the horizon line where they meet. */}
      <div className="wrap relative mt-[min(52vw,300px)] md:mt-[min(30vw,380px)]" style={{ perspective: "1400px" }}>
        <motion.div
          aria-hidden="true"
          style={still ? undefined : { y: holeY, scale: holeScale }}
          className="pointer-events-none absolute left-1/2 top-0 -z-10 w-[190vw] md:w-[130vw] lg:w-[min(118vw,1900px)] -translate-x-1/2 -translate-y-1/2 origin-bottom [mask-image:radial-gradient(closest-side,#000_62%,transparent)]"
        >
          <BlackHole className="relative aspect-[16/10] w-full" tilt={-0.05} />
        </motion.div>

        <motion.div
          style={still ? undefined : { rotateX: tilt, y: lift, transformOrigin: "50% 0%" }}
          className="relative rounded-[20px] border border-white/12 bg-ink/70 p-1.5 md:p-2 backdrop-blur-xl shadow-[0_-30px_120px_-20px_rgb(123_92_255/0.55)]"
        >
          {/* Horizon line: where the disk meets the window. */}
          <span aria-hidden="true" className="pointer-events-none absolute -top-px left-[6%] right-[6%] h-px bg-[linear-gradient(90deg,transparent,rgb(168_150_255/0.9)_30%,#fff_50%,rgb(168_150_255/0.9)_70%,transparent)] shadow-[0_0_18px_2px_rgb(123_92_255/0.7)]" />
          <div className="flex items-center gap-2 px-3 py-2.5 md:py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="ml-3 t-mono text-text-3">BlackFrame Labs · Showreel</span>
          </div>
          <ShowreelPlayer />
        </motion.div>
      </div>

      <ul className="wrap mt-14 md:mt-20 pb-[var(--section-y)] grid grid-cols-1 sm:grid-cols-3 gap-3">
        {site.pillars.map((p, i) => (
          <li key={p.title} className="card-dash p-5 md:p-6">
            <p className="t-mono text-text-3">{String(i + 1).padStart(2, "0")}</p>
            <p className="mt-3 font-display text-[length:var(--fs-3)] leading-none">{p.title}</p>
            <p className="mt-2 t-body text-[length:var(--fs--1)] md:text-[length:var(--fs--1)]">{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
