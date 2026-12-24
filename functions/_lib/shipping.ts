// Fasa 1 postage: flat per order. Kept separate so bulk discounts can be added in Fasa 2
// (shipping_discount_sen already exists in D1).

export type ShippingRegion = "peninsular" | "east_malaysia";

export const SHIPPING_FLAT_SEN: Readonly<Record<ShippingRegion, number>> = {
  peninsular: 800, // J&T, Semenanjung Malaysia
  east_malaysia: 1500, // Pos Laju, Sabah & Sarawak
};

export const SHIPPING_REGIONS = Object.keys(SHIPPING_FLAT_SEN) as ShippingRegion[];

export function isShippingRegion(value: unknown): value is ShippingRegion {
  return typeof value === "string" && Object.hasOwn(SHIPPING_FLAT_SEN, value);
}

export interface ShippableItem {
  fulfillmentType: "physical" | "digital" | "service";
  quantity: number;
}

/** Postage in sen for a cart. One flat charge per order; 0 when nothing physical is in the cart. */
export function calculateShippingSen(items: readonly ShippableItem[], region: ShippingRegion): number {
  const needsPostage = items.some((i) => i.fulfillmentType === "physical" && i.quantity > 0);
  return needsPostage ? SHIPPING_FLAT_SEN[region] : 0;
}
