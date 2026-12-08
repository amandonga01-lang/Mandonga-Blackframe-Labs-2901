import YouTubeEmbed from "../video/YouTubeEmbed";
import SectionHead from "../sections/SectionHead";
import { bySlug, episodes } from "@/content/portfolio";

/** Podcast page: the Jarek Tadla episode intro (plays inline with sound) beside a full episode embedded from YouTube. */
export default function FeaturedPodcast({ index }: { index: number }) {
  const intro = bySlug("jarek-tadla-podcast");
  const ep = episodes[0];
  if (!intro && !ep) return null;
  return (
    <section className="wrap section pt-0">
      <SectionHead index={index} label="Listen in" lines={["Hear it **with sound.**"]} size="t-h2" />
      <div className="mt-12 grid gap-[var(--gutter)] gap-y-10 md:grid-cols-2">
        {intro && (
          <figure>
            <video
              src={intro.fullSrc}
              poster={intro.poster}
              controls
              playsInline
              preload="none"
              className="aspect-video w-full rounded-lg bg-surface object-cover"
              aria-label={`${intro.client}: ${intro.title}`}
            />
            <figcaption className="mt-4">
              <p className="t-mono text-text-3">{intro.client} · Episode intro · {intro.duration}</p>
              <p className="mt-1.5 text-text">{intro.title}</p>
            </figcaption>
          </figure>
        )}
        {ep && (
          <div>
            <YouTubeEmbed ep={ep} />
          </div>
        )}
      </div>
    </section>
  );
}
