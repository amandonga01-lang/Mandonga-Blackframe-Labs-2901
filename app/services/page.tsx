import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/sections/PageHead";
import Reveal from "@/components/type/Reveal";
import ServicesList from "@/components/sections/ServicesList";
import FinalCta from "@/components/sections/FinalCta";
import { moreServices, services } from "@/content/services";

export const metadata: Metadata = {
  title: "Services",
  description: "Podcast editing, talking-head content, Meta ads and UGC, SaaS videos, video editing and AI-assisted editing.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHead
        label="Services"
        lines={["Services."]}
        intro={<>{services.length} services, each with its own page: the work, what you get, turnaround and how it&apos;s priced.</>}
        chips={[
          { label: "Core services", value: String(services.length) },
          { label: "Also available", value: String(moreServices.length) },
          { label: "First cut", value: "24–48 h" },
        ]}
      />
      {/* ServicesList brings its own section padding; PageHead's bottom padding already spaces it. */}
      <div className="-mt-[var(--section-y)]"><ServicesList index={1} head={false} /></div>
      <section className="wrap section pt-0">
        <div className="grid-12 gap-y-10">
          <div className="col-span-12 md:col-span-4">
            <p className="t-mono text-text-3">Also available</p>
            <h2 className="t-h2 mt-4">More <strong>services</strong></h2>
            <Link href="/services/more" className="group mt-8 inline-flex items-center gap-3 rounded-full border border-white/25 px-5 h-11 font-medium transition-colors duration-500 hover:border-text hover:bg-white/[0.04]">
              More services and examples <span aria-hidden="true" className="transition-transform duration-500 ease-studio group-hover:translate-x-1">→</span>
            </Link>
          </div>
          <ul className="col-span-12 md:col-start-6 md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {moreServices.map((m, i) => (
              <li key={m}>
                <Reveal className="h-full">
                  <div className="card-dash flex h-full items-baseline gap-4 p-5" style={{ ["--cut" as string]: "12px" }}>
                    <span className="font-display text-[length:var(--fs-1)] leading-none text-text-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[length:var(--fs-0)]">{m}</span>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <FinalCta index={2} />
    </>
  );
}
