"use client";
import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "@/lib/motion";

/** Questions as dashed cards (Soft Galaxy): the open one turns solid. One open at a time. */
export default function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  if (!items.length) return null;
  return (
    <ul className="flex flex-col gap-3">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <li key={it.q} className={`card-dash ${isOpen ? "is-on" : ""}`} style={{ ["--cut" as string]: "14px" }}>
            <h3>
              <button
                type="button"
                id={`${id}-b${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 px-5 py-5 md:px-7 md:py-6 text-left text-[length:clamp(var(--fs-0),1.3vw,var(--fs-1))] font-medium tracking-[-0.01em]"
              >
                <span className="flex items-baseline gap-4">
                  <span aria-hidden="true" className="font-display text-[length:var(--fs-1)] leading-none text-text-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {it.q}
                </span>
                <span
                  aria-hidden="true"
                  className={`grid size-8 shrink-0 place-items-center rounded-full border text-[length:var(--fs-1)] leading-none transition-[transform,border-color,background-color,color] duration-700 ease-studio ${
                    isOpen ? "rotate-45 border-signal bg-signal-fill text-white" : "border-white/20 text-text-2"
                  }`}
                >
                  +
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${id}-${i}`}
                  role="region"
                  aria-labelledby={`${id}-b${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.7, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="t-body px-5 pb-6 md:px-7 md:pb-7 md:pl-[3.75rem] pr-12">{it.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
