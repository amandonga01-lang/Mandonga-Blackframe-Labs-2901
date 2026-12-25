"use client";
import { useEffect } from "react";

/**
 * Until Dec 2026 the /work page was sent with a one-year browser cache, so returning visitors could be
 * stuck on an old copy. This replaces that stored copy once per browser. Safe to delete after Dec 2027.
 */
const KEY = "work-cache-fixed";

export default function RefreshWorkCache() {
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY)) return;
      fetch("/work", { cache: "reload" }).then((r) => { if (r.ok) localStorage.setItem(KEY, "1"); }).catch(() => {});
    } catch { /* storage blocked: nothing to do */ }
  }, []);
  return null;
}
