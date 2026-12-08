import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name}: video editing studio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default OG image: brand black, violet horizon glow, the headline set uppercase. */
export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "radial-gradient(circle at 88% 40%, rgba(123,92,255,0.45), rgba(13,13,13,1) 45%)", position: "relative", color: "#fff", fontFamily: "Helvetica, Arial, sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 1, color: "rgba(255,255,255,0.62)" }}>
          <div style={{ width: 14, height: 14, borderRadius: 99, background: "#7B5CFF" }} />
          BLACKFRAME LABS — VIDEO EDITING STUDIO
        </div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 0.98, letterSpacing: -2, fontWeight: 800, maxWidth: 960, textTransform: "uppercase" }}>{site.hero.headline}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "rgba(255,255,255,0.62)" }}>
          <span>{site.tagline}</span>
          <span>{site.url.replace("https://", "")}</span>
        </div>
      </div>
    ),
    size,
  );
}
