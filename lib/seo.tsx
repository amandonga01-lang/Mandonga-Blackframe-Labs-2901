import { site } from "@/content/site";
import { services } from "@/content/services";
import type { PortfolioItem } from "@/content/portfolio";
import { SERVICE_LABEL, TAG_LABEL } from "@/lib/labels";

export const abs = (path: string) => new URL(path, site.url).toString();

const ORG_ID = `${site.url}/#organization`;

/** The studio: an Organization and ProfessionalService that answer engines can cite (who, where, what, contact). */
export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": ["Organization", "ProfessionalService"],
  "@id": ORG_ID,
  name: site.name,
  alternateName: ["BlackFrame Labs", "Blackframe Labs"],
  legalName: site.legalName,
  url: site.url,
  email: site.email,
  telephone: `+${site.whatsapp.number}`,
  logo: abs("/Gold_BLACKFRAME_labs_logo.png"),
  image: abs("/opengraph-image"),
  description: site.description,
  slogan: site.tagline,
  address: { "@type": "PostalAddress", addressCountry: "IN" },
  areaServed: "Worldwide",
  numberOfEmployees: { "@type": "QuantitativeValue", value: site.team.length },
  founder: site.team.filter((t) => /co-founder/i.test(t.role)).map((t) => ({ "@type": "Person", name: t.name, jobTitle: t.role })),
  knowsAbout: ["Video editing", "Podcast editing", "Short-form video", "Meta ads", "UGC ads", "AI UGC", "AI video editing", "SaaS product videos", "Motion graphics", "Talking-head video"],
  contactPoint: [{ "@type": "ContactPoint", contactType: "sales", email: site.email, availableLanguage: ["English", "Hindi"] }],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Video editing services",
    itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.summary, url: abs(`/services/${s.slug}`) } })),
  },
  ...(site.socials.length ? { sameAs: site.socials.map((s) => s.href) } : {}),
});

export const websiteLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  name: site.name,
  url: site.url,
  description: site.description,
  publisher: { "@id": ORG_ID },
  inLanguage: "en",
});

export const serviceLd = (name: string, description: string, slug: string) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name,
  serviceType: name,
  description,
  provider: { "@id": ORG_ID, "@type": "Organization", name: site.name, url: site.url },
  areaServed: "Worldwide",
  url: abs(`/services/${slug}`),
});

/** FAQPage: only for questions that are visibly answered on the same page. */
export const faqLd = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const breadcrumbLd = (trail: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(t.path) })),
});

/** A plain-English description for pieces without a written one. */
export const describe = (v: PortfolioItem) => {
  if (v.description) return v.description;
  const style = (v.tags ?? []).map((t) => TAG_LABEL[t]).find((l) => !["Long-form", "Short-form", "Motion graphics"].includes(l));
  const lower = (l: string) => (/^[A-Z][a-z]/.test(l) ? l.toLowerCase() : l); // keep AI, UGC, VSL, SaaS
  const what = style ? `${lower(style)} ad` : `${lower(SERVICE_LABEL[v.services[0]])} video`;
  // Described clients ("Fitness app") read "for a fitness app"; named clients read "for Base360".
  const generic = /^(AI|SaaS|Health|Fitness|Wine|iGaming|Fintech|Fishing|Women's|Business)\b/.test(v.client);
  const an = (w: string) => (/^[aeiou]/i.test(w) && !/^U[A-Z]/.test(w) ? "an" : "a");
  const who = generic && !/^(AI|SaaS)/.test(v.client) ? v.client.charAt(0).toLowerCase() + v.client.slice(1) : v.client;
  const forWho = !v.client ? "" : generic ? ` for ${an(who)} ${who}` : ` for ${v.client}`;
  return `${v.title}: ${an(what)} ${what}${forWho}, edited by ${site.name}.`;
};

const isoDuration = (d?: string) => {
  if (!d) return undefined;
  const [m, s] = d.split(":").map(Number);
  return `PT${m}M${s}S`;
};

/** VideoObject requires a real uploadDate, so only items with a `published` date are emitted. */
export const videoLd = (items: PortfolioItem[]) =>
  items.filter((v) => v.published).map((v) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.client ? `${v.title} — ${v.client}` : v.title,
    description: describe(v),
    url: abs(`/work?v=${v.slug}`),
    thumbnailUrl: abs(v.poster),
    contentUrl: v.fullSrc.startsWith("http") ? v.fullSrc : abs(v.fullSrc),
    uploadDate: v.published,
    duration: isoDuration(v.duration),
    publisher: { "@id": ORG_ID },
  }));

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
