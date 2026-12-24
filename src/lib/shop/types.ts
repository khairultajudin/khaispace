export type ShopLocale = "en" | "ms";
export type ShippingRegion = "peninsular" | "east_malaysia";

export interface ShopOption {
  value: string;
  labelMs: string;
  labelEn: string;
  swatch: string | null;
}

export interface ShopOptionGroup {
  key: string;
  labelMs: string;
  labelEn: string;
  options: ShopOption[];
}

export interface ShopProduct {
  id: string;
  sku: string;
  slug: string;
  name: { ms: string; en: string };
  category: string;
  fulfillmentType: "physical" | "digital" | "service";
  pricing: { mode: "fixed" | "per_gram_quote"; amountSen: number | null; unit: "item" | "gram"; currency: "MYR" };
  image: string | null;
  images: string[];
  options: ShopOptionGroup[];
  customTextMax: number;
  checkout: boolean;
  cta: { type: "whatsapp"; urlMs: string; urlEn: string } | null;
}

/** A cart line holds only choices. Prices always come from the server. */
export interface CartLine {
  key: string;
  productId: string;
  quantity: number;
  options: Record<string, string>;
  customText: string | null;
}

export interface OrderStatusItem {
  title: string;
  quantity: number;
  unitPriceSen: number;
  lineTotalSen: number;
  variant: Record<string, { group_ms: string; group_en: string; value: string; ms: string; en: string }> | null;
  customText: string | null;
}

export interface OrderStatusView {
  orderNumber: string;
  status: "pending_payment" | "paid" | "failed" | "cancelled" | "awaiting_quote";
  subtotalSen: number;
  shippingSen: number;
  amountSen: number;
  shippingRegion: ShippingRegion | null;
  locale: ShopLocale;
  paidAt: string | null;
  createdAt: string;
  items: OrderStatusItem[];
}
