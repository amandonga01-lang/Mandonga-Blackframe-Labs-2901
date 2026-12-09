"use client";
import { useSyncExternalStore } from "react";

/**
 * Hydration-safe media query. The server snapshot (`server`) is used for the first client render,
 * then React re-renders with the real value, so markup never mismatches.
 */
export function useMedia(q: string, server = false) {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(q);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(q).matches,
    () => server,
  );
}

export const useReducedMotionSafe = () => useMedia("(prefers-reduced-motion: reduce)");
export const useFinePointer = () => useMedia("(pointer: fine)");
export const useWide = () => useMedia("(min-width: 768px)");
