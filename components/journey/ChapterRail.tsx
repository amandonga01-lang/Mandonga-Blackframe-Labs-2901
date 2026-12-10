"use client";
import { useEffect, useRef, useState } from "react";
import { motionOff } from "@/lib/motionPref";

const CHAPTERS = [
  { id: "reel", label: "Showreel" },
  { id: "work", label: "Work" },
  { id: "services", label: "Services" },
  { id: "process", label: "Process" },
  { id: "ai", label: "AI + human" },
  { id: "faq", label: "Questions" },
  { id: "cta", label: "Send a clip" },
];

type Lenis = { scrollTo: (t: number, o?: { duration?: number; immediate?: boolean }) => void };

/**
 * A thin rail on the right edge (desktop) that shows where you are in the journey and jumps to any section.
 * Long jumps cut through black instead of flying the whole way: the screen goes dark, the page jumps, it comes back.
 */
export default function ChapterRail() {
  const [active, setActive] = useState<string | null>(null);
  const cut = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = CHAPTERS.map((c) => document.querySelector<HTMLElement>(`[data-chapter="${c.id}"]`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.chapter!);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const hero = document.querySelector('[data-chapter="hero"]');
    const io2 = new IntersectionObserver(([e]) => { if (e.isIntersecting) setActive(null); }, { rootMargin: "0px 0px -60% 0px" });
    if (hero) io2.observe(hero);
    return () => { io.disconnect(); io2.disconnect(); };
  }, []);

  const go = (id: string) => {
    const el = document.querySelector<HTMLElement>(`[data-chapter="${id}"]`);
    if (!el) return;
    const target = el.getBoundingClientRect().top + scrollY - 72;
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    const still = motionOff() || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const jump = (smooth: boolean) => {
      if (lenis) lenis.scrollTo(target, smooth ? { duration: 1.4 } : { immediate: true });
      else scrollTo({ top: target, behavior: smooth ? "smooth" : "auto" });
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    };
    if (still) return jump(false);
    if (Math.abs(target - scrollY) < innerHeight * 2.5) return jump(true);
    const c = cut.current;
    if (!c) return jump(false);
    c.style.opacity = "1";
    setTimeout(() => {
      jump(false);
      setTimeout(() => { c.style.opacity = "0"; }, 120);
    }, 280);
  };

  return (
    <>
      <nav
        aria-label="Page sections"
        className={`fixed right-4 xl:right-6 top-1/2 z-30 hidden -translate-y-1/2 lg:block transition-opacity duration-700 ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <ol className="flex flex-col items-end gap-2.5">
          {CHAPTERS.map((c) => {
            const on = c.id === active;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => go(c.id)}
                  aria-current={on ? "true" : undefined}
                  className="group flex items-center gap-3 py-0.5 text-[length:var(--fs--1)]"
                >
                  <span className={`rounded-full bg-ink/70 px-2 py-0.5 transition-all duration-500 ${on ? "text-text opacity-100" : "text-text-2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>
                    {c.label}
                  </span>
                  <span className={`block h-px transition-all duration-500 ${on ? "w-8 bg-signal-text" : "w-4 bg-white/35 group-hover:w-6 group-hover:bg-white/70"}`} />
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <div ref={cut} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] bg-ink opacity-0 transition-opacity duration-[260ms]" />
    </>
  );
}
