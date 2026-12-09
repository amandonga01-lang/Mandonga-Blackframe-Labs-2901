import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import PageHead from "@/components/sections/PageHead";
import FinalCta from "@/components/sections/FinalCta";
import Reveal from "@/components/type/Reveal";
import Horizon from "@/components/brand/Horizon";
import { caseStudies } from "@/content/case-studies";
import { bySlug } from "@/content/portfolio";

export const metadata: Metadata = { title: "Case studies", description: "How we approached real client projects, and what happened.", alternates: { canonical: "/case-studies" } };

const showDrafts = process.env.NODE_ENV !== "production";

export default function CaseStudiesPage() {
  const list = caseStudies.filter((c) => c.published || showDrafts);
  return (
    <>
      <PageHead
        label="Case studies"
        lines={["Case **studies.**"]}
        intro="The brief, what we did, and what happened. Real projects only."
        chips={list.length ? [{ label: "Write-ups", value: String(list.length) }, { label: "Numbers", value: "Real only" }] : undefined}
      />
      <section className="wrap pb-[var(--section-y)]">
        {list.length === 0 ? (
          <Reveal>
            <div className="card-dash is-on relative isolate overflow-hidden p-6 md:p-14">
              <div aria-hidden="true" className="pointer-events-none absolute -z-10 right-[-8%] top-1/2 w-[min(60vw,380px)] -translate-y-1/2 opacity-70">
                <Horizon />
              </div>
              <p className="t-h2 max-w-[16ch]">Write-ups are <strong>on the way.</strong></p>
              <p className="t-body mt-4">Until then, the work speaks for itself.</p>
              <Link href="/work" className="group mt-10 inline-flex h-12 items-center gap-3 rounded-full bg-signal-fill px-6 font-medium text-white transition-colors duration-500 hover:bg-white hover:text-ink">
                See all work <span aria-hidden="true" className="transition-transform duration-500 ease-studio group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </Reveal>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {list.map((c, i) => {
              const hero = bySlug(c.heroSlug);
              return (
                <li key={c.slug}>
                  <Reveal className="h-full">
                    <Link href={`/case-studies/${c.slug}`} className="card-dash group flex h-full flex-col p-3 md:p-4">
                      <span className="relative block aspect-video overflow-hidden rounded-md bg-surface">
                        {hero && <Image src={hero.poster} alt="" fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover transition-transform duration-[1.2s] ease-studio group-hover:scale-[1.04]" />}
                        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                        <span className="absolute left-3 bottom-3 font-display text-[length:var(--fs-4)] leading-none text-white/90">{String(i + 1).padStart(2, "0")}</span>
                        {!c.published && <span className="t-mono absolute left-3 top-3 rounded-full bg-signal-fill px-3 py-1 text-white">Draft (hidden in production)</span>}
                      </span>
                      <span className="flex flex-1 flex-col px-2 pb-3 pt-5 md:px-3">
                        <span className="t-mono block text-text-3">{c.client}</span>
                        <span className="t-h3 mt-2 block" style={{ fontSize: "clamp(var(--fs-2), 2.2vw, var(--fs-3))" }}>{c.title}</span>
                        <span className="t-mono mt-auto flex items-center gap-2 pt-6 text-text-2 group-hover:text-text">
                          Read the case study <span aria-hidden="true" className="transition-transform duration-500 ease-studio group-hover:translate-x-1">→</span>
                        </span>
                      </span>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <FinalCta index={1} />
    </>
  );
}
