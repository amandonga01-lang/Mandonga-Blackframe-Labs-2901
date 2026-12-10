"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, LayoutGroup } from "framer-motion";
import VideoCard from "../video/VideoCard";
import Lightbox from "../video/Lightbox";
import YouTubeEmbed from "../video/YouTubeEmbed";
import { AD_FILTERS, FILTERS, matches, toRows, type FilterId, type FormatId } from "./filters";
import type { AdStyle } from "@/content/portfolio";
import { episodes, portfolio } from "@/content/portfolio";
import { EASE } from "@/lib/motion";

/**
 * Filters (pill chips) + format toggle + aspect-aware grid + deep-linkable lightbox (/work?v=slug).
 * The full grid is server-rendered (search engines and slow connections see every piece); URL state
 * (?filter, ?style, ?format, ?v) is read in the browser and kept in sync with history.replaceState.
 * Long lists render PAGE pieces at a time with a "Show more" button.
 */
const PAGE = 24;

export default function WorkBrowser({ only }: { only?: FilterId }) {
  const [params, setParams] = useState(() => new URLSearchParams());
  useEffect(() => {
    const read = () => setParams(new URLSearchParams(window.location.search));
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  const filter = (only ?? (params.get("filter") as FilterId) ?? "all") as FilterId;
  const format = ((params.get("format") as FormatId) ?? "all") as FormatId;
  const v = params.get("v");

  // `only` (e.g. "more" on /services/more) is trusted as-is; URL filters must be one of the chips.
  const active: FilterId = only ?? (FILTERS.some((f) => f.id === filter) ? filter : "all");
  const base = useMemo(() => portfolio.filter((p) => matches(p, active, format)), [active, format]);
  // Ad-style chips appear when the current set holds ads (Meta Ads filter, or the ads/AI service pages).
  const styles = useMemo(() => AD_FILTERS.map((a) => ({ ...a, count: base.filter((p) => p.tags?.includes(a.id)).length })).filter((a) => a.count > 0), [base]);
  const showStyles = styles.length > 1 && (only ? true : active === "meta-ads-ugc" || active === "ai-video-editing");
  const styleParam = params.get("style") as AdStyle | null;
  const style = showStyles && styles.some((a) => a.id === styleParam) ? styleParam : null;
  const items = useMemo(() => (style ? base.filter((p) => p.tags?.includes(style)) : base), [base, style]);
  const openIndex = v ? items.findIndex((p) => p.slug === v) : -1;

  const [limit, setLimit] = useState(PAGE);
  const key = `${active}|${format}|${style}`;
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) { setLastKey(key); setLimit(PAGE); }
  const shown = Math.max(limit, openIndex + 1);
  const rows = useMemo(() => toRows(items.slice(0, shown)), [items, shown]);

  const setParam = useCallback((k: string, val: string | null) => {
    const q = new URLSearchParams(window.location.search);
    if (val === null || val === "all") q.delete(k);
    else q.set(k, val);
    if (k === "filter") q.delete("style");
    const s = q.toString();
    window.history.replaceState(null, "", s ? `${window.location.pathname}?${s}` : window.location.pathname);
    setParams(q);
  }, []);

  const showEpisodes = (only ? only === "podcast-editing" : filter === "all" || filter === "podcast-editing" || filter === "long-form") && format !== "vertical" && episodes.length > 0;

  return (
    <>
      {!only && (
        <div className="sticky top-[var(--nav-offset,64px)] transition-[top] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] z-30 mt-12 -mx-[var(--margin)] px-[var(--margin)] py-3 flex flex-col md:flex-row md:items-center gap-3 bg-ink/95 border-b border-muted/50">
          <div role="toolbar" aria-label="Filter by service" className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              const count = portfolio.filter((p) => matches(p, f.id, format)).length;
              if (!count && f.id !== "all") return null;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setParam("filter", f.id)}
                  className={`t-mono shrink-0 rounded-full border px-4 py-2.5 bg-ink/60 transition-colors duration-500 ${
                    active ? "border-signal bg-signal-fill text-white" : "border-muted bg-ink/70 text-text-2 hover:border-text hover:text-text"
                  }`}
                >
                  {f.label} <span>{count}</span>
                </button>
              );
            })}
          </div>
          <div role="radiogroup" aria-label="Format" className="flex w-fit shrink-0 rounded-full border border-muted bg-ink/80 p-1">
            {(["all", "landscape", "vertical"] as FormatId[]).map((f) => (
              <button
                key={f}
                type="button"
                role="radio"
                aria-checked={format === f}
                onClick={() => setParam("format", f)}
                className={`t-mono rounded-full px-3.5 py-2 transition-colors duration-500 ${format === f ? "bg-text text-ink" : "text-text-2 hover:text-text"}`}
              >
                {f === "all" ? "All" : f === "landscape" ? "16:9" : "9:16"}
              </button>
            ))}
          </div>
        </div>
      )}

      {showStyles && (
        <div role="toolbar" aria-label="Ad format" className="mt-8 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {[{ id: null as AdStyle | null, label: only ? "All" : "All ads", count: base.length }, ...styles].map((a) => {
            const on = style === a.id;
            return (
              <button
                key={a.id ?? "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setParam("style", a.id)}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-[length:var(--fs--1)] transition-colors duration-500 ${
                  on ? "border-signal bg-signal-fill text-white" : "border-muted/70 bg-ink/60 text-text-2 hover:border-text hover:text-text"
                }`}
              >
                {a.label} <span className="tabular-nums text-text-3">{a.count}</span>
              </button>
            );
          })}
        </div>
      )}

      {showEpisodes && (
        <section aria-label="Full episodes" className="mt-16">
          <h2 className="t-mono flex items-center gap-2.5 text-text-2"><span aria-hidden="true" className="rec" />Full episodes <span className="text-text-3 tabular-nums">{episodes.length}</span></h2>
          <div className="mt-6 grid gap-[var(--gutter)] md:grid-cols-2">
            {episodes.map((ep, i) => <YouTubeEmbed key={ep.youtubeId} ep={ep} priority={i === 0} />)}
          </div>
        </section>
      )}

      <LayoutGroup>
        <div className="mt-16 flex flex-col gap-16 md:gap-24">
          <AnimatePresence mode="popLayout" initial={false}>
            {rows.map((row, r) => (
              <motion.div
                key={row.items.map((i) => i.slug).join("|")}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: Math.min(r, 4) * 0.05 }}
                className={`grid gap-x-[var(--gutter)] gap-y-12 ${row.kind === "vertical" ? "grid-cols-2 md:grid-cols-4" : "grid-cols-1 md:grid-cols-2"}`}
              >
                {row.items.map((it) => (
                  <VideoCard
                    key={it.slug}
                    item={it}
                    priority={r === 0 && !showEpisodes}
                    onOpen={() => setParam("v", it.slug)}
                    sizes={row.kind === "vertical" ? "(max-width:768px) 50vw, 25vw" : "(max-width:768px) 100vw, 50vw"}
                  />
                ))}
              </motion.div>
            ))}
          </AnimatePresence>
          {items.length > shown && (
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setLimit(shown + PAGE)}
                className="rounded-full border border-muted bg-ink/80 px-6 py-3 text-[length:var(--fs-0)] text-text transition-colors duration-500 hover:border-signal"
              >
                Show {Math.min(PAGE, items.length - shown)} more
              </button>
              <p className="text-text-3 text-[length:var(--fs--1)] tabular-nums">{shown} of {items.length}</p>
            </div>
          )}
          {items.length === 0 && (
            <div className="card-dash flex flex-col items-start gap-6 p-6 md:p-10">
              <p className="t-h3">Nothing here <strong>yet.</strong></p>
              <p className="t-body -mt-3">Nothing in this combination yet. Try another filter.</p>
              {!only && (
                <button
                  type="button"
                  onClick={() => { setParam("filter", null); setParam("format", null); }}
                  className="t-mono rounded-full border border-white/25 px-4 py-2.5 text-text-2 transition-colors duration-500 hover:border-text hover:text-text"
                >
                  Show all work
                </button>
              )}
            </div>
          )}
        </div>
      </LayoutGroup>

      <Lightbox
        items={items}
        index={openIndex >= 0 ? openIndex : null}
        onIndex={(i) => setParam("v", items[i].slug)}
        onClose={() => setParam("v", null)}
      />
    </>
  );
}
