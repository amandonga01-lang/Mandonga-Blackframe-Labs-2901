// ─────────────────────────────────────────────────────────────────────────────
// PORTFOLIO. Every video on the site comes from this file.
// How to add a video: see HOW-TO-ADD-VIDEOS.md in the project root.
// ─────────────────────────────────────────────────────────────────────────────
import { ads } from "./ads.ts";
import type { CategoryId } from "./categories.ts";

export type ServiceSlug =
  | "video-editing"
  | "ai-video-editing"
  | "meta-ads-ugc"
  | "saas-videos"
  | "podcast-editing"
  | "talking-head"
  | "more";

/** Extra filters on the Work page that aren't services. */
export type Tag = "long-form" | "short-form" | "motion-graphics" | AdStyle;

/** Ad formats: sub-filters under "Meta Ads & UGC" on the Work page. */
export type AdStyle = "ugc" | "ai-ugc" | "animated-3d" | "direct-response" | "vsl" | "app-demo";

export type PortfolioItem = {
  slug: string; // unique, used in the URL: /work?v=slug
  title: string;
  client: string; // "" if the client can't be named publicly
  services: ServiceSlug[]; // which service pages show it
  tags?: Tag[];
  category?: CategoryId; // Work page section; only needed to override the automatic one (see categories.ts)
  format: "landscape" | "vertical" | "square";
  poster: string; // image path, e.g. /work/my-video.jpg
  previewSrc: string; // short muted loop (mp4). Can be the same file as fullSrc.
  fullSrc: string; // full video: .mp4, or a .m3u8 link from Mux / Cloudflare Stream / Bunny
  duration?: string; // "mm:ss"
  description?: string;
  results?: { label: string; value: string }[]; // only real, verified numbers, e.g. { label: "Views", value: "2.1M" }
  featured?: boolean; // shows in "Selected work" on the home page
  caseStudySlug?: string;
  beforeSrc?: string; // raw footage for the before/after slider
  published?: string; // real publish date "YYYY-MM-DD"; items with a date get VideoObject structured data
};

const core: PortfolioItem[] = [
  { slug: "saas-missed-calls-explainer", title: "Missed-calls SaaS explainer", client: "SaaS startup", services: ["saas-videos", "video-editing"], tags: ["long-form", "motion-graphics"], format: "landscape", poster: "/work/saas-missed-calls-explainer.jpg", previewSrc: "/work/previews/saas-missed-calls-explainer.mp4", fullSrc: "/work/saas-missed-calls-explainer.mp4", duration: "01:04", featured: true, description: "A SaaS explainer that lands the problem in half a second, then cuts animated UI and stat graphics against the founder on camera.", published: "2026-12-09" },
  { slug: "fintech-money2020-event-film", category: "events", title: "Fintech event film at Money20/20", client: "Fintech brand", services: ["video-editing", "saas-videos"], tags: ["long-form"], format: "landscape", poster: "/work/fintech-money2020-event-film.jpg", previewSrc: "/work/previews/fintech-money2020-event-film.mp4", fullSrc: "/work/fintech-money2020-event-film.mp4", duration: "01:12", featured: true, description: "A 4K trade-show film with a drone logo reveal, subtitled vox-pops and a cinematic grade, turned around for a fintech brand.", published: "2026-12-09" },
  { slug: "saas-ai-team-founder-story", category: "social-reels", title: "AI-team founder story", client: "SaaS company", services: ["talking-head", "video-editing"], tags: ["short-form", "motion-graphics"], format: "vertical", poster: "/work/saas-ai-team-founder-story.jpg", previewSrc: "/work/previews/saas-ai-team-founder-story.mp4", fullSrc: "/work/saas-ai-team-founder-story.mp4", duration: "01:33", featured: true, description: "A founder and team story for a B2B SaaS, with name supers, a pattern interrupt and whiteboard B-roll that make AI ops watchable.", published: "2026-12-09" },
  { slug: "ai-metabolism-animated-ad", category: "meta-ads", title: "Metabolism, animated: AI ad", client: "Health app", services: ["ai-video-editing", "meta-ads-ugc"], tags: ["short-form"], format: "vertical", poster: "/work/ai-metabolism-animated-ad.jpg", previewSrc: "/work/previews/ai-metabolism-animated-ad.mp4", fullSrc: "/work/ai-metabolism-animated-ad.mp4", duration: "01:25", featured: true, description: "A fully AI-generated ad: a Pixar-style lead and glowing X-ray anatomy, cut to word-by-word captions.", published: "2026-12-09" },
  { slug: "premium-real-estate", category: "social-reels", title: "Premium real estate reel", client: "", services: ["video-editing", "more"], tags: ["short-form"], format: "vertical", poster: "/work/premium-real-estate.jpg", previewSrc: "/work/previews/premium-real-estate.mp4", fullSrc: "/work/premium-real-estate.mp4", duration: "00:35", description: "A luxury villa tour with speed-ramped moves from room to room, drone openers and a warm grade.", published: "2026-11-27" },
  { slug: "ai-news-talking-head-reel", title: "AI-news talking-head reel", client: "AI creator", services: ["talking-head", "video-editing"], tags: ["short-form", "motion-graphics"], format: "vertical", poster: "/work/ai-news-talking-head-reel.jpg", previewSrc: "/work/previews/ai-news-talking-head-reel.mp4", fullSrc: "/work/ai-news-talking-head-reel.mp4", duration: "01:20", featured: true, description: "A split-screen news reel: animated diagrams, charts and headlines over the creator, so every line has something to look at.", published: "2026-12-09" },
  { slug: "igaming-sbc-summit-recap", category: "events", title: "iGaming event recap at SBC Summit Americas", client: "iGaming brand", services: ["video-editing"], tags: ["short-form"], format: "landscape", poster: "/work/igaming-sbc-summit-recap.jpg", previewSrc: "/work/previews/igaming-sbc-summit-recap.mp4", fullSrc: "/work/igaming-sbc-summit-recap.mp4", duration: "00:31", description: "A 30-second 4K event recap with a drone open, booth energy and logo bookends, ready for LinkedIn the same week.", published: "2026-12-09" },
  { slug: "ai-agents-podcast-segment", title: "AI agents podcast segment", client: "AI podcast", services: ["podcast-editing", "video-editing"], tags: ["long-form", "motion-graphics"], format: "landscape", poster: "/work/ai-agents-podcast-segment.jpg", previewSrc: "/work/previews/ai-agents-podcast-segment.mp4", fullSrc: "/work/ai-agents-podcast-segment.mp4", duration: "03:52", description: "A remote two-guest podcast made to feel produced, with kinetic titles, B-roll and a clean split-screen.", published: "2026-12-09" },
  { slug: "ai-tai-chi-testimonial-ad", category: "ai-ugc", title: "AI stage show ad", client: "Fitness app", services: ["ai-video-editing", "meta-ads-ugc"], tags: ["short-form"], format: "vertical", poster: "/work/ai-tai-chi-testimonial-ad.jpg", previewSrc: "/work/previews/ai-tai-chi-testimonial-ad.mp4", fullSrc: "/work/ai-tai-chi-testimonial-ad.mp4", duration: "01:15", description: "AI UGC that plays like a live show: a stage, audience reactions, a whip-pan hook and clean captions.", published: "2026-12-09" },
  { slug: "fishing-gear-breakdown-reel", title: "Fishing gear breakdown reel", client: "Fishing creator", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/fishing-gear-breakdown-reel.jpg", previewSrc: "/work/previews/fishing-gear-breakdown-reel.mp4", fullSrc: "/work/fishing-gear-breakdown-reel.mp4", duration: "00:40", description: "A creator gear breakdown with punchy kinetic captions, pop-up graphics and light-leak transitions.", published: "2026-12-09" },
  { slug: "ai-news-long-form-episode", title: "AI-news YouTube episode", client: "AI creator", services: ["talking-head", "video-editing"], tags: ["long-form", "motion-graphics"], format: "landscape", poster: "/work/ai-news-long-form-episode.jpg", previewSrc: "/work/previews/ai-news-long-form-episode.mp4", fullSrc: "/work/ai-news-long-form-episode.mp4", duration: "07:05", description: "A 7-minute YouTube episode where chapter cards, data charts, maps and cutaways pace a solo host.", published: "2026-12-09" },
  { slug: "jarek-tadla-podcast", title: "Mastering the Inner and Outer Wealth: episode intro", client: "Jarek Tadla", services: ["podcast-editing", "video-editing"], tags: ["long-form"], format: "landscape", poster: "/work/jarek-tadla-podcast.jpg", previewSrc: "/work/previews/jarek-tadla-podcast.mp4", fullSrc: "/work/jarek-tadla-podcast.mp4", duration: "00:44", featured: true, description: "Cold open for a two-camera studio podcast: story-led selects, kinetic quote typography and a finished sound mix.", published: "2026-12-08" },
  { slug: "caravan-new-york", title: "New York vibe edit", client: "The Caravan", services: ["podcast-editing", "video-editing"], tags: ["long-form"], format: "landscape", poster: "/work/caravan-new-york.jpg", previewSrc: "/work/previews/caravan-new-york.mp4", fullSrc: "/work/caravan-new-york.mp4", duration: "00:55", featured: true, published: "2026-11-27" },
  { slug: "caravan-open-recap", category: "events", title: "Caravan Open recap", client: "The Caravan", services: ["podcast-editing", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/caravan-open-recap.jpg", previewSrc: "/work/previews/caravan-open-recap.mp4", fullSrc: "/work/caravan-open-recap.mp4", duration: "00:39", published: "2026-11-27" },
  { slug: "caravan-ad", title: "Caravan Podcast promo", client: "The Caravan", services: ["podcast-editing", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/caravan-ad.jpg", previewSrc: "/work/previews/caravan-ad.mp4", fullSrc: "/work/caravan-ad.mp4", duration: "00:17", published: "2026-11-27" },
  { slug: "ht-human-friendly-robotics", category: "events", title: "Human Friendly Robotics: Shamoon Siddiqui", client: "HabibiTech Summit", services: ["podcast-editing", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/ht-human-friendly-robotics.jpg", previewSrc: "/work/previews/ht-human-friendly-robotics.mp4", fullSrc: "/work/ht-human-friendly-robotics.mp4", duration: "00:49", featured: true, published: "2026-11-27" },
  { slug: "ht-iconavize", category: "events", title: "Iconavize: Afaf Saleh", client: "HabibiTech Summit", services: ["podcast-editing", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/ht-iconavize.jpg", previewSrc: "/work/previews/ht-iconavize.mp4", fullSrc: "/work/ht-iconavize.mp4", duration: "00:31", published: "2026-11-27" },
  { slug: "ht-ai-controversy", category: "events", title: "AI controversy: founder vox-pops", client: "HabibiTech Summit", services: ["podcast-editing", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/ht-ai-controversy.jpg", previewSrc: "/work/previews/ht-ai-controversy.mp4", fullSrc: "/work/ht-ai-controversy.mp4", duration: "01:00", published: "2026-11-27" },
  { slug: "neel-patel-podcast", title: "Studio podcast clip", client: "Neel Patel", services: ["podcast-editing", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/neel-patel-podcast.jpg", previewSrc: "/work/previews/neel-patel-podcast.mp4", fullSrc: "/work/neel-patel-podcast.mp4", duration: "00:38", published: "2026-11-27" },
  { slug: "interview-1", title: "Founder interview, cut 01", client: "", services: ["podcast-editing", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/interview-1.jpg", previewSrc: "/work/previews/interview-1.mp4", fullSrc: "/work/interview-1.mp4", duration: "01:26", published: "2026-11-27" },
  { slug: "interview-5", title: "Founder interview, cut 05", client: "", services: ["podcast-editing", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/interview-5.jpg", previewSrc: "/work/previews/interview-5.mp4", fullSrc: "/work/interview-5.mp4", duration: "01:03", published: "2026-11-27" },
  { slug: "pod-teaser", title: "Episode teaser", client: "", services: ["podcast-editing", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/pod-teaser.jpg", previewSrc: "/work/previews/pod-teaser.mp4", fullSrc: "/work/pod-teaser.mp4", duration: "00:29", published: "2026-11-27" },
  { slug: "randall-reel-1", title: "Wilderness reel 01", client: "Randall Shaw", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/randall-reel-1.jpg", previewSrc: "/work/previews/randall-reel-1.mp4", fullSrc: "/work/randall-reel-1.mp4", duration: "00:47", published: "2026-11-27" },
  { slug: "perception-reel-1", title: "Founder story, in the car", client: "Perception Studios", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/perception-reel-1.jpg", previewSrc: "/work/previews/perception-reel-1.mp4", fullSrc: "/work/perception-reel-1.mp4", duration: "00:49", featured: true, published: "2026-11-27" },
  { slug: "randall-reel-11", title: "Wilderness reel 11", client: "Randall Shaw", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/randall-reel-11.jpg", previewSrc: "/work/previews/randall-reel-11.mp4", fullSrc: "/work/randall-reel-11.mp4", duration: "00:42", published: "2026-11-27" },
  { slug: "perception-reel-2", title: "Founder story, part two", client: "Perception Studios", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/perception-reel-2.jpg", previewSrc: "/work/previews/perception-reel-2.mp4", fullSrc: "/work/perception-reel-2.mp4", duration: "00:57", published: "2026-11-27" },
  { slug: "randall-reel-9", title: "Wilderness reel 09", client: "Randall Shaw", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/randall-reel-9.jpg", previewSrc: "/work/previews/randall-reel-9.mp4", fullSrc: "/work/randall-reel-9.mp4", duration: "00:40", published: "2026-11-27" },
  { slug: "randall-reel-10", title: "Wilderness reel 10", client: "Randall Shaw", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/randall-reel-10.jpg", previewSrc: "/work/previews/randall-reel-10.mp4", fullSrc: "/work/randall-reel-10.mp4", duration: "00:29", published: "2026-11-27" },
  { slug: "randall-reel-april", title: "April reel", client: "Randall Shaw", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/randall-reel-april.jpg", previewSrc: "/work/previews/randall-reel-april.mp4", fullSrc: "/work/randall-reel-april.mp4", duration: "00:19", published: "2026-11-27" },
  { slug: "morning-mistakes", title: "Morning mistakes", client: "", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/morning-mistakes.jpg", previewSrc: "/work/previews/morning-mistakes.mp4", fullSrc: "/work/morning-mistakes.mp4", duration: "00:59", published: "2026-11-27" },
  { slug: "4000-kcals", title: "4,000 kcal in a day", client: "", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/4000-kcals.jpg", previewSrc: "/work/previews/4000-kcals.mp4", fullSrc: "/work/4000-kcals.mp4", duration: "01:30", published: "2026-11-27" },
  { slug: "ugc-cerca", category: "social-reels", title: "Dating app reel", client: "Cerca", services: ["video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/ugc-cerca.jpg", previewSrc: "/work/previews/ugc-cerca.mp4", fullSrc: "/work/ugc-cerca.mp4", duration: "00:29", featured: true, published: "2026-11-27" },
  { slug: "ugc-boy", category: "social-reels", title: "Dating app reel, full cut", client: "Cerca", services: ["talking-head", "video-editing"], tags: ["short-form"], format: "vertical", poster: "/work/ugc-boy.jpg", previewSrc: "/work/previews/ugc-boy.mp4", fullSrc: "/work/ugc-boy.mp4", duration: "00:35", published: "2026-11-27" },
  { slug: "base360", title: "Founder film: a $1B rental company run on AI", client: "Base360", services: ["saas-videos", "talking-head"], tags: ["long-form", "motion-graphics"], format: "landscape", poster: "/work/base360.jpg", previewSrc: "/work/previews/base360.mp4", fullSrc: "/work/base360.mp4", duration: "02:40", description: "A founder-led product film: talking head, UI walkthroughs and motion captions in one story.", featured: true, published: "2026-11-27" },
  { slug: "superintelligence-intro", title: "Show intro", client: "Superintelligence Podcast", services: ["more"], tags: ["long-form", "motion-graphics"], format: "landscape", poster: "/work/superintelligence-intro.jpg", previewSrc: "/work/previews/superintelligence-intro.mp4", fullSrc: "/work/superintelligence-intro.mp4", duration: "00:07", published: "2026-11-27" },
  { slug: "edith-demo", title: "Edith product demo", client: "Edith", services: ["saas-videos"], tags: ["long-form", "motion-graphics"], format: "landscape", poster: "/work/edith-demo.jpg", previewSrc: "/work/previews/edith-demo.mp4", fullSrc: "/work/edith-demo.mp4", duration: "00:31", published: "2026-11-27" },
  { slug: "devin-demo", category: "social-reels", title: "Devin demo reel", client: "Devin", services: ["video-editing"], tags: ["short-form", "motion-graphics"], format: "vertical", poster: "/work/devin-demo.jpg", previewSrc: "/work/previews/devin-demo.mp4", fullSrc: "/work/devin-demo.mp4", duration: "00:13", published: "2026-11-27" },
  { slug: "helo-demo", category: "social-reels", title: "Helo demo reel", client: "Helo", services: ["talking-head", "video-editing"], tags: ["short-form", "motion-graphics"], format: "vertical", poster: "/work/helo-demo.jpg", previewSrc: "/work/previews/helo-demo.mp4", fullSrc: "/work/helo-demo.mp4", duration: "01:38", published: "2026-11-27" },
  { slug: "intro-animation", title: "Logo intro", client: "", services: ["more"], tags: ["long-form", "motion-graphics"], format: "landscape", poster: "/work/intro-animation.jpg", previewSrc: "/work/previews/intro-animation.mp4", fullSrc: "/work/intro-animation.mp4", duration: "00:04", published: "2026-11-27" },
  { slug: "tamebridge", title: "Tamebridge Industrial Estate", client: "Robinsons Roofing & Cladding", services: ["more", "video-editing"], tags: ["long-form"], format: "landscape", poster: "/work/tamebridge.jpg", previewSrc: "/work/previews/tamebridge.mp4", fullSrc: "/work/tamebridge.mp4", duration: "00:27", published: "2026-11-27" },
  { slug: "robinson-roofing", title: "Company film", client: "Robinsons Roofing & Cladding", services: ["more", "video-editing"], tags: ["long-form"], format: "landscape", poster: "/work/robinson-roofing.jpg", previewSrc: "/work/previews/robinson-roofing.mp4", fullSrc: "/work/robinson-roofing.mp4", duration: "00:37", published: "2026-11-27" },
  { slug: "robinson-east-grinstead", title: "East Grinstead project", client: "Robinsons Roofing & Cladding", services: ["more", "video-editing"], tags: ["long-form"], format: "landscape", poster: "/work/robinson-east-grinstead.jpg", previewSrc: "/work/previews/robinson-east-grinstead.mp4", fullSrc: "/work/robinson-east-grinstead.mp4", duration: "00:29", published: "2026-11-27" },
];

/** Core pieces first, then the paid-social ad library (content/ads.ts). */
export const portfolio: PortfolioItem[] = [...core, ...ads];

/** Full episodes hosted on YouTube (shown under Podcast). Add the id after "watch?v=". */
/** `thumb` is optional: a local copy (public/work/episodes/<id>.jpg) loads faster than YouTube's. */
export type Episode = { youtubeId: string; show: string; title: string; duration: string; thumb?: string };

export const episodes: Episode[] = [
  { youtubeId: "UFQYuy2KIXE", show: "Superintelligence", title: "Open-source AI vs. frontier models: DataCamp's real-world test", duration: "51:02", thumb: "/work/episodes/UFQYuy2KIXE.jpg" },
];

/**
 * Showreel: a 36 s 16:9 cut assembled from the portfolio (silent for now).
 * Replace with your own reel with music when ready: same file names, or point fullSrc at a stream.
 */
export const showreel = {
  title: "BlackFrameLabs showreel",
  poster: "/work/showreel.jpg",
  previewSrc: "/work/previews/showreel.mp4",
  fullSrc: "/work/showreel.mp4",
  duration: "00:36",
  format: "landscape" as const,
  hasSound: false as boolean, // set to true when the reel has a soundtrack
};

export const bySlug = (slug: string) => portfolio.find((p) => p.slug === slug);
export const forService = (s: ServiceSlug) => portfolio.filter((p) => p.services.includes(s));
