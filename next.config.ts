import type { NextConfig } from "next";
import legacyRedirects from "./src/lib/legacy-redirects.json";

const nextConfig: NextConfig = {
  async redirects() {
    // Self-redirects would loop forever (308 → itself) and shadow the real page.
    return legacyRedirects
      .filter((r) => r.source !== r.destination)
      .map((r) => ({ ...r, permanent: true }));
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "www.thermorecetas.com" },
    ],
  },
};

export default nextConfig;
