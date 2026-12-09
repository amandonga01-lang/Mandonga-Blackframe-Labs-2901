import { site, whatsappLink } from "@/content/site";
import Horizon from "../brand/Horizon";

/** Inline Cal.com booking (or Calendly) via NEXT_PUBLIC_CAL_LINK. Without a link it offers email + WhatsApp instead. */
export default function CalEmbed() {
  const link = site.bookingLink;
  if (!link) {
    return (
      <div className="card-dash is-on relative isolate overflow-hidden p-6 md:p-12">
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 right-[-8%] top-1/2 hidden w-[min(30vw,380px)] -translate-y-1/2 opacity-60 md:block">
          <Horizon />
        </div>
        <p className="t-mono flex items-center gap-2.5 text-text-3"><span aria-hidden="true" className="rec" />Talk to an editor</p>
        <p className="mt-5 max-w-[28ch] font-medium text-[length:clamp(var(--fs-1),2.2vw,var(--fs-3))] leading-[1.25] tracking-[-0.015em]">Message us directly and <span className="text-signal-text">the person who&apos;ll edit your videos replies,</span> usually the same day.</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={`mailto:${site.email}?subject=Intro%20call`} className="inline-flex h-14 items-center justify-between gap-4 rounded-full bg-signal-fill px-6 font-medium text-white transition-colors duration-500 hover:bg-white hover:text-ink min-w-0">
            <span className="truncate">{site.email}</span><span aria-hidden="true">→</span>
          </a>
          <a href={whatsappLink("Hi, I'd like to book an intro call.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center justify-between gap-4 rounded-full border border-white/25 px-6 font-medium transition-colors duration-500 hover:border-text hover:bg-white/[0.04]">
            WhatsApp {site.whatsapp.display}<span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    );
  }
  const url = link.startsWith("http") ? link : `https://cal.com/${link}`;
  const src = url.includes("calendly.com") ? `${url}?hide_gdpr_banner=1&background_color=141414&text_color=ffffff&primary_color=7b5cff` : `${url}?embed=true&theme=dark&layout=month_view`;
  return (
    <div className="overflow-hidden rounded-xl border border-dashed border-white/20 bg-surface">
      <iframe src={src} title="Book a call with BlackFrameLabs" className="h-[720px] w-full" loading="lazy" />
    </div>
  );
}
