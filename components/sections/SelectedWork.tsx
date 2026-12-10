"use client";
import { useState } from "react";
import Link from "next/link";
import VideoCard from "../video/VideoCard";
import Lightbox from "../video/Lightbox";
import SectionHead from "./SectionHead";
import Reveal from "../type/Reveal";
import { portfolio, type PortfolioItem } from "@/content/portfolio";

/**
 * An orderly grid: every 16:9 film is the same size (two per row), every 9:16 reel is the same size (four per row
 * on desktop, two on phones). Rows go landscape pair, vertical row, landscape pair, so the page has a steady rhythm.
 * Featured items are poured into rows by format, so the layout holds whatever order the data file is in.
 */
type Row = { f: "L" | "V"; items: PortfolioItem[] };

function arrange(items: PortfolioItem[]): Row[] {
  const L = items.filter((i) => i.format === "landscape");
  const V = items.filter((i) => i.format !== "landscape");
  const rows: Row[] = [];
  const take = (f: "L" | "V", n: number) => {
    const src = f === "L" ? L : V;
    if (src.length >= n) rows.push({ f, items: src.splice(0, n) });
  };
  take("L", 2);
  take("V", 4);
  take("L", 2);
  take("V", 4);
  return rows;
}

export default function SelectedWork({ index }: { index: number }) {
  const rows = arrange(portfolio.filter((p) => p.featured));
  const items = rows.flatMap((r) => r.items);
  const [open, setOpen] = useState<number | null>(null);
  let n = 0;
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
      <div className="mt-14 md:mt-20 flex flex-col gap-y-12 md:gap-y-16">
        {rows.map((row, r) => (
          <ul key={r} className={`grid gap-x-[var(--gutter)] gap-y-10 ${row.f === "L" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-2 md:grid-cols-4"}`}>
            {row.items.map((it) => {
              const i = n++;
              return (
                <li key={it.slug} className="rounded-xl bg-ink/80 p-2 md:p-3">
                  <Reveal>
                    <VideoCard item={it} onOpen={() => setOpen(i)} sizes={row.f === "L" ? "(max-width:768px) 100vw, 50vw" : "(max-width:768px) 50vw, 25vw"} />
                  </Reveal>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
      <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </section>
  );
}
