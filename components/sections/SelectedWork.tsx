"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import Link from "next/link";
import VideoCard from "../video/VideoCard";
import Lightbox from "../video/Lightbox";
import SectionHead from "./SectionHead";
import Reveal from "../type/Reveal";
import { portfolio, type PortfolioItem } from "@/content/portfolio";

// Editorial asymmetric placement on the 12-col grid (desktop). Slots are designed per format, and featured
// items are poured into them by format, so the layout holds whatever order the data file is in.
const PATTERN: { f: "L" | "V"; cls: string }[] = [
  { f: "L", cls: "md:col-span-9" },
  { f: "V", cls: "md:col-span-3 md:self-end" },
  { f: "V", cls: "md:col-span-3" },
  { f: "L", cls: "md:col-span-6 md:self-center" },
  { f: "V", cls: "md:col-span-3" },
  { f: "V", cls: "md:col-span-3" },
  { f: "V", cls: "md:col-span-3" },
  { f: "L", cls: "md:col-span-6 md:self-center" },
];

function arrange(items: PortfolioItem[]) {
  const L = items.filter((i) => i.format === "landscape");
  const V = items.filter((i) => i.format !== "landscape");
  const out: { item: PortfolioItem; cls: string }[] = [];
  for (const slot of PATTERN) {
    const item = (slot.f === "L" ? L : V).shift();
    if (item) out.push({ item, cls: slot.cls });
  }
  [...L, ...V].forEach((item) => out.push({ item, cls: "md:col-span-4" }));
  return out;
}

export default function SelectedWork({ index }: { index: number }) {
  const placed = arrange(portfolio.filter((p) => p.featured).slice(0, 8));
  const items = placed.map((p) => p.item);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="wrap section">
      <div className="grid-12 items-end gap-y-8">
        <SectionHead index={index} label="Selected work" lines={["Selected work."]} className="col-span-12 md:col-span-8" />
        <Reveal className="col-span-12 md:col-span-4 md:justify-self-end">
          <Link href="/work" className="t-mono text-text-2 hover:text-text inline-flex items-center gap-2">
            All work <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </div>
      <Wall>
        {(p, on) =>
          placed.map(({ item: it, cls }, i) => (
            <WallItem key={it.slug} p={p} on={on} depth={DEPTH[i % DEPTH.length]} className={`${it.format === "landscape" ? "col-span-2" : "col-span-1"} ${cls}`}>
              <Reveal delay={(i % 3) * 0.08}>
                <VideoCard item={it} onOpen={() => setOpen(i)} sizes={it.format === "landscape" ? "(max-width:768px) 100vw, 60vw" : "(max-width:768px) 50vw, 25vw"} />
              </Reveal>
            </WallItem>
          ))
        }
      </Wall>
      <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </section>
  );
}

// Per-slot depth on the wall: positive comes toward you and drifts faster.
const DEPTH = [0.2, 1, -0.6, 0.6, -0.2, 1.2, -0.8, 0.4];

/**
 * 3D work wall (desktop with motion only): the grid tips from leaning back, to flat, to leaning forward as it
 * scrolls past, and each card sits at its own depth and drifts at its own speed. Phones keep the flat grid.
 */
function Wall({ children }: { children: (p: MotionValue<number>, on: boolean) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const set = () => setWide(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  const on = wide && !still;
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotateX = useTransform(p, [0, 0.45, 1], [24, 0, -14]);
  return (
    <div ref={ref} className="mt-14 md:mt-20 overflow-x-clip" style={on ? { perspective: "1600px" } : undefined}>
      <motion.div
        style={on ? { rotateX, transformStyle: "preserve-3d" } : undefined}
        className="grid grid-cols-2 md:grid-cols-12 gap-x-[var(--gutter)] gap-y-12 md:gap-y-16"
      >
        {children(p, on)}
      </motion.div>
    </div>
  );
}

function WallItem({ p, on, depth, className, children }: { p: MotionValue<number>; on: boolean; depth: number; className: string; children: ReactNode }) {
  const y = useTransform(p, [0, 1], [depth * 90, depth * -90]);
  return (
    <motion.div style={on ? { y, z: depth * 70, transformStyle: "preserve-3d" } : undefined} className={className}>
      {children}
    </motion.div>
  );
}
