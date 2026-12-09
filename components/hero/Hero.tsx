"use client";
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import RevealLines from "../type/RevealLines";
import Button from "../ui/Button";
import Rich from "../type/Rich";
import BlackHole from "../brand/BlackHole";
import Sparkle from "../brand/Sparkle";
import Starfield from "../brand/Starfield";
import ShowreelPlayer from "../video/ShowreelPlayer";
import { bookingUrl, site, cta } from "@/content/site";
import { useReducedMotionSafe } from "@/lib/useMedia";

/**
 * Centred statement on top. Below it, the showreel sits in a framed window and the black hole rises out of
 * the window's top edge.
 *
 * Depth: five layers (far stars, near stars, black hole, window, headline) move at their own scroll speeds and
 * shift with the mouse like a camera drifting. Phones get half-strength scroll parallax and no pointer motion;
 * reduced motion gets the same layout, still.
 *
 * Reduced motion is handled in CSS, not by branching the markup: every motion layer always renders its style
 * (so server and client HTML match) and carries `motion-reduce:transform-none! motion-reduce:opacity-100!`,
 * which beats the inline transform/opacity. The hydration-safe hook only gates effects and the camera.
 */
const STILL = "motion-reduce:transform-none! motion-reduce:opacity-100!";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** One depth layer: scroll moves it `scroll` px over the hero (scaled by strength k), the mouse drifts it `drift` px. */
function useLayer(p: MotionValue<number>, mx: MotionValue<number>, my: MotionValue<number>, k: MotionValue<number>, scroll: number, drift: number) {
  const x = useTransform([mx, k] as MotionValue<number>[], ([m, kk]: number[]) => m * -drift * (kk < 1 ? 0 : 1));
  const y = useTransform([p, my, k] as MotionValue<number>[], ([sp, m, kk]: number[]) => sp * scroll * kk + m * -drift * 0.6);
  return [x, y] as const;
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotionSafe();
  const k = useMotionValue(1); // parallax strength: 1 desktop, 0.5 phones
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const mx = useSpring(px, { stiffness: 50, damping: 18, mass: 0.6 });
  const my = useSpring(py, { stiffness: 50, damping: 18, mass: 0.6 });

  useEffect(() => {
    if (still) return;
    if (!window.matchMedia("(min-width: 768px)").matches) k.set(0.5);
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [still, px, py, k]);

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const [farX, farY] = useLayer(p, mx, my, k, -120, 8);
  const [nearX, nearY] = useLayer(p, mx, my, k, -420, 26);
  const [holeX, holeY] = useLayer(p, mx, my, k, -260, 16);
  const holeScale = useTransform([p, k] as MotionValue<number>[], ([sp, kk]: number[]) => 1 + Math.min(sp / 0.6, 1) * 0.2 * kk);
  const [copyX, copyY] = useLayer(p, mx, my, k, -380, -10);
  // Function form on purpose: a range-form transform of this preset-offset scroll value gets framer-motion's
  // `accelerate` config and is handed to a native ViewTimeline animation, so the JS curve would not be what renders.
  const copyFade = useTransform(p, (v) => 1 - 0.8 * clamp01((v - 0.15) / 0.35));
  // The window: tilted back at the top, flattening as it scrolls in, and turning slightly toward the mouse.
  const winRX = useTransform([p, my] as MotionValue<number>[], ([sp, m]: number[]) => Math.max(0, 16 - sp * 46) - m * 5);
  const winRY = useTransform(mx, (v) => v * 7);
  const lift = useTransform(p, (v) => 40 * (1 - clamp01(v / 0.35)));

  return (
    <section ref={ref} className="relative isolate overflow-clip">
      {/* Star layers: far (small, slow) and near (bigger, fast). */}
      <motion.div aria-hidden="true" style={{ x: farX, y: farY }} className={`${STILL} pointer-events-none absolute -inset-x-10 -top-10 h-[140%] -z-30`}>
        <Starfield count={220} seed={7} size={0.9} opacity={0.55} className="h-full w-full" />
      </motion.div>
      <motion.div aria-hidden="true" style={{ x: nearX, y: nearY }} className={`${STILL} pointer-events-none absolute -inset-x-16 -top-16 h-[160%] -z-20`}>
        <Starfield count={45} seed={91} size={1.9} opacity={0.8} className="h-full w-full" />
      </motion.div>
      <motion.div style={{ x: copyX, y: copyY, opacity: copyFade }} className={`${STILL} wrap relative z-20 flex flex-col items-center text-center pt-32 md:pt-40`}>
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] backdrop-blur px-3.5 py-1.5 t-mono text-text">
          <Sparkle className="text-signal-text" />
          {site.hero.chip}
        </p>
        <RevealLines as="h1" immediate className="t-hero mt-7 text-balance max-sm:text-[length:clamp(2.25rem,11.2vw,var(--fs-5))]! sm:max-w-[30ch]" lines={site.hero.lines} />
        <p className="t-body mt-6 max-w-[52ch] mx-auto"><Rich text={site.hero.sub} /></p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={bookingUrl()} event="book_call_click" size="lg">{cta.label}</Button>
          <Button href="#showreel" variant="outline" size="lg">Watch showreel</Button>
        </div>
      </motion.div>

      {/* The stage: black hole behind, showreel window in front, a soft violet glow where they meet. */}
      <div className="wrap relative mt-[min(52vw,300px)] md:mt-[min(30vw,380px)]" style={{ perspective: "1400px" }}>
        <motion.div
          aria-hidden="true"
          style={{ x: holeX, y: holeY, scale: holeScale }}
          className={`${STILL} pointer-events-none absolute left-1/2 top-0 -z-10 w-[190vw] md:w-[130vw] lg:w-[min(100vw,1600px)] -translate-x-1/2 -translate-y-1/2 origin-bottom [mask-image:radial-gradient(closest-side,#000_62%,transparent)]`}
        >
          {/* Scrolling swings the camera down toward edge-on (the Interstellar view). */}
          <BlackHole className="relative aspect-[16/10] w-full lg:aspect-auto lg:h-[min(73.75vw,1187.5px)]" tilt={-0.05} camera={() => ({ pitch: still ? 0.16 : 0.16 - 0.11 * Math.min(1, p.get() / 0.6) * k.get(), dist: 42 })} />
        </motion.div>

        <motion.div
          style={{ rotateX: winRX, rotateY: winRY, y: lift, transformOrigin: "50% 0%" }}
          className={`${STILL} relative rounded-[20px] border border-white/12 bg-ink/70 p-1.5 md:p-2 backdrop-blur-xl shadow-[0_-30px_120px_-20px_rgb(123_92_255/0.55)]`}
        >
          {/* Where the disk meets the window: a soft violet glow, never a hard white line across the hole. */}
          <span aria-hidden="true" className="pointer-events-none absolute -top-6 left-[10%] right-[10%] h-12 bg-[radial-gradient(closest-side,rgb(123_92_255/0.3),transparent)] blur-md" />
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
