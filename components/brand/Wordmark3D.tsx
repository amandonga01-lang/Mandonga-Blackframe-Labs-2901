"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// three.js + R3F live only in this lazily loaded chunk, so they never reach the main bundle.
const Wordmark3DScene = dynamic(() => import("./Wordmark3DScene"), { ssr: false });

type Mode = "pending" | "css" | "gl";

/**
 * The footer's big brand moment: an extruded BLACKFRAME in League Gothic, dark glossy metal with violet rim light.
 * Desktop with a fine pointer and WebGL gets the three.js mesh; phones, coarse pointers and no-WebGL get a CSS
 * extrusion of the same word. The box has a fixed aspect either way, so nothing shifts when the canvas arrives.
 * Decorative: the brand name is already in the footer's logo link.
 */
export default function Wordmark3D({ className = "" }: { className?: string }) {
  const [mode, setMode] = useState<Mode>("pending");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    // Phones, low-memory machines and data-saver get the CSS extrusion: no second WebGL context to pay for.
    const small = window.matchMedia("(pointer: coarse), (max-width: 767px)").matches || (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4 || !!nav.connection?.saveData;
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {}
    setMode(small || !webgl ? "css" : "gl");
  }, []);

  return (
    <div aria-hidden="true" className={`relative w-full aspect-[4/1] select-none [container-type:inline-size] ${className}`}>
      {mode === "css" && <CssWordmark />}
      {mode === "gl" && (
        <div className="absolute inset-0 transition-opacity duration-[1200ms] ease-studio" style={{ opacity: ready ? 1 : 0 }}>
          <Wordmark3DScene onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}

// Stacked text-shadow extrusion: violet where the edge catches the light, falling off to ink.
const EXTRUDE = [
  "#a896ff", "#8f74ff", "#7b5cff", "#6a4bff", "#553ad6", "#4229ab", "#311d80", "#221459", "#170e38", "#0d0d0d",
]
  .map((c, i) => `0 ${((i + 1) * 0.009).toFixed(3)}em 0 ${c}`)
  .concat("0 0.1em 0.14em rgb(123 92 255 / 0.4)")
  .join(", ");

function CssWordmark() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pb-[5cqw]">
      <span
        className="font-display uppercase leading-none whitespace-nowrap text-[24cqw] text-[#1a1a1d]"
        style={{ textShadow: EXTRUDE, letterSpacing: "0.01em" }}
      >
        Blackframe
      </span>
    </div>
  );
}
