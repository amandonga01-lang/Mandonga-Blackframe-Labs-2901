import RevealLines from "../type/RevealLines";
import TimecodeLabel from "../type/TimecodeLabel";
import Button from "../ui/Button";
import Rich from "../type/Rich";
import BlackHole from "../brand/BlackHole";
import Sparkle from "../brand/Sparkle";
import { bookingUrl, site } from "@/content/site";

/** Hero from the brand board: wide uppercase statement left, the event horizon right, three pillars along the floor. */
export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden min-h-[100svh] flex flex-col">
      {/* The black hole: right of the copy on desktop, a soft backdrop on phones. */}
      <div className="pointer-events-none absolute -z-10 inset-0">
        <BlackHole className="absolute aspect-[16/10] w-[160vw] left-1/2 -translate-x-1/2 top-[-1%] md:w-[120vw] md:top-[-6%] md:opacity-70 lg:opacity-100 lg:w-[min(88vw,1420px)] lg:left-auto lg:right-[-22vw] lg:translate-x-0 lg:top-1/2 lg:-translate-y-1/2" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_100%,rgb(13_13_13/0.9),transparent_60%)]" />
        <div className="absolute inset-0 hidden lg:block bg-[linear-gradient(90deg,rgb(13_13_13/0.9)_0%,rgb(13_13_13/0.7)_32%,transparent_52%)]" />
      </div>

      <div className="wrap relative w-full flex-1 flex flex-col justify-end pt-[min(86vw,380px)] md:pt-56 lg:pt-36 pb-10 md:pb-14">
        <TimecodeLabel index={0} rec>{site.hero.label}</TimecodeLabel>
        <RevealLines as="h1" immediate className="t-hero mt-6 max-w-[14ch]" lines={site.hero.lines} />
        <p className="t-body mt-7 max-w-[46ch]"><Rich text={site.hero.sub} /></p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button href={bookingUrl()} event="book_call_click" size="lg">Book a call</Button>
          <Button href="#showreel" variant="outline" size="lg">Watch showreel</Button>
        </div>

        <ul className="mt-16 md:mt-24 grid grid-cols-1 sm:grid-cols-3 border-t border-line">
          {site.pillars.map((p, i) => (
            <li key={p.title} className={`flex gap-3 py-5 sm:pr-6 ${i > 0 ? "border-t sm:border-t-0 sm:border-l border-line sm:pl-6" : ""}`}>
              <Sparkle className="mt-[3px] text-signal-text" />
              <div>
                <p className="t-mono text-text">{p.title}</p>
                <p className="mt-1.5 text-[14px] text-text-3">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
