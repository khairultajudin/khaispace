import type { CartLine, OrderStatusView, ShippingRegion, ShopLocale, ShopProduct } from "./types";

export async function fetchProducts(signal?: AbortSignal): Promise<ShopProduct[]> {
  const res = await fetch("/api/products", { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`catalog_${res.status}`);
  const data = (await res.json()) as { products?: ShopProduct[] };
  return Array.isArray(data.products) ? data.products : [];
}

export interface CheckoutInput {
  locale: ShopLocale;
  customer: { name: string; email: string; phone: string };
  shippingRegion: ShippingRegion;
  shippingAddress: string;
  lines: CartLine[];
}

export interface CheckoutIssue {
  field: string;
  code: string;
}

export type CheckoutResult =
  | { ok: true; orderNumber: string; statusUrl: string; billplzUrl: string; amountSen: number; mock: boolean }
  | { ok: false; kind: "validation"; issues: CheckoutIssue[] }
  | { ok: false; kind: "unavailable" | "network" | "error" };

export async function submitCheckout(input: CheckoutInput): Promise<CheckoutResult> {
  let res: Response;
  try {
    res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        locale: input.locale,
        customer: input.customer,
        shippingRegion: input.shippingRegion,
        shippingAddress: input.shippingAddress,
        items: input.lines.map((l) => ({
          productId: l.productId,
          quantity: l.quantity,
          options: l.options,
          customText: l.customText,
        })),
      }),
    });
  } catch {
    return { ok: false, kind: "network" };
  }
  let body: Record<string, unknown> = {};
  try {
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    /* non-JSON error body */
  }
  if (res.status === 201 && typeof body.orderNumber === "string") {
    return {
      ok: true,
      orderNumber: body.orderNumber,
      statusUrl: String(body.statusUrl ?? ""),
      billplzUrl: String(body.billplz_url ?? ""),
      amountSen: Number(body.amountSen ?? 0),
      mock: body.mock === true,
    };
  }
  if (res.status === 400 && Array.isArray(body.issues)) {
    return { ok: false, kind: "validation", issues: body.issues as CheckoutIssue[] };
  }
  if (res.status === 502 || res.status === 503) return { ok: false, kind: "unavailable" };
  return { ok: false, kind: "error" };
}

export type OrderFetch =
  | { state: "ok"; order: OrderStatusView }
  | { state: "not_found" }
  | { state: "error" };

export async function fetchOrder(orderNumber: string, token: string, signal?: AbortSignal): Promise<OrderFetch> {
  try {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}?t=${encodeURIComponent(token)}`, {
      signal,
      cache: "no-store",
    });
    if (res.status === 404) return { state: "not_found" };
    if (!res.ok) return { state: "error" };
    const data = (await res.json()) as { order?: OrderStatusView };
    return data.order ? { state: "ok", order: data.order } : { state: "error" };
  } catch {
    return { state: "error" };
  }
}
