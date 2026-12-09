import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TimecodeLabel from "@/components/type/TimecodeLabel";
import RevealLines from "@/components/type/RevealLines";
import SectionHead from "@/components/sections/SectionHead";
import Reveal from "@/components/type/Reveal";
import FinalCta from "@/components/sections/FinalCta";
import VideoPlayer from "@/components/video/VideoPlayer";
import BeforeAfterSlider from "@/components/video/BeforeAfterSlider";
import MediaReveal from "@/components/ui/MediaReveal";
import CaseGallery from "@/components/case/CaseGallery";
import StatChips from "@/components/ui/StatChip";
import { caseStudies } from "@/content/case-studies";
import { bySlug } from "@/content/portfolio";

export const dynamicParams = false;

const visible = () => caseStudies.filter((c) => c.published || process.env.NODE_ENV !== "production");

export function generateStaticParams() {
  return visible().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = visible().find((x) => x.slug === slug);
  return c ? { title: `${c.client}: ${c.title}`, description: c.overview, alternates: { canonical: `/case-studies/${c.slug}` } } : {};
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const list = visible();
  const i = list.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const c = list[i];
  const nextCase = list[(i + 1) % list.length];
  const hero = bySlug(c.heroSlug);
  let n = 0;
  const next = () => ++n;

  return (
    <>
      <section className="relative isolate wrap pt-36 md:pt-44">
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 left-[-10%] top-[6%] h-[50vh] w-[min(80vw,900px)] bg-[radial-gradient(closest-side,rgb(123_92_255/0.16),transparent_70%)] blur-[40px]" />
        <TimecodeLabel index={0}>{`Case study — ${c.client}`}</TimecodeLabel>
        <div className="grid-12 mt-6 items-end gap-y-8">
          <RevealLines as="h1" immediate className="t-h1 col-span-12 md:col-span-8 max-w-[18ch]" lines={[c.title]} />
          <div className="col-span-12 md:col-span-4 md:justify-self-end reveal-line" style={{ animationDelay: "0.2s" }}>
            <StatChips
              items={[
                { label: "Client", value: c.client },
                { label: "Deliverables", value: String(c.deliverables.length) },
                ...(c.results[0] ? [{ label: c.results[0].label, value: c.results[0].value }] : []),
              ]}
            />
          </div>
        </div>
        {hero && (
          <MediaReveal className="mt-14 md:mt-16">
            <div data-tilt="2" className={`relative overflow-hidden rounded-xl bg-surface ${hero.format === "vertical" ? "aspect-[9/16] max-w-md" : "aspect-video"}`}>
              <VideoPlayer src={hero.fullSrc} poster={hero.poster} mode="full" controls label={hero.title} className="absolute inset-0 h-full w-full" />
            </div>
          </MediaReveal>
        )}
      </section>

      <section className="wrap section">
        <dl className="grid-12 gap-y-12">
          <Reveal className="col-span-12 md:col-span-4">
            <div className="card-dash is-on p-6 md:p-8">
              <dt className="t-mono text-text-3">Client</dt>
              <dd className="mt-2 font-display text-[length:var(--fs-3)] leading-none">{c.client}</dd>
              <dt className="t-mono text-text-3 mt-8">Overview</dt>
              <dd className="t-body mt-2">{c.overview}</dd>
            </div>
          </Reveal>
          <Reveal className="col-span-12 md:col-start-6 md:col-span-7 flex flex-col gap-12">
            {/* Drafts may still hold "TODO" placeholders: never show those. */}
            {!/^TODO/i.test(c.challenge.trim()) && (
              <div><dt className="t-mono text-text-3">Challenge</dt><dd className="mt-3 font-medium text-[length:clamp(var(--fs-1),1.8vw,var(--fs-2))] leading-[1.35] tracking-[-0.01em]">{c.challenge}</dd></div>
            )}
            <div>
              <dt className="t-mono text-text-3">Approach</dt>
              <dd className="mt-4">
                <ol className="grid gap-3">
                  {c.approach.map((a, k) => (
                    <li key={a} className="card-dash flex items-baseline gap-5 p-5" style={{ ["--cut" as string]: "12px" }}>
                      <span className="font-display text-[length:var(--fs-2)] leading-none text-text-3">{String(k + 1).padStart(2, "0")}</span>
                      <span className="text-[length:var(--fs-0)]">{a}</span>
                    </li>
                  ))}
                </ol>
              </dd>
            </div>
          </Reveal>
        </dl>
      </section>

      {c.beforeSrc && c.afterSrc && (
        <section className="wrap section pt-0">
          <SectionHead index={next()} label="Before / after" lines={["Raw footage, **then the edit.**"]} size="t-h2" />
          <div className="mt-12"><BeforeAfterSlider before={c.beforeSrc} after={c.afterSrc} poster={hero?.poster} /></div>
        </section>
      )}

      <section className="wrap section pt-0">
        <SectionHead index={next()} label="Deliverables" lines={["What we **delivered.**"]} size="t-h2" />
        <CaseGallery slugs={c.deliverables} />
      </section>

      {c.results.length > 0 && (
        <section className="wrap section pt-0">
          <SectionHead index={next()} label="Results" lines={["What **happened.**"]} size="t-h2" />
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {c.results.map((r, k) => (
              <Reveal key={r.label} className="h-full">
                <div className={`card-dash h-full p-6 ${k === 0 ? "is-on" : ""}`}><p className="t-stat">{r.value}</p><p className="t-mono text-text-2 mt-4">{r.label}</p></div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {c.quote && (
        <section className="bg-paper text-ink">
          <figure className="wrap section">
            <blockquote className="font-medium text-[length:clamp(var(--fs-1),2.2vw,var(--fs-3))] leading-[1.3] tracking-[-0.01em] max-w-[24ch]">“{c.quote.text}”</blockquote>
            <figcaption className="t-mono text-ink/60 mt-8">{c.quote.name}, {c.quote.role}</figcaption>
          </figure>
        </section>
      )}

      {nextCase && nextCase.slug !== c.slug && (
        <section className="wrap section pt-0">
          <Link href={`/case-studies/${nextCase.slug}`} className="card-dash group flex flex-col gap-4 p-6 md:flex-row md:items-end md:justify-between md:p-10">
            <span>
              <span className="t-mono block text-text-3">Next case study</span>
              <span className="t-h1 mt-4 block transition-transform duration-700 ease-studio group-hover:translate-x-3">{nextCase.client}</span>
            </span>
            <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full border border-white/25 text-[length:var(--fs-1)] transition-colors duration-500 group-hover:border-signal group-hover:bg-signal-fill">→</span>
          </Link>
        </section>
      )}
      <FinalCta index={next()} />
    </>
  );
}
