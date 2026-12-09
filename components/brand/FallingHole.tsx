"use client";
import { useRef } from "react";
import { useReducedMotion, useScroll } from "framer-motion";
import BlackHole from "./BlackHole";

/**
 * Background for the last section: as the section scrolls up into view the camera falls toward the black hole
 * (distance 42 to 6, rising above the disk so the camera never enters the gas), until the shadow fills the
 * screen and the page ends in black.
 * Phones fall half as far; reduced motion shows the start frame.
 */
export default function FallingHole() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const camera = () => {
    const t = still ? 0 : Math.min(1, Math.max(0, p.get()));
    const e = t * t * (3 - 2 * t); // ease in and out
    const far = typeof window !== "undefined" && window.innerWidth < 768 ? 16 : 6;
    return { pitch: 0.16 + 0.29 * e, dist: 42 - (42 - far) * e };
  };
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <BlackHole
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(100%,170svh)] aspect-[16/10]"
        tilt={-0.13}
        camera={camera}
      />
      {/* Blend into the section above, and keep the copy readable on the left. */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_0%_60%,rgb(13_13_13/0.85),transparent_70%)]" />
    </div>
  );
}
