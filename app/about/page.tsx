import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/sections/PageHead";
import SectionHead from "@/components/sections/SectionHead";
import Reveal from "@/components/type/Reveal";
import FinalCta from "@/components/sections/FinalCta";
import LocalTime from "@/components/layout/LocalTime";
import Horizon from "@/components/brand/Horizon";
import { site } from "@/content/site";
import { houseRules } from "@/content/copy";

export const metadata: Metadata = { title: "About", description: "A five-person editing studio in India. You talk to the people who cut your videos.", alternates: { canonical: "/about" } };

const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");

export default function AboutPage() {
  return (
    <>
      <PageHead
        label="About"
        lines={["A five-person studio.", "**No middlemen.**"]}
        intro={site.blurb}
        chips={[
          { label: "Team", value: String(site.team.length) },
          { label: "Based in", value: "India" },
          { label: "Time zone", value: "IST" },
        ]}
      />
      <section className="wrap pb-[var(--section-y)]">
        <div className="grid-12 gap-y-10 items-center">
          <Reveal className="col-span-12 md:col-span-6">
            <div className="card-dash is-on relative isolate overflow-hidden p-6 md:p-10">
              <div aria-hidden="true" className="pointer-events-none absolute -right-28 -bottom-32 -z-10 hidden w-64 opacity-40 md:block">
                <Horizon />
              </div>
              <p className="t-mono text-text-3">Why &ldquo;black frame&rdquo;</p>
              <p className="mt-6 max-w-[30ch] font-medium text-[length:clamp(var(--fs-1),1.8vw,var(--fs-2))] leading-[1.35] tracking-[-0.01em]">
                The name comes from the edit bay. A black frame is the empty frame between two shots: the exact place a cut happens. That decision is the job.
              </p>
            </div>
          </Reveal>
          <Reveal className="col-span-12 md:col-start-8 md:col-span-5 flex flex-col gap-6">
            <p className="t-body">We use AI for the groundwork so we can deliver more versions, faster. Every video is still finished by an editor who decides what stays in.</p>
            <p className="t-body">We work India time, {site.timezoneLabel}. Footage you send at the end of a US or UK day is being cut while you sleep.</p>
            <p className="t-mono inline-flex w-fit items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-text-2">
              <span aria-hidden="true" className="rec" />Now: <LocalTime />
            </p>
          </Reveal>
        </div>
      </section>
      <section className="wrap section pt-0">
        <SectionHead index={1} label="Team" lines={["The people", "**cutting your videos.**"]} size="t-h2" />
        {site.team.some((p) => p.photo) ? (
          <ul className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-3">
            {site.team.map((p) => (
              <li key={p.name}>
                <Reveal className="h-full">
                  <div className="card-dash h-full p-3">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-surface">
                      {p.photo ? <Image src={p.photo} alt={p.name} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover" /> : <Monogram name={p.name} />}
                    </div>
                    <p className="font-display mt-4 text-[length:var(--fs-2)] leading-none">{p.name}</p>
                    <p className="t-mono text-text-3 mt-2 pb-2">{p.role}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {site.team.map((p, i) => (
              <li key={p.name}>
                <Reveal className="h-full">
                  <div className={`card-dash flex h-full items-center gap-5 p-5 md:p-6 lg:flex-col lg:items-start lg:gap-10 ${i < 2 ? "is-on" : ""}`}>
                    <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.04] font-display text-[length:var(--fs-2)] leading-none text-signal-text">
                      {initials(p.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-[length:var(--fs-3)] leading-none">{p.name}</span>
                      <span className="t-mono mt-2 block text-text-3">{p.role}</span>
                    </span>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="wrap section pt-0">
        <SectionHead index={2} label="House rules" lines={["How **we work.**"]} size="t-h2" />
        <ol className="mt-14 grid gap-3 md:grid-cols-2">
          {houseRules.map((r, i) => (
            <li key={r.title}>
              <Reveal className="h-full">
                <div className="card-dash h-full p-6 md:p-10">
                  <span className="font-display text-[length:var(--fs-5)] leading-none text-text-3">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="t-h3 mt-8" style={{ fontSize: "var(--fs-3)" }}>{r.title}</h3>
                  <p className="t-body mt-3">{r.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>
      <section className="wrap section pt-0">
        <Reveal>
          <div className="card-dash relative isolate overflow-hidden p-6 md:p-12 grid-12 gap-y-8 items-center">
            <div aria-hidden="true" className="pointer-events-none absolute -z-10 left-[-10%] bottom-[-80%] h-[200%] w-[60%] bg-[radial-gradient(closest-side,rgb(123_92_255/0.18),transparent_70%)] blur-[30px]" />
            <div className="col-span-12 md:col-span-7">
              <p className="t-mono flex items-center gap-2.5 text-text-3"><span aria-hidden="true" className="rec" />Hiring</p>
              <p className="t-h3 mt-4 max-w-[30ch]" style={{ fontSize: "clamp(var(--fs-2), 2.4vw, var(--fs-3))" }}>We bring in freelance editors and motion designers <strong>when work picks up.</strong></p>
            </div>
            <a
              href={`mailto:${site.jobsEmail}?subject=Editor%20application`}
              className="group col-span-12 md:col-start-9 md:col-span-4 md:justify-self-end flex flex-col gap-1 rounded-md border border-white/15 bg-white/[0.04] px-5 py-4 transition-colors duration-500 hover:border-text min-w-0"
            >
              <span className="t-mono text-text-3">Send 3 pieces you edited</span>
              <span className="truncate text-text group-hover:text-signal-text transition-colors">{site.jobsEmail} <span aria-hidden="true">→</span></span>
            </a>
          </div>
        </Reveal>
      </section>
      <FinalCta index={3} />
    </>
  );
}

function Monogram({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-display text-[length:var(--fs-6)] text-white/15">
      {initials(name)}
    </span>
  );
}
