"use client";
import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import BlackHole from "./BlackHole";

/**
 * The last section of the home page. It pins for about one and a half screens of scroll while the camera falls
 * toward the black hole (distance 42 to 6, rising above the disk so it never enters the gas) until the shadow
 * fills the screen; the copy sharpens in front of it as the page ends in black.
 * Phones fall half as far; reduced motion shows a still frame without pinning.
 */
export default function FallSection({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const copyOpacity = useTransform(p, [0, 0.35, 0.8], [0.35, 0.6, 1]);
  const copyY = useTransform(p, [0, 0.8], [60, 0]);
  const camera = () => {
    const t = still ? 0 : Math.min(1, Math.max(0, p.get() / 0.9));
    const e = t * t * (3 - 2 * t); // ease in and out
    const near = window.innerWidth < 768 ? 16 : 6;
    return { pitch: 0.16 + 0.29 * e, dist: 42 - (42 - near) * e };
  };
  return (
    <section ref={ref} className={`relative isolate ${still ? "" : "h-[250svh]"}`}>
      <div className={`${still ? "relative" : "sticky top-0"} h-[100svh] overflow-hidden flex items-end`}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <BlackHole className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(100%,170svh)] aspect-[16/10]" tilt={-0.13} camera={camera} />
          {/* Blend into the section above, and keep the copy readable on the left. */}
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_0%_85%,rgb(13_13_13/0.9),transparent_70%)]" />
        </div>
        <motion.div style={still ? undefined : { opacity: copyOpacity, y: copyY }} className="w-full">
          {children}
        </motion.div>
      </div>
    </section>
  );
}
