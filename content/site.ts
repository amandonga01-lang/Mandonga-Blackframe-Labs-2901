// Agency details. Edit freely; components read everything from here.

export const site = {
  name: "BlackFrameLabs",
  legalName: "Blackframe Labs Pvt Ltd",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.blackframelabs.com",
  description:
    "Video editing studio for founders, SaaS teams, creators, podcasters and brands running Meta ads. Podcasts, talking heads, SaaS films and UGC ads, finished by experienced editors.",
  email: "hello@blackframelabs.com",
  jobsEmail: "hello@blackframelabs.com", // change to a dedicated jobs inbox if you create one
  whatsapp: { number: "919428614172", display: "+91 94286 14172" },
  location: "India",
  timezone: "Asia/Kolkata",
  timezoneLabel: "IST (UTC+5:30)",

  /** Cal.com / Calendly link. Set NEXT_PUBLIC_CAL_LINK in Vercel, e.g. "blackframelabs/intro" or a full URL. */
  bookingLink: process.env.NEXT_PUBLIC_CAL_LINK ?? "",

  /** Nav badge with the red REC dot. Leave empty to hide it. Keep it true. */
  availability: "", // e.g. "Available for 2 new clients this month"

  /** Brand line (from the brand board, adapted to what we do). */
  tagline: "We edit beyond the frame.",

  /** Three pillars under the hero (the brand board's Innovate / Build / Elevate, in our words). */
  pillars: [
    { title: "Story first", text: "We cut for the moment people remember." },
    { title: "Built to hold", text: "Hooks, pacing and captions tuned for retention." },
    { title: "Finished by people", text: "Senior editors on every frame you see." },
  ],

  /** Hero copy. */
  hero: {
    label: "Video editing studio",
    /** Small pill above the headline (the "What's new" chip). */
    chip: "Now booking: first cuts in 24 to 48 hours",
    /** Headline lines, set in caps. Wrap the leading words in **double stars** to colour them violet. */
    lines: ["**We edit videos** people", "actually finish watching."],
    headline: "We edit videos people actually finish watching.",
    sub: "For **founders, SaaS teams, creators, podcasters** and brands running **Meta ads**. First cuts in **24 to 48 hours**, finished by experienced editors.",
  },

  socials: [
    { label: "Instagram", href: "" },
    { label: "LinkedIn", href: "" },
    { label: "YouTube", href: "" },
    { label: "X", href: "" },
  ].filter((s) => s.href),

  /** Client names for the marquee. Add `logo: "/logos/name.svg"` once you have monochrome logo files. */
  clients: [
    { name: "The Caravan Podcast" },
    { name: "Superintelligence" },
    { name: "Base360" },
    { name: "Randall Shaw" },
    { name: "Cerca" },
    { name: "Perception Studios" },
    { name: "Robinsons Roofing" },
    { name: "Neel Patel" },
  ] as { name: string; logo?: string }[],

  /**
   * Results section. ONLY real numbers. Any stat with an empty value is hidden,
   * and the whole section hides if fewer than 2 are filled in.
   */
  stats: [
    { value: "", suffix: "M+", label: "Views generated for clients" },
    { value: "", suffix: "+", label: "Videos delivered" },
    { value: "24–48", suffix: "h", label: "To a first cut on most short-form" },
    { value: "", suffix: "%", label: "Clients still with us after 6 months" },
  ],

  /** One line used in the footer and About intro. */
  blurb: "A five-person studio in India. Podcasts, talking heads, SaaS films and Meta ads, edited by the people you talk to.",

  team: [
    { name: "Aman Donga", role: "Co-founder, CEO", photo: "" },
    { name: "Het Vaghasiya", role: "Co-founder, creative director", photo: "" },
    { name: "Harsh Parmar", role: "Senior editor", photo: "" },
    { name: "Praful Patil", role: "Senior editor", photo: "" },
    { name: "Rutul Patel", role: "Junior editor", photo: "" },
  ],
};

export const whatsappLink = (text = "Hi BlackFrameLabs, I have a video project.") =>
  `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(text)}`;

/** Until a Cal.com link is set, the main CTA goes to /contact, so it is labelled honestly. */
export const cta = {
  label: site.bookingLink ? "Book a call" : "Talk to an editor",
  short: site.bookingLink ? "Book" : "Talk",
};

export const bookingUrl = () => {
  const l = site.bookingLink;
  if (!l) return "/contact";
  return l.startsWith("http") ? l : `https://cal.com/${l}`;
};
