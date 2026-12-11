import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Search and AI answer engines are welcome: being quoted by ChatGPT, Perplexity, Claude and
// Google AI Overviews is how many buyers now find a studio. Legal pages stay out via their own noindex.
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }, { userAgent: AI_BOTS, allow: "/" }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
