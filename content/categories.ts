// ─────────────────────────────────────────────────────────────────────────────
// CATEGORIES. Every video lives in exactly one, and the Work page has one section per category, in this order.
// The category is worked out from the item's tags and services. To force one, set `category` on the item.
// ─────────────────────────────────────────────────────────────────────────────
import type { PortfolioItem } from "./portfolio.ts";

export type CategoryId =
  | "ai-ugc" | "meta-ads"
  | "saas-videos" | "podcast-editing" | "social-reels" | "events" | "brand-films";

/** `one` is the singular label shown on a card. */
export const CATEGORIES: { id: CategoryId; label: string; one: string; ad?: boolean }[] = [
  { id: "ai-ugc", label: "AI UGC", one: "AI UGC", ad: true },
  { id: "meta-ads", label: "Meta ads & AI video", one: "Meta ad", ad: true },
  { id: "saas-videos", label: "SaaS", one: "SaaS" },
  { id: "podcast-editing", label: "Podcasts", one: "Podcast" },
  { id: "social-reels", label: "Social media & reels", one: "Social reel" },
  { id: "events", label: "Events", one: "Event" },
  { id: "brand-films", label: "Brand films & intros", one: "Brand film" },
];

export const categoryOf = (p: PortfolioItem): CategoryId => {
  if (p.category) return p.category;
  // AI presenters and skits are AI UGC; every other ad (3D, direct response, demos, creators, VSLs) is a Meta ad.
  if (p.tags?.includes("ai-ugc")) return "ai-ugc";
  if (p.services.includes("meta-ads-ugc")) return "meta-ads";
  const s = p.services.find((x) => x === "saas-videos" || x === "podcast-editing" || x === "talking-head");
  if (s) return s === "talking-head" ? "social-reels" : (s as CategoryId);
  return "brand-films";
};

export const categoryLabel = (p: PortfolioItem) => CATEGORIES.find((c) => c.id === categoryOf(p))!.one;

/** Items split into their categories, in display order, empty ones dropped. */
export const groupByCategory = (items: PortfolioItem[]) =>
  CATEGORIES.map((c) => ({ ...c, items: items.filter((p) => categoryOf(p) === c.id) })).filter((g) => g.items.length > 0);
