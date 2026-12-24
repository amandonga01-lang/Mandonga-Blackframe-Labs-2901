// /llms.txt: a plain-text brief of the studio for AI answer engines (llmstxt.org format).
// Built from the same content files as the site, so it never drifts from what the pages say.
import { site } from "@/content/site";
import { services } from "@/content/services";
import { faq } from "@/content/faq";
import { process } from "@/content/process";
import { portfolio } from "@/content/portfolio";
import { pricingModels } from "@/content/copy";
import { groupByCategory } from "@/content/categories";

export const dynamic = "force-static";

const plain = (s: string) => s.replace(/\*\*/g, "");

export function GET() {
  const u = (p: string) => `${site.url}${p}`;
  const ads = portfolio.filter((p) => p.services.includes("meta-ads-ugc"));
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${site.name} (${site.legalName}) is ${plain(site.blurb).replace(/^A /, "a ")} First cuts on most short-form arrive in 24 to 48 hours. Every video is finished by a human editor; AI handles repetitive groundwork. The team works on ${site.timezoneLabel} time for clients worldwide.`,
    "",
    `Contact: ${site.email} · WhatsApp ${site.whatsapp.display} · ${u("/contact")}`,
    "",
    "## Services",
    ...services.map((s) => `- [${s.title}](${u(`/services/${s.slug}`)}): ${s.summary}`),
    "",
    "## Portfolio",
    `- [All work](${u("/work")}): ${portfolio.length} pieces of client work, one section per category, with a 16:9 / 9:16 switch.`,
    ...groupByCategory(portfolio).map((g) => `- [${g.label}](${u(`/work?filter=${g.id}`)}): ${g.items.length} ${g.ad ? "ads" : "videos"}.`),
    "",
    "## How a project runs",
    ...process.map((p, i) => `${i + 1}. ${p.title} (${p.time}): ${p.body}`),
    "",
    "## Pricing",
    ...pricingModels.map((m) => `- ${m.name}: ${m.body}`),
    `- Details: ${u("/pricing")}`,
    "",
    "## Frequently asked questions",
    ...faq.flatMap((f) => [`### ${f.q}`, f.a, ""]),
    "## Pages",
    `- [About](${u("/about")})`,
    `- [Process](${u("/process")})`,
    `- [Pricing](${u("/pricing")})`,
    `- [Contact](${u("/contact")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
