export const ACTIVE_ROUTES = ["/", "/about", "/start-a-project"] as const;

export type ActiveRoute = (typeof ACTIVE_ROUTES)[number];

export const NAV_ROUTES = [
  {
    key: "about",
    href: "/about",
  },
] as const;

export const CTA_ROUTE = "/start-a-project" as const;

export const SITE_LAST_MODIFIED = "2026-12-04";
