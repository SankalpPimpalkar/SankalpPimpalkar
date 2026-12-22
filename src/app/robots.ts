import type { MetadataRoute } from "next";
import { profile } from "@/data/portfolio";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    host: profile.siteUrl,
    sitemap: `${profile.siteUrl}/sitemap.xml`,
  };
}
