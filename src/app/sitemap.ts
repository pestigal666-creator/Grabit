import type { MetadataRoute } from "next";

// Generates /sitemap.xml automatically at build time (Next.js metadata route).
const SITE_URL = "https://bitgub-for-you-downloader-5a6s.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
