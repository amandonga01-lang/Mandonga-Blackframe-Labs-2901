"use client";
import { useEffect } from "react";

/**
 * One listener for the whole site: any element with `data-tilt` leans toward the pointer (max ~8°) and gets a
 * violet glare that follows it. Dashed cards (.card-dash) tilt too. Mouse only (pointer: fine) and only when motion is allowed. `data-tilt="4"`
 * sets a smaller maximum angle for big elements.
 */
export default function TiltField() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let current: HTMLElement | null = null;
    let raf = 0;
    let last: PointerEvent | null = null;

    const reset = (el: HTMLElement) => {
      el.classList.remove("is-tilting");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--glare", "0");
    };
    const apply = () => {
      raf = 0;
      if (!current || !last) return;
      const r = current.getBoundingClientRect();
      const x = (last.clientX - r.left) / r.width;
      const y = (last.clientY - r.top) / r.height;
      // Wide elements tilt less, so a full-width row never swings dramatically.
      const max = Number(current.dataset.tilt) || Math.min(8, (8 * 420) / r.width);
      current.style.setProperty("--ry", `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
      current.style.setProperty("--rx", `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
      current.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      current.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
      current.style.setProperty("--glare", "1");
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-tilt], .card-dash") as HTMLElement | null;
      if (el !== current) {
        if (current) reset(current);
        current = el;
        if (el) {
          el.classList.add("is-tilting");
          if (!el.querySelector(":scope > .tilt-glare")) {
            const g = document.createElement("span");
            g.className = "tilt-glare";
            g.setAttribute("aria-hidden", "true");
            el.appendChild(g);
          }
        }
      }
      last = e;
      if (current && !raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => { if (current) reset(current); current = null; };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
