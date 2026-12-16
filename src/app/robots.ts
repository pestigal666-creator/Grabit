import type { MetadataRoute } from "next";

// Generates /robots.txt automatically at build time (Next.js metadata route).
const SITE_URL = "https://bitgub-for-you-downloader-5a6s.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
