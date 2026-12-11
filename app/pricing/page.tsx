import type { Metadata } from "next";
import PageHead from "@/components/sections/PageHead";
import Reveal from "@/components/type/Reveal";
import Button from "@/components/ui/Button";
import StatChips from "@/components/ui/StatChip";
import Faq from "@/components/sections/Faq";
import FinalCta from "@/components/sections/FinalCta";
import { packages } from "@/content/pricing";
import { faq } from "@/content/faq";
import { JsonLd, faqLd } from "@/lib/seo";
import { bookingUrl, cta } from "@/content/site";
import { pricingModels } from "@/content/copy";

export const metadata: Metadata = { title: "Pricing", description: "Monthly packages for founders, podcasts and brands. Starter, Growth and Partner.", alternates: { canonical: "/pricing" } };

const pad = (n: number) => String(n).padStart(2, "0");

export default function PricingPage() {
  const priced = packages.some((p) => p.price);
  // The middle card is drawn solid so the row has a focal point.
  const featured = 1;
  return (
    <>
      <PageHead
        label="Pricing"
        lines={priced ? ["Monthly **packages.**"] : ["How pricing", "**works.**"]}
        intro={priced ? "Most clients work with us monthly. One-off projects are quoted separately." : "Every job is priced on scope after a 15-minute call: what you need, how often, and how fast. You get a quote before anything starts."}
        chips={[
          { label: "Intro call", value: "15 min" },
          { label: "Quote", value: "Before we start" },
          { label: "First cut", value: "24–48 h" },
        ]}
      />
      <section className="wrap pb-[var(--section-y)]">
        {priced ? (
          <ul className="grid gap-3 md:grid-cols-3 items-stretch">
            {packages.map((p, i) => (
              <li key={p.name}>
                <Reveal className="h-full">
                  <div className={`card-dash flex h-full flex-col p-6 md:p-9 ${i === featured ? "is-on" : ""}`}>
                    <span className="font-display text-[length:var(--fs-4)] leading-none text-text-3">{pad(i + 1)}</span>
                    <h2 className="t-h2 mt-6">{p.name}</h2>
                    <p className="t-body mt-2">{p.for}</p>
                    <p className="mt-8 font-display text-[length:clamp(var(--fs-4),4vw,var(--fs-6))] leading-none">
                      {p.price ? <>from {p.price}<span className="font-sans normal-case text-[length:var(--fs-0)] text-text-3"> {p.per}</span></> : "Custom quote"}
                    </p>
                    <ul className="mt-8 flex flex-col">
                      {p.includes.map((x) => (
                        <li key={x} className="flex gap-3 border-t border-white/10 py-3 text-[length:var(--fs-0)]">
                          <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-signal" />
                          {x}
                        </li>
                      ))}
                    </ul>
                    <StatChips className="mt-6" items={[{ label: "Turnaround", value: p.turnaround }, { label: "Revisions", value: p.revisions }]} />
                    <div className="mt-auto pt-8">
                      <Button href={bookingUrl()} event="book_call_click" variant={i === featured ? "primary" : "outline"} className="w-full justify-center">{cta.label}</Button>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        ) : (
          <ol className="grid gap-3 md:grid-cols-3">
            {pricingModels.map((m, i) => (
              <li key={m.name}>
                <Reveal className="h-full">
                  <div className={`card-dash flex h-full flex-col p-6 md:p-9 ${i === featured ? "is-on" : ""}`}>
                    <span className="font-display text-[length:clamp(var(--fs-5),5vw,var(--fs-6))] leading-none text-text-3">{pad(i + 1)}</span>
                    <h2 className="t-h2 mt-6 md:mt-16">{m.name}</h2>
                    <p className="t-body mt-4">{m.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        )}
        <Reveal className="mt-3">
          <div className="card-dash is-on relative isolate overflow-hidden p-6 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div aria-hidden="true" className="pointer-events-none absolute -z-10 right-[-10%] top-[-60%] h-[220%] w-[60%] bg-[radial-gradient(closest-side,rgb(123_92_255/0.22),transparent_70%)] blur-[30px]" />
            <p className="t-h3 max-w-[26ch]" style={{ fontSize: "clamp(var(--fs-2), 2.6vw, var(--fs-4))" }}>Not sure which fits? <strong>Talk to an editor</strong> and we&apos;ll tell you honestly.</p>
            <Button href={bookingUrl()} event="book_call_click" size="lg" className="self-start md:self-auto">{cta.label}</Button>
          </div>
        </Reveal>
      </section>
      <Faq index={1} items={faq} />
      <FinalCta index={2} />
      <JsonLd data={faqLd(faq)} />
    </>
  );
}
