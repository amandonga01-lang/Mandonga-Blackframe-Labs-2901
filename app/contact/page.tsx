import type { Metadata } from "next";
import PageHead from "@/components/sections/PageHead";
import SectionHead from "@/components/sections/SectionHead";
import Reveal from "@/components/type/Reveal";
import CalEmbed from "@/components/contact/CalEmbed";
import QualifyForm from "@/components/contact/QualifyForm";
import LocalTime from "@/components/layout/LocalTime";
import { site, whatsappLink } from "@/content/site";

export const metadata: Metadata = { title: "Contact", description: "Talk to an editor or send a short brief. We reply within 24 hours.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  const channels = [
    { label: "Email", value: site.email, href: `mailto:${site.email}`, external: false },
    { label: "WhatsApp", value: site.whatsapp.display, href: whatsappLink(), external: true },
  ];
  return (
    <>
      <PageHead
        label="Contact"
        lines={[site.bookingLink ? "Book **a call.**" : "Talk to **an editor.**"]}
        intro="Fifteen minutes to see if we're a fit. Or send a short brief below and we'll reply within 24 hours."
        chips={[
          { label: "Call", value: "15 min" },
          { label: "Reply", value: "Within 24 h" },
          { label: "Time zone", value: "IST" },
        ]}
      />
      <section className="wrap pb-[var(--section-y)]">
        <Reveal>
          <CalEmbed />
        </Reveal>
      </section>
      <section className="wrap section pt-0">
        <div className="grid-12 gap-y-12">
          <div className="col-span-12 md:col-span-4">
            <SectionHead index={1} label="Or write to us" lines={["Send a **brief.**"]} size="t-h2" />
            <ul className="mt-10 flex flex-col gap-3">
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="card-dash group flex items-center justify-between gap-4 p-5"
                    style={{ ["--cut" as string]: "12px" }}
                  >
                    <span className="min-w-0">
                      <span className="t-mono block text-text-3">{c.label}</span>
                      <span className="mt-1 block truncate text-[length:var(--fs-0)] text-text">{c.value}</span>
                    </span>
                    <span aria-hidden="true" className="text-text-3 transition-[transform,color] duration-500 ease-studio group-hover:translate-x-1 group-hover:text-signal-text">→</span>
                  </a>
                </li>
              ))}
              <li className="t-mono flex items-center gap-2.5 px-1 pt-2 text-text-3">
                <span aria-hidden="true" className="rec" />
                <span><LocalTime /> · {site.timezoneLabel}</span>
              </li>
            </ul>
          </div>
          <div className="col-span-12 md:col-start-6 md:col-span-7 relative">
            {/* Dashed panel in the card language, without the tilt (it holds inputs). */}
            <div className="relative rounded-xl border border-dashed border-white/20 bg-gradient-to-b from-white/[0.03] to-transparent p-5 sm:p-8 md:p-10">
              <QualifyForm configured={!!(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL && process.env.CONTACT_FROM_EMAIL)} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
