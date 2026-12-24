// ─────────────────────────────────────────────────────────────────────────────
// CATEGORIES. Every video lives in exactly one, and the Work page has one section per category, in this order.
// The category is worked out from the item's tags and services. To force one, set `category` on the item.
// ─────────────────────────────────────────────────────────────────────────────
import type { PortfolioItem } from "./portfolio.ts";

export type CategoryId =
  | "ai-ugc" | "animated-3d" | "direct-response" | "testimonial" | "ugc" | "app-demo" | "vsl"
  | "saas-videos" | "podcast-editing" | "talking-head" | "events" | "brand-films";

/** `one` is the singular label shown on a card. */
export const CATEGORIES: { id: CategoryId; label: string; one: string; ad?: boolean }[] = [
  { id: "ai-ugc", label: "AI UGC", one: "AI UGC", ad: true },
  { id: "animated-3d", label: "3D animated", one: "3D animated", ad: true },
  { id: "direct-response", label: "Direct response", one: "Direct response", ad: true },
  { id: "testimonial", label: "Testimonial & advertorial", one: "Testimonial", ad: true },
  { id: "ugc", label: "Creator UGC", one: "Creator UGC", ad: true },
  { id: "app-demo", label: "App demos", one: "App demo", ad: true },
  { id: "vsl", label: "VSLs", one: "VSL", ad: true },
  { id: "saas-videos", label: "SaaS", one: "SaaS" },
  { id: "podcast-editing", label: "Podcasts", one: "Podcast" },
  { id: "talking-head", label: "Talking head", one: "Talking head" },
  { id: "events", label: "Events", one: "Event" },
  { id: "brand-films", label: "Brand films & intros", one: "Brand film" },
];

/** An ad with several styles goes to its most specific one. */
const AD_PRIORITY = ["vsl", "animated-3d", "ugc", "testimonial", "app-demo", "direct-response", "ai-ugc"] as const;

export const categoryOf = (p: PortfolioItem): CategoryId => {
  if (p.category) return p.category;
  const ad = AD_PRIORITY.find((t) => p.tags?.includes(t));
  if (ad) return ad;
  const s = p.services.find((x) => x === "saas-videos" || x === "podcast-editing" || x === "talking-head");
  if (s) return s as CategoryId;
  return p.services.includes("meta-ads-ugc") ? "direct-response" : "brand-films";
};

export const categoryLabel = (p: PortfolioItem) => CATEGORIES.find((c) => c.id === categoryOf(p))!.one;

/** Items split into their categories, in display order, empty ones dropped. */
export const groupByCategory = (items: PortfolioItem[]) =>
  CATEGORIES.map((c) => ({ ...c, items: items.filter((p) => categoryOf(p) === c.id) })).filter((g) => g.items.length > 0);
