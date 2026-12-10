"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import RevealLines from "../type/RevealLines";
import Button from "../ui/Button";
import Rich from "../type/Rich";
import Sparkle from "../brand/Sparkle";
import { bookingUrl, site, cta } from "@/content/site";

/**
 * The first screen of the journey: the offer and both calls to action, over the black hole (drawn by the page-wide
 * JourneyCanvas, below the copy). As you scroll the copy lifts away and the camera starts to fall in.
 *
 * Reduced motion is handled in CSS (`motion-reduce:` beats the inline style), so server and client markup match.
 */
const STILL = "motion-reduce:transform-none! motion-reduce:opacity-100!";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Function form on purpose: a range-form transform of this preset-offset scroll value is handed to a native
  // ViewTimeline animation, so the JS curve would not be what renders.
  const fade = useTransform(p, (v) => 1 - clamp01((v - 0.12) / 0.4));
  const lift = useTransform(p, (v) => v * -180);

  return (
    <section ref={ref} data-chapter="hero" className="relative flex min-h-[100svh] flex-col">
      <motion.div style={{ y: lift, opacity: fade }} className={`${STILL} wrap relative z-20 flex flex-col items-center text-center pt-28 md:pt-36`}>
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/60 px-3.5 py-1.5 t-mono text-text">
          <Sparkle className="text-signal-text" />
          {site.hero.chip}
        </p>
        <RevealLines as="h1" immediate className="t-hero mt-7 text-balance max-sm:text-[length:clamp(2.25rem,11.2vw,var(--fs-5))]! sm:max-w-[30ch]" lines={site.hero.lines} />
        <p className="t-body mt-6 max-w-[52ch] mx-auto"><Rich text={site.hero.sub} /></p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={bookingUrl()} event="book_call_click" size="lg">{cta.label}</Button>
          <Button href="#showreel" variant="outline" size="lg">Watch showreel</Button>
        </div>
        <a href="#work" className="mt-5 text-[length:var(--fs--1)] text-text-2 underline decoration-white/25 underline-offset-4 transition-colors hover:text-text hover:decoration-white/60">
          Skip the intro and see the work
        </a>
      </motion.div>
      <p aria-hidden="true" className="mt-auto pb-8 text-center text-[length:var(--fs--1)] text-text-3 motion-reduce:hidden [html.motion-off_&]:hidden">
        Scroll to fall in
      </p>
    </section>
  );
}
