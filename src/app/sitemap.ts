import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getPortfolioData } from "@/lib/getPortfolioData";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("days");
  cacheTag("portfolio");

  const { profile, lastModified } = await getPortfolioData();
  const parsedDate = new Date(lastModified);
  const safeLastModified = Number.isNaN(parsedDate.getTime())
    ? new Date()
    : parsedDate;

  const entries: MetadataRoute.Sitemap = [
    {
      url: profile.siteUrl,
      lastModified: safeLastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  // Sitemaps must only list URLs on the same origin as the site
  if (profile.resumeUrl.startsWith("/")) {
    entries.push({
      url: `${profile.siteUrl}${profile.resumeUrl}`,
      lastModified: safeLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}
