import { groupByCategory, CATEGORIES, type CategoryId } from "@/content/categories";
import type { PortfolioItem, ServiceSlug, Tag } from "@/content/portfolio";

/** Category ids are the chips. Service and tag ids still work in old links (/work?filter=meta-ads-ugc). */
export type FilterId = "all" | CategoryId | ServiceSlug | Tag;
export const isCategory = (f: string | null): f is CategoryId => CATEGORIES.some((c) => c.id === f);

export type FormatId = "all" | "landscape" | "vertical";

export const matches = (p: PortfolioItem, f: FilterId, fmt: FormatId) => {
  const okF = f === "all" || p.services.includes(f as ServiceSlug) || (p.tags ?? []).includes(f as Tag);
  const okFmt = fmt === "all" || (fmt === "vertical" ? p.format !== "landscape" : p.format === "landscape");
  return okF && okFmt;
};

/** Aspect-aware rows: verticals in rows of `v`, landscapes in rows of `l`, in order of first appearance. */
export function toRows(items: PortfolioItem[], v = 4, l = 2) {
  const rows: { kind: "vertical" | "landscape"; items: PortfolioItem[] }[] = [];
  const V = items.filter((i) => i.format !== "landscape");
  const L = items.filter((i) => i.format === "landscape");
  // Interleave: one landscape row after every two vertical rows keeps the rhythm varied.
  while (V.length || L.length) {
    for (let k = 0; k < 2 && V.length; k++) rows.push({ kind: "vertical", items: V.splice(0, v) });
    if (L.length) rows.push({ kind: "landscape", items: L.splice(0, l) });
  }
  return rows;
}

/** The opening rows of a category section: up to one of landscapes and two of verticals. */
export const previewRows = (items: PortfolioItem[]) => {
  const rows = toRows(items);
  const kind = (k: "landscape" | "vertical", n: number) => rows.filter((r) => r.kind === k).slice(0, n);
  return [...kind("landscape", 1), ...kind("vertical", 2)];
};

/** Everything visible when /work first loads. */
export const firstView = (items: PortfolioItem[]) =>
  groupByCategory(items).flatMap((g) => previewRows(g.items).flatMap((r) => r.items));
