"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import VideoCard from "../video/VideoCard";
import Lightbox from "../video/Lightbox";
import YouTubeEmbed from "../video/YouTubeEmbed";
import { isCategory, matches, previewRows, toRows, type FilterId, type FormatId } from "./filters";
import { groupByCategory } from "@/content/categories";
import { episodes, portfolio } from "@/content/portfolio";
import { EASE } from "@/lib/motion";

/**
 * One section per category (each piece sits in exactly one), category chips, a format switch and a
 * deep-linkable lightbox (/work?v=slug). The overview shows the first rows of each category; picking a
 * category shows all of it, PAGE pieces at a time. URL state (?filter on /work, ?style on service pages,
 * ?format, ?v) is read in the browser and kept in sync with history.replaceState.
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
  const top = useRef<HTMLDivElement>(null);
  const catKey = only ? "style" : "filter";
  const raw = params.get(catKey);
  // Old links used ?filter=meta-ads-ugc&style=ai-ugc: the style is the category now.
  const wanted = !only && !isCategory(raw) && isCategory(params.get("style")) ? params.get("style") : raw;
  const format = ((params.get("format") as FormatId) ?? "all") as FormatId;
  const v = params.get("v");

  // The set the chips count: a service page's pieces, or everything (narrowed by an old service/tag link).
  const known = only || !raw || isCategory(raw) || !portfolio.some((p) => matches(p, raw as FilterId, "all"));
  const scope: FilterId = only ?? (known ? "all" : (raw as FilterId));
  const base = useMemo(() => portfolio.filter((p) => matches(p, scope, format)), [scope, format]);
  const all = useMemo(() => groupByCategory(base), [base]);
  const cat = isCategory(wanted) && (!only || all.some((g) => g.id === wanted)) ? wanted : null;
  const groups = useMemo(() => (cat ? all.filter((g) => g.id === cat) : all), [all, cat]);
  const items = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const openIndex = v ? items.findIndex((p) => p.slug === v) : -1;

  const [limit, setLimit] = useState(PAGE);
  const key = `${scope}|${format}|${cat}`;
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) { setLastKey(key); setLimit(PAGE); }
  // A lone category is shown in full (paged); several are shown as previews.
  const full = groups.length === 1;

  const setParam = useCallback((k: string, val: string | null) => {
    const q = new URLSearchParams(window.location.search);
    if (val === null || val === "all") q.delete(k);
    else q.set(k, val);
    if (k === "filter") q.delete("style"); // left over from old links
    const s = q.toString();
    window.history.replaceState(null, "", s ? `${window.location.pathname}?${s}` : window.location.pathname);
    setParams(q);
  }, []);

  const pick = (id: string | null) => {
    setParam(catKey, id);
    // The list changes height, so bring its start back into view if it has scrolled past.
    if (top.current && top.current.getBoundingClientRect().top < 0) requestAnimationFrame(() => top.current?.scrollIntoView());
  };

  const showEpisodes = format !== "vertical" && episodes.length > 0;
  const Heading = only ? "h3" : "h2";
  const chips = (
    <div role="toolbar" aria-label="Category" className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {[{ id: null as string | null, label: "All", count: base.length }, ...all.map((g) => ({ id: g.id as string | null, label: g.label, count: g.items.length }))].map((c) => {
        const on = cat === c.id;
        return (
          <button
            key={c.id ?? "all"}
            type="button"
            aria-pressed={on}
            onClick={() => pick(c.id)}
            className={`t-mono shrink-0 rounded-full border px-4 py-2.5 transition-colors duration-500 ${
              on ? "border-signal bg-signal-fill text-white" : "border-muted bg-ink/70 text-text-2 hover:border-text hover:text-text"
            }`}
          >
            {c.label} <span className="tabular-nums">{c.count}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <div ref={top} aria-hidden="true" className="scroll-mt-24" />
      {!only && (
        <div className="sticky top-[var(--nav-offset,64px)] transition-[top] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] z-30 mt-12 -mx-[var(--margin)] px-[var(--margin)] py-3 flex flex-col md:flex-row md:items-center gap-3 bg-ink/95 border-b border-muted/50">
          {chips}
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
      {only && all.length > 1 && <div className="mt-8 flex">{chips}</div>}

        <div className="mt-16 flex flex-col gap-24 md:gap-32">
          {groups.map((g, gi) => {
            const rows = full ? toRows(g.items.slice(0, limit)) : previewRows(g.items);
            const shown = rows.reduce((n, r) => n + r.items.length, 0);
            const eps = g.id === "podcast-editing" && showEpisodes;
            return (
              <section key={g.id} aria-labelledby={`cat-${g.id}`}>
                <div className={only && all.length === 1 ? "sr-only" : "mb-8 flex items-baseline justify-between gap-6 border-b border-muted/50 pb-4 md:mb-10"}>
                  <Heading id={`cat-${g.id}`} className="t-h3">{g.label} <span className="text-text-3 tabular-nums">{g.items.length}</span></Heading>
                  {!full && shown < g.items.length && (
                    <button type="button" onClick={() => pick(g.id)} className="shrink-0 text-[length:var(--fs--1)] text-text-2 underline-offset-4 transition-colors duration-500 hover:text-text hover:underline">
                      See all {g.items.length}<span className="sr-only"> in {g.label}</span>
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-12 md:gap-16">
                  {eps && (
                    <div className="grid gap-[var(--gutter)] md:grid-cols-2">
                      {episodes.map((ep, i) => <YouTubeEmbed key={ep.youtubeId} ep={ep} priority={gi === 0 && i === 0} />)}
                    </div>
                  )}
                  {rows.map((row, r) => (
                    <motion.div
                      key={`${key}|${r}`}
                      initial={gi === 0 && r === 0 ? false : { opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "0px 0px -5% 0px" }}
                      transition={{ duration: 0.8, ease: EASE }}
                      className={`grid gap-x-[var(--gutter)] gap-y-12 ${row.kind === "vertical" ? "grid-cols-2 md:grid-cols-4" : "grid-cols-1 md:grid-cols-2"}`}
                    >
                      {row.items.map((it) => (
                        <VideoCard
                          key={it.slug}
                          item={it}
                          priority={gi === 0 && r === 0 && !eps}
                          onOpen={() => setParam("v", it.slug)}
                          sizes={row.kind === "vertical" ? "(max-width:768px) 50vw, 25vw" : "(max-width:768px) 100vw, 50vw"}
                        />
                      ))}
                    </motion.div>
                  ))}
                </div>
                {full && g.items.length > limit && (
                  <div className="mt-16 flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setLimit(limit + PAGE)}
                      className="rounded-full border border-muted bg-ink/80 px-6 py-3 text-[length:var(--fs-0)] text-text transition-colors duration-500 hover:border-signal"
                    >
                      Show {Math.min(PAGE, g.items.length - limit)} more
                    </button>
                    <p className="text-text-3 text-[length:var(--fs--1)] tabular-nums">{limit} of {g.items.length}</p>
                  </div>
                )}
              </section>
            );
          })}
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

      <Lightbox
        items={items}
        index={openIndex >= 0 ? openIndex : null}
        onIndex={(i) => setParam("v", items[i].slug)}
        onClose={() => setParam("v", null)}
      />
    </>
  );
}
