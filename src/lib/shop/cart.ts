import type { CartLine, ShippingRegion, ShopProduct } from "./types";

export const CART_STORAGE_KEY = "khaispace:cart:v1";
export const MAX_LINES = 20;
export const MAX_QTY = 20;

/** Display-only copy of functions/_lib/shipping.ts (a test keeps them equal). The server decides the real amount. */
export const SHIPPING_FLAT_SEN: Record<ShippingRegion, number> = { peninsular: 800, east_malaysia: 1500 };

export function formatRM(sen: number): string {
  const value = (sen / 100).toFixed(2);
  return `RM${value.endsWith(".00") ? value.slice(0, -3) : value}`;
}

export function lineKey(productId: string, options: Record<string, string>, customText: string | null): string {
  const opts = Object.keys(options)
    .sort()
    .map((k) => `${k}=${options[k]}`)
    .join("&");
  return `${productId}|${opts}|${(customText ?? "").trim().toLowerCase()}`;
}

export function addLine(lines: CartLine[], input: Omit<CartLine, "key">): CartLine[] {
  const customText = input.customText?.trim() ? input.customText.trim() : null;
  const key = lineKey(input.productId, input.options, customText);
  const existing = lines.find((l) => l.key === key);
  if (existing) {
    return lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + input.quantity) } : l));
  }
  if (lines.length >= MAX_LINES) return lines;
  return [...lines, { ...input, customText, quantity: Math.min(MAX_QTY, Math.max(1, input.quantity)), key }];
}

export function setQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  if (!Number.isInteger(quantity) || quantity < 1) return lines.filter((l) => l.key !== key);
  return lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(MAX_QTY, quantity) } : l));
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((l) => l.key !== key);
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.quantity, 0);
}

/** Estimate only. Lines whose product is gone or not purchasable are skipped. */
export function estimateTotals(lines: CartLine[], products: ShopProduct[], region: ShippingRegion) {
  let subtotalSen = 0;
  let physical = false;
  for (const line of lines) {
    const product = products.find((p) => p.id === line.productId);
    if (!product || !product.checkout || product.pricing.amountSen === null) continue;
    subtotalSen += product.pricing.amountSen * line.quantity;
    if (product.fulfillmentType === "physical") physical = true;
  }
  const shippingSen = physical ? SHIPPING_FLAT_SEN[region] : 0;
  return { subtotalSen, shippingSen, amountSen: subtotalSen + shippingSen };
}

/** Parses stored JSON defensively: anything malformed is dropped. */
export function parseStoredCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const out: CartLine[] = [];
    for (const row of data.slice(0, MAX_LINES)) {
      if (!row || typeof row !== "object") continue;
      const r = row as Record<string, unknown>;
      if (typeof r.productId !== "string" || !Number.isInteger(r.quantity)) continue;
      const q = r.quantity as number;
      if (q < 1 || q > MAX_QTY) continue;
      const options: Record<string, string> = {};
      if (r.options && typeof r.options === "object") {
        for (const [k, v] of Object.entries(r.options as Record<string, unknown>)) {
          if (typeof v === "string") options[k] = v;
        }
      }
      const customText = typeof r.customText === "string" && r.customText.trim() ? r.customText.trim() : null;
      out.push({ key: lineKey(r.productId, options, customText), productId: r.productId, quantity: q, options, customText });
    }
    return out;
  } catch {
    return [];
  }
}

/** Only follow payment redirects to Billplz hosts over https. */
export function isTrustedBillplzUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && (u.hostname === "billplz.com" || u.hostname.endsWith(".billplz.com") || u.hostname === "billplz-sandbox.com" || u.hostname.endsWith(".billplz-sandbox.com"));
  } catch {
    return false;
  }
}
