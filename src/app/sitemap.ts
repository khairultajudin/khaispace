import type { MetadataRoute } from "next";
import {
  BIJAKLOKA_LAST_MODIFIED,
  SITEMAP_ROUTES,
  SITE_LAST_MODIFIED,
} from "@/lib/routes";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_ROUTES.map((route) => {
    const isBijakloka = route.startsWith("/bijakloka/");
    return {
      url: `${siteConfig.url}${route === "/" ? "" : route}`,
      lastModified: isBijakloka ? BIJAKLOKA_LAST_MODIFIED : SITE_LAST_MODIFIED,
      changeFrequency: route === "/" ? "weekly" : "monthly",
      priority:
        route === "/"
          ? 1.0
          : route === "/start-a-project"
            ? 0.9
            : isBijakloka
              ? 0.7
              : 0.8,
    };
  });
}
