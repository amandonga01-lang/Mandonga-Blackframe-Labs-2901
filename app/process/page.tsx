import type { Metadata } from "next";
import PageHead from "@/components/sections/PageHead";
import Reveal from "@/components/type/Reveal";
import Faq from "@/components/sections/Faq";
import FinalCta from "@/components/sections/FinalCta";
import { process } from "@/content/process";
import { faq } from "@/content/faq";
import { JsonLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = { title: "Process", description: "Discovery call, strategy and script, edit, review and revisions, delivery and iteration.", alternates: { canonical: "/process" } };

export default function ProcessPage() {
  return (
    <>
      <PageHead
        label="Process"
        lines={["Five steps.", "**No surprises.**"]}
        intro="The same process for a single launch film or a weekly retainer. You always know what's next and when."
        chips={[
          { label: "Steps", value: String(process.length) },
          { label: "First cut", value: "24–48 h" },
          { label: "Revisions", value: "Same day" },
        ]}
      />
      <section className="wrap pb-[var(--section-y)]">
        <ol className="flex flex-col gap-3">
          {process.map((p, i) => (
            <li key={p.title} className="relative">
              <Reveal>
                <div className={`card-dash grid-12 gap-y-6 p-6 md:p-10 ${i === 2 ? "is-on" : ""}`}>
                  <div className="col-span-12 md:col-span-1 flex items-baseline justify-between md:block">
                    <span className="font-display text-[length:var(--fs-6)] leading-none text-text-3">{String(i + 1).padStart(2, "0")}</span>
                    <span className="t-mono rounded-full border border-signal/50 px-3 py-1 text-signal-text md:hidden">{p.time}</span>
                  </div>
                  <div className="col-span-12 md:col-start-3 md:col-span-4">
                    <h2 className="t-h2">{p.title}</h2>
                    <span className="t-mono mt-5 hidden w-fit rounded-full border border-signal/50 px-3 py-1 text-signal-text md:inline-block">{p.time}</span>
                    <p className="t-body mt-5">{p.body}</p>
                  </div>
                  <dl className="col-span-12 md:col-start-8 md:col-span-5 grid gap-3 sm:grid-cols-2 self-end">
                    <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
                      <dt className="t-mono text-text-3">You</dt>
                      <dd className="mt-2 text-[length:var(--fs-0)] leading-[1.5] text-text-2">{p.you}</dd>
                    </div>
                    <div className="rounded-md border border-signal/40 bg-signal/[0.08] p-4">
                      <dt className="t-mono text-signal-text">We</dt>
                      <dd className="mt-2 text-[length:var(--fs-0)] leading-[1.5]">{p.we}</dd>
                    </div>
                  </dl>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>
      <Faq index={1} items={faq.slice(0, 4)} />
      <FinalCta index={2} />
      <JsonLd data={faqLd(faq.slice(0, 4))} />
    </>
  );
}
