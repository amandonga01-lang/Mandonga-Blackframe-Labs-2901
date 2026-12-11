import type { Metadata } from "next";
import Hero from "@/components/hero/Hero";
import ClientMarquee from "@/components/sections/ClientMarquee";
import SelectedWork from "@/components/sections/SelectedWork";
import ServicesList from "@/components/sections/ServicesList";
import Results, { hasResults } from "@/components/sections/Results";
import CaseHighlight, { featuredCase } from "@/components/sections/CaseHighlight";
import ProcessScroll from "@/components/sections/ProcessScroll";
import Testimonials, { hasTestimonials } from "@/components/sections/Testimonials";
import AiHuman from "@/components/sections/AiHuman";
import Faq from "@/components/sections/Faq";
import FinalCta from "@/components/sections/FinalCta";
import { Crossing, Flight, ReelChapter } from "@/components/journey/Chapters";
import ChapterRail from "@/components/journey/ChapterRail";
import { faq } from "@/content/faq";
import { portfolio } from "@/content/portfolio";
import { JsonLd, faqLd, videoLd } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * The home page is one journey: in front of the black hole, through it, and out into a galaxy, with one view per
 * section (JourneyCanvas reads the `data-chapter` marks). Every section is still ordinary, readable HTML.
 */
export default function Home() {
  // Section timecodes count up only through sections that actually render.
  let n = 0;
  const next = () => ++n;
  return (
    <>
      <Hero />
      <Crossing />
      <ReelChapter />
      <ClientMarquee />
      <Flight />
      <div id="work" data-chapter="work" className="scroll-mt-16">
        <SelectedWork index={next()} />
      </div>
      <Flight />
      <div data-chapter="services">
        <ServicesList index={next()} />
        {hasResults() && <Results index={next()} />}
        {featuredCase() && <CaseHighlight index={next()} />}
      </div>
      <Flight />
      <div data-chapter="process">
        <ProcessScroll index={next()} />
        {hasTestimonials() && <Testimonials index={next()} />}
      </div>
      <Flight />
      <div data-chapter="ai">
        <AiHuman index={next()} />
      </div>
      <Flight />
      <div data-chapter="faq">
        <Faq index={next()} items={faq} />
      </div>
      <Flight />
      <div data-chapter="cta">
        <FinalCta index={next()} />
      </div>
      <ChapterRail />
      <JsonLd data={[faqLd(faq), ...videoLd(portfolio.filter((p) => p.featured))]} />
    </>
  );
}
