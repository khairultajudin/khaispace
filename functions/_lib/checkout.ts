// POST /api/checkout logic (Tiket 5). Every amount is computed here from D1; the client sends only
// product ids, quantities, option choices and custom text. Runtime-neutral (see db.ts).

import { sha256Hex, newOrderNumber, randomToken } from "./crypto.ts";
import type { ShopDb } from "./db.ts";
import { PaymentProviderError, type PaymentAdapter } from "./payments/types.ts";
import { calculateShippingSen, isShippingRegion, type ShippingRegion } from "./shipping.ts";

export const MAX_BODY_BYTES = 32 * 1024;
export const MAX_LINES = 20;
export const MAX_QTY = 20;

export interface CheckoutItemInput {
  productId: string;
  quantity: number;
  options: Record<string, string>;
  customText: string | null;
}

export interface CheckoutInput {
  locale: "ms" | "en";
  customer: { name: string; email: string; phone: string };
  shippingRegion: ShippingRegion;
  shippingAddress: string;
  notes: string | null;
  items: CheckoutItemInput[];
}

export interface Issue {
  field: string;
  code: string;
}

type Parsed = { ok: true; value: CheckoutInput } | { ok: false; issues: Issue[] };

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PRODUCT_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;
const OPTION_KEY = /^[a-z][a-z0-9_]{0,31}$/;

const cp = (s: string) => Array.from(s).length;

function cleanText(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const t = raw.normalize("NFC").trim();
  return CONTROL.test(t) ? null : t;
}

/** Malaysian numbers become +60...; anything else must already be international (+<digits>). */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-()]/g, "");
  if (!/^\+?\d{9,15}$/.test(digits)) return null;
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("60")) return `+${digits}`;
  if (digits.startsWith("0")) return `+60${digits.slice(1)}`;
  return null;
}

export function parseCheckoutBody(body: unknown): Parsed {
  const issues: Issue[] = [];
  const add = (field: string, code: string) => issues.push({ field, code });
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, issues: [{ field: "body", code: "invalid" }] };
  }
  const b = body as Record<string, unknown>;

  const locale = b.locale === "en" ? "en" : "ms";

  const c = typeof b.customer === "object" && b.customer !== null ? (b.customer as Record<string, unknown>) : {};
  const name = cleanText(c.name);
  if (name === null || cp(name) < 2 || cp(name) > 120) add("customer.name", "invalid");
  const email = cleanText(c.email)?.toLowerCase() ?? null;
  if (email === null || email.length > 254 || !EMAIL.test(email)) add("customer.email", "invalid");
  const phoneRaw = cleanText(c.phone);
  const phone = phoneRaw === null ? null : normalizePhone(phoneRaw);
  if (phone === null) add("customer.phone", "invalid");

  if (!isShippingRegion(b.shippingRegion)) add("shippingRegion", "invalid");

  const addressRaw = typeof b.shippingAddress === "string" ? b.shippingAddress.normalize("NFC").trim() : null;
  if (addressRaw === null || cp(addressRaw) < 10 || cp(addressRaw) > 500 || CONTROL.test(addressRaw.replace(/[\r\n]/g, " "))) {
    add("shippingAddress", "invalid");
  }

  let notes: string | null = null;
  if (b.notes !== undefined && b.notes !== null && b.notes !== "") {
    const n = typeof b.notes === "string" ? b.notes.normalize("NFC").trim() : null;
    if (n === null || cp(n) > 500 || CONTROL.test(n.replace(/[\r\n]/g, " "))) add("notes", "invalid");
    else notes = n || null;
  }

  const items: CheckoutItemInput[] = [];
  if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > MAX_LINES) {
    add("items", "invalid");
  } else {
    b.items.forEach((raw, i) => {
      const f = `items[${i}]`;
      const it = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
      const productId = typeof it.productId === "string" ? it.productId.trim().toLowerCase() : "";
      if (!PRODUCT_ID.test(productId)) add(`${f}.productId`, "invalid");
      const q = it.quantity;
      if (typeof q !== "number" || !Number.isInteger(q) || q < 1 || q > MAX_QTY) add(`${f}.quantity`, "invalid");
      const options: Record<string, string> = {};
      if (it.options !== undefined && it.options !== null) {
        if (typeof it.options !== "object" || Array.isArray(it.options)) add(`${f}.options`, "invalid");
        else {
          for (const [k, v] of Object.entries(it.options as Record<string, unknown>)) {
            if (!OPTION_KEY.test(k) || typeof v !== "string" || v.length > 32) add(`${f}.options.${k.slice(0, 32)}`, "invalid");
            else options[k] = v;
          }
        }
      }
      let customText: string | null = null;
      if (it.customText !== undefined && it.customText !== null && it.customText !== "") {
        const t = cleanText(it.customText);
        if (t === null) add(`${f}.customText`, "invalid");
        else customText = t || null;
      }
      items.push({ productId, quantity: typeof q === "number" ? q : 0, options, customText });
    });
  }

  if (issues.length > 0 || !name || !email || !phone || !addressRaw || !isShippingRegion(b.shippingRegion)) {
    return { ok: false, issues };
  }
  return {
    ok: true,
    value: {
      locale,
      customer: { name, email, phone },
      shippingRegion: b.shippingRegion,
      shippingAddress: addressRaw,
      notes,
      items,
    },
  };
}

interface DbProduct {
  id: string;
  name_ms: string;
  name_en: string;
  fulfillment_type: "physical" | "digital" | "service";
  base_price_sen: number | null;
  pricing_mode: string;
  variants_json: string;
  custom_text_max: number;
}

interface Group {
  key: string;
  labelMs: string;
  labelEn: string;
  options: { value: string; labelMs: string; labelEn: string }[];
}

function groupsOf(json: string): Group[] {
  try {
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((g): Group[] => {
      const r = g as Record<string, unknown>;
      if (!r || typeof r.key !== "string" || !Array.isArray(r.options)) return [];
      return [{
        key: r.key,
        labelMs: String(r.label_ms ?? r.key),
        labelEn: String(r.label_en ?? r.key),
        options: (r.options as Record<string, unknown>[]).flatMap((o) =>
          o && typeof o.value === "string"
            ? [{ value: o.value, labelMs: String(o.label_ms ?? o.value), labelEn: String(o.label_en ?? o.value) }]
            : [],
        ),
      }];
    });
  } catch {
    return [];
  }
}

export interface PricedLine {
  productId: string;
  title: string;
  fulfillmentType: "physical" | "digital" | "service";
  variantJson: string;
  quantity: number;
  unitPriceSen: number;
  lineTotalSen: number;
  customText: string | null;
}

export type Priced =
  | { ok: true; lines: PricedLine[]; subtotalSen: number; shippingSen: number; amountSen: number }
  | { ok: false; issues: Issue[] };

export async function priceCart(db: ShopDb, input: CheckoutInput): Promise<Priced> {
  const ids = [...new Set(input.items.map((i) => i.productId))];
  const { results } = await db
    .prepare(
      `SELECT id, name_ms, name_en, fulfillment_type, base_price_sen, pricing_mode, variants_json, custom_text_max
       FROM products WHERE is_active = 1 AND id IN (${ids.map((_, i) => `?${i + 1}`).join(",")})`,
    )
    .bind(...ids)
    .all<DbProduct>();
  const byId = new Map(results.map((p) => [p.id, p]));

  const issues: Issue[] = [];
  const lines: PricedLine[] = [];
  input.items.forEach((item, i) => {
    const f = `items[${i}]`;
    const p = byId.get(item.productId);
    if (!p) return void issues.push({ field: `${f}.productId`, code: "unknown_product" });
    // Quote-only services and per-gram items are never charged through checkout.
    if (p.pricing_mode !== "fixed" || p.fulfillment_type !== "physical" || p.base_price_sen === null || p.base_price_sen <= 0) {
      return void issues.push({ field: `${f}.productId`, code: "not_purchasable" });
    }

    const groups = groupsOf(p.variants_json);
    const snapshot: Record<string, { group_ms: string; group_en: string; value: string; ms: string; en: string }> = {};
    for (const g of groups) {
      const chosen = item.options[g.key];
      const opt = g.options.find((o) => o.value === chosen);
      if (!opt) issues.push({ field: `${f}.options.${g.key}`, code: chosen === undefined ? "required" : "invalid_option" });
      else snapshot[g.key] = { group_ms: g.labelMs, group_en: g.labelEn, value: opt.value, ms: opt.labelMs, en: opt.labelEn };
    }
    for (const k of Object.keys(item.options)) {
      if (!groups.some((g) => g.key === k)) issues.push({ field: `${f}.options.${k}`, code: "unknown_option" });
    }
    const base = snapshot.base_colour;
    const text = snapshot.text_colour;
    if (base && text && base.value === text.value) issues.push({ field: `${f}.options.text_colour`, code: "colour_clash" });

    const max = p.custom_text_max;
    if (max > 0) {
      if (item.customText === null) issues.push({ field: `${f}.customText`, code: "required" });
      else if (cp(item.customText) > max) issues.push({ field: `${f}.customText`, code: "too_long" });
    } else if (item.customText !== null) {
      issues.push({ field: `${f}.customText`, code: "not_allowed" });
    }

    const variantJson = JSON.stringify(snapshot);
    if (variantJson.length > 1000) issues.push({ field: `${f}.options`, code: "too_large" });
    lines.push({
      productId: p.id,
      title: (input.locale === "en" ? p.name_en : p.name_ms).slice(0, 160),
      fulfillmentType: p.fulfillment_type,
      variantJson,
      quantity: item.quantity,
      unitPriceSen: p.base_price_sen,
      lineTotalSen: p.base_price_sen * item.quantity,
      customText: item.customText,
    });
  });
  if (issues.length > 0) return { ok: false, issues };

  const subtotalSen = lines.reduce((n, l) => n + l.lineTotalSen, 0);
  const shippingSen = calculateShippingSen(lines, input.shippingRegion);
  return { ok: true, lines, subtotalSen, shippingSen, amountSen: subtotalSen + shippingSen };
}

export interface CheckoutDeps {
  db: ShopDb;
  adapter: PaymentAdapter;
  siteBaseUrl: string;
  now?: () => Date;
}

const NO_STORE = { "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });

function isUnique(e: unknown): boolean {
  return e instanceof Error && /UNIQUE|constraint/i.test(e.message);
}

export async function handleCheckout(request: Request, deps: CheckoutDeps): Promise<Response> {
  const { db, adapter } = deps;
  const siteBaseUrl = deps.siteBaseUrl.replace(/\/+$/, "");

  const origin = request.headers.get("Origin");
  if (origin !== null && origin !== new URL(request.url).origin) return json({ error: "forbidden_origin" }, 403);
  if (!(request.headers.get("Content-Type") ?? "").toLowerCase().startsWith("application/json")) {
    return json({ error: "unsupported_media_type" }, 415);
  }
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return json({ error: "payload_too_large" }, 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const parsed = parseCheckoutBody(body);
  if (!parsed.ok) return json({ error: "validation_failed", issues: parsed.issues }, 400);
  const input = parsed.value;

  let priced: Priced;
  try {
    priced = await priceCart(db, input);
  } catch {
    return json({ error: "service_unavailable" }, 503);
  }
  if (!priced.ok) return json({ error: "validation_failed", issues: priced.issues }, 400);

  const now = (deps.now ?? (() => new Date()))();
  const statusToken = randomToken();
  const tokenHash = await sha256Hex(statusToken);
  const orderId = crypto.randomUUID();

  let orderNumber = "";
  let created = false;
  for (let attempt = 0; attempt < 3 && !created; attempt++) {
    orderNumber = newOrderNumber(now);
    const statements = [
      db
        .prepare(
          `INSERT INTO orders (id, order_number, status_token_hash, order_type, locale, subtotal_sen, shipping_sen, shipping_discount_sen,
             amount_sen, customer_name, customer_email, customer_phone, requires_shipping, shipping_address, shipping_region, notes,
             payment_status, payment_provider)
           VALUES (?1, ?2, ?3, 'cart', ?4, ?5, ?6, 0, ?7, ?8, ?9, ?10, 1, ?11, ?12, ?13, 'pending_payment', ?14)`,
        )
        .bind(orderId, orderNumber, tokenHash, input.locale, priced.subtotalSen, priced.shippingSen, priced.amountSen,
          input.customer.name, input.customer.email, input.customer.phone, input.shippingAddress, input.shippingRegion,
          input.notes, adapter.provider),
      ...priced.lines.map((l, idx) =>
        db
          .prepare(
            `INSERT INTO order_items (order_id, line_no, product_id, item_title, fulfillment_type, variant_json, quantity,
               unit_price_sen, line_total_sen, custom_text)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`,
          )
          .bind(orderId, idx + 1, l.productId, l.title, l.fulfillmentType, l.variantJson, l.quantity, l.unitPriceSen,
            l.lineTotalSen, l.customText),
      ),
    ];
    try {
      await db.batch(statements);
      created = true;
    } catch (e) {
      if (!isUnique(e) || attempt === 2) return json({ error: "service_unavailable" }, 503);
    }
  }

  const statusUrl = `${siteBaseUrl}/order-status?order=${encodeURIComponent(orderNumber)}&t=${encodeURIComponent(statusToken)}`;
  try {
    const bill = await adapter.createBill({
      orderId,
      orderNumber,
      amountSen: priced.amountSen,
      currency: "MYR",
      customerName: input.customer.name,
      customerEmail: input.customer.email,
      customerPhone: input.customer.phone,
      description: `Pesanan ${orderNumber}`,
      callbackUrl: `${siteBaseUrl}/api/webhooks/billplz`,
      redirectUrl: statusUrl,
    });
    let raw = JSON.stringify(bill.rawResponse);
    if (raw.length > 16000) raw = JSON.stringify({ truncated: true, id: bill.billId });
    await db.batch([
      db
        .prepare(`UPDATE orders SET payment_bill_id = ?1, payment_url = ?2, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?3`)
        .bind(bill.billId, bill.paymentUrl, orderId),
      db
        .prepare(
          `INSERT INTO payment_events (id, order_id, provider, provider_bill_id, event_key, event_type, signature_valid, amount_sen, raw_payload_json)
           VALUES (?1, ?2, ?3, ?4, ?5, 'bill_created', 1, ?6, ?7)`,
        )
        .bind(crypto.randomUUID(), orderId, bill.provider, bill.billId, `${bill.provider}:${bill.billId}:bill_created`, priced.amountSen, raw),
    ]);
    return json(
      {
        orderNumber,
        statusToken,
        statusUrl,
        billplz_url: bill.paymentUrl,
        subtotalSen: priced.subtotalSen,
        shippingSen: priced.shippingSen,
        amountSen: priced.amountSen,
        ...(adapter.mock ? { mock: true } : {}),
      },
      201,
    );
  } catch (e) {
    // The order exists but has no payable bill: close it so it can never be paid by accident.
    await db
      .prepare(
        `UPDATE orders SET payment_status = 'failed', needs_review = 1, review_reason = 'bill_creation_failed',
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?1 AND payment_status = 'pending_payment'`,
      )
      .bind(orderId)
      .run()
      .catch(() => undefined);
    const upstream = e instanceof PaymentProviderError;
    return json({ error: upstream ? "payment_unavailable" : "service_unavailable", orderNumber }, upstream ? 502 : 500);
  }
}
