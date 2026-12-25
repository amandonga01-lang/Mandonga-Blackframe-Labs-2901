import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  // Long-cache static media only; the files change name when their content changes.
  // The pattern needs a file extension so it never matches the /work page itself.
  async headers() {
    return [{ source: "/work/:path*.:ext(mp4|jpg|jpeg|png|webp|avif)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};

export default nextConfig;
