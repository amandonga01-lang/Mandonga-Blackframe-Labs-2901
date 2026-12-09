"use client";
import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import BlackHole from "./BlackHole";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The last section of the home page. It pins for about one and a half screens of scroll while the camera falls
 * toward the black hole (distance 42 to 6, rising above the disk so it never enters the gas) until the shadow
 * fills the screen. The copy is always fully opaque; it only rises a little as the fall begins.
 * Phones fall less far; reduced motion shows a still frame without pinning.
 *
 * No JS branches in markup (the server cannot know the motion preference): reduced motion is expressed with
 * `motion-safe:` / `motion-reduce:` variants, and the per-frame camera reads the real preference itself.
 * Every scroll-linked value uses the function form of useTransform, which framer never hands to a native
 * ViewTimeline animation (the range form on opacity can be "accelerated" and then ignores JS).
 */
export default function FallSection({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const copyY = useTransform(p, (v) => 24 * (1 - Math.min(1, v / 0.35)));
  // Fade the hole out over the last 8% so no ghost of the disk is left on the end frame.
  const holeOpacity = useTransform(p, (v) => (v < 0.92 ? 1 : Math.max(0, 1 - (v - 0.92) / 0.08)));
  const camera = () => {
    const t = reduced() ? 0 : Math.min(1, Math.max(0, p.get() / 0.9));
    const e = t * t * (3 - 2 * t); // ease in and out
    const near = window.innerWidth < 768 ? 16 : 6;
    return { pitch: 0.16 + 0.29 * e, dist: 42 - (42 - near) * e };
  };
  return (
    <section ref={ref} className="relative isolate motion-safe:h-[250svh]">
      <div className="relative motion-safe:sticky motion-safe:top-0 h-[100svh] overflow-hidden flex items-end">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <motion.div style={{ opacity: holeOpacity }} className="absolute inset-0 motion-reduce:opacity-100!">
            {/* Centre sits right of the copy on desktop, so the headline never lands on the bright disk. */}
            <BlackHole className="absolute left-1/2 md:left-[66%] top-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(100%,170svh)] aspect-[16/10]" tilt={-0.13} camera={camera} />
          </motion.div>
          {/* Blend into the section above. */}
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
          {/* Keep the copy readable: left-to-right on desktop, bottom-up on phones. */}
          <div className="absolute inset-0 hidden md:block bg-[linear-gradient(90deg,rgb(13_13_13/0.94)_0%,rgb(13_13_13/0.88)_44%,rgb(13_13_13/0.62)_58%,transparent_76%)]" />
          <div className="absolute inset-0 md:hidden bg-[linear-gradient(0deg,rgb(13_13_13/0.94)_0%,rgb(13_13_13/0.88)_60%,rgb(13_13_13/0.8)_76%,transparent_94%)]" />
        </div>
        <motion.div style={{ y: copyY }} className="w-full motion-reduce:transform-none!">
          {children}
        </motion.div>
      </div>
    </section>
  );
}
