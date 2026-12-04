import type { MetadataRoute } from "next";
import { ACTIVE_ROUTES, SITE_LAST_MODIFIED } from "@/lib/routes";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ACTIVE_ROUTES.map((route) => ({
    url: `${siteConfig.url}${route === "/" ? "" : route}`,
    lastModified: SITE_LAST_MODIFIED,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1.0 : route === "/start-a-project" ? 0.9 : 0.8,
  }));
}
