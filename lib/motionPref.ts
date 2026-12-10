"use client";
import { useSyncExternalStore } from "react";

/**
 * The site's own "Reduce motion" switch (footer), on top of the OS setting. Stored in localStorage and mirrored as
 * the `motion-off` class on <html>, which an inline script in the layout sets before first paint, so CSS can drop the
 * journey's flight spacers without a flash. Hydration-safe: the server snapshot is "motion on".
 */
const KEY = "bf-motion";
const listeners = new Set<() => void>();

export function motionOff(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("motion-off");
}

export function setMotionOff(off: boolean) {
  document.documentElement.classList.toggle("motion-off", off);
  try {
    if (off) localStorage.setItem(KEY, "off");
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

export function subscribeMotion(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export const useMotionOff = () => useSyncExternalStore(subscribeMotion, motionOff, () => false);
