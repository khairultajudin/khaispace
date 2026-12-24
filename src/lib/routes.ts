export const ACTIVE_ROUTES = ["/", "/about", "/start-a-project"] as const;

export type ActiveRoute = (typeof ACTIVE_ROUTES)[number];

export const BIJAKLOKA_COMPLIANCE_ROUTES = [
  "/bijakloka/privacy",
  "/bijakloka/delete-account",
] as const;

export type BijaklokaComplianceRoute =
  (typeof BIJAKLOKA_COMPLIANCE_ROUTES)[number];

/** Shop (Fasa 1). Only /shop is indexable; /checkout and /order-status are noindex. */
export const SHOP_ROUTES = ["/shop"] as const;

export const SITEMAP_ROUTES = [
  ...ACTIVE_ROUTES,
  ...SHOP_ROUTES,
  ...BIJAKLOKA_COMPLIANCE_ROUTES,
] as const;

export const NAV_ROUTES = [
  {
    key: "about",
    href: "/about",
  },
] as const;

export const CTA_ROUTE = "/start-a-project" as const;

export const SITE_LAST_MODIFIED = "2026-12-04";
export const BIJAKLOKA_LAST_MODIFIED = "2026-12-20";
