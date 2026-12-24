// Billplz webhook and order status (Tiket 6). Runtime-neutral (see db.ts).

import { sha256Hex } from "./crypto.ts";
import type { ShopDb } from "./db.ts";
import type { PaymentAdapter } from "./payments/types.ts";

const NO_STORE = { "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });

const MAX_WEBHOOK_BYTES = 16 * 1024;
const MAX_RAW_JSON = 16000;

function rawJson(payload: Record<string, string>): string {
  const s = JSON.stringify(payload);
  return s.length <= MAX_RAW_JSON ? s : JSON.stringify({ truncated: true, keys: Object.keys(payload).length });
}

interface OrderRow {
  id: string;
  amount_sen: number;
  payment_status: string;
}

/**
 * POST /api/webhooks/billplz. Always answers 200 for authentic callbacks (Billplz retries anything else),
 * 401 for a bad or missing signature, 400 for a malformed body. Idempotent through payment_events.event_key.
 */
export async function handleBillplzWebhook(request: Request, deps: { db: ShopDb; adapter: PaymentAdapter }): Promise<Response> {
  const { db, adapter } = deps;
  const declared = Number(request.headers.get("Content-Length") ?? "0");
  if (Number.isFinite(declared) && declared > MAX_WEBHOOK_BYTES) return json({ error: "payload_too_large" }, 413);

  const result = await adapter.verifyCallback(request);

  if (!result.ok) {
    const key = `${result.provider}:rejected:${crypto.randomUUID()}`;
    await db
      .prepare(
        `INSERT INTO payment_events (id, order_id, provider, provider_bill_id, event_key, event_type, signature_valid, amount_sen, raw_payload_json)
         VALUES (?1, NULL, ?2, NULL, ?3, 'signature_rejected', 0, NULL, ?4)`,
      )
      .bind(crypto.randomUUID(), result.provider, key, rawJson({ reason: result.reason, ...redact(result.rawPayload) }))
      .run()
      .catch(() => undefined);
    return json({ error: result.reason }, result.reason === "malformed_payload" ? 400 : 401);
  }

  const order = await db
    .prepare(`SELECT id, amount_sen, payment_status FROM orders WHERE payment_provider = ?1 AND payment_bill_id = ?2`)
    .bind(result.provider, result.billId)
    .first<OrderRow>();

  const amountMismatch = result.outcome === "paid" && order !== null && result.amountSen !== order.amount_sen;
  const eventType = amountMismatch ? "amount_mismatch" : result.outcome === "paid" ? "webhook_paid" : "webhook_failed";
  const insertEvent = db
    .prepare(
      `INSERT INTO payment_events (id, order_id, provider, provider_bill_id, event_key, event_type, signature_valid, amount_sen, raw_payload_json)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7, ?8) ON CONFLICT (event_key) DO NOTHING`,
    )
    .bind(crypto.randomUUID(), order?.id ?? null, result.provider, result.billId, result.eventKey, eventType, result.amountSen, rawJson(result.rawPayload));

  if (!order) {
    const [ev] = await db.batch([insertEvent]);
    return json({ ok: true, ignored: "unknown_bill", duplicate: ev?.meta.changes === 0 });
  }

  // The state change and the event insert run in one transaction, and the update is skipped when the
  // event already exists, so a repeated webhook can never change an order twice.
  const guard = `NOT EXISTS (SELECT 1 FROM payment_events WHERE event_key = ?1)`;
  let update;
  if (amountMismatch) {
    update = db
      .prepare(
        `UPDATE orders SET needs_review = 1, review_reason = 'amount_mismatch', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
         WHERE id = ?2 AND ${guard}`,
      )
      .bind(result.eventKey, order.id);
  } else if (result.outcome === "paid") {
    update = db
      .prepare(
        `UPDATE orders SET payment_status = 'paid', paid_at = ?3, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
         WHERE id = ?2 AND payment_status IN ('pending_payment', 'failed') AND ${guard}`,
      )
      .bind(result.eventKey, order.id, result.paidAt ?? new Date().toISOString());
  } else {
    update = db
      .prepare(
        `UPDATE orders SET payment_status = 'failed', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
         WHERE id = ?2 AND payment_status = 'pending_payment' AND ${guard}`,
      )
      .bind(result.eventKey, order.id);
  }
  const [upd, ev] = await db.batch([update, insertEvent]);
  const duplicate = ev?.meta.changes === 0;
  return json({ ok: true, duplicate, changed: !duplicate && (upd?.meta.changes ?? 0) > 0 });
}

function redact(payload: Record<string, string>): Record<string, string> {
  // Keep field names for debugging; drop the signature and cap each value.
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(payload)) {
    if (k === "x_signature" || k === "billplz[x_signature]") continue;
    out[k.slice(0, 64)] = v.slice(0, 200);
  }
  return out;
}

const ORDER_NUMBER = /^KS-\d{6}-[0-9A-Z]{6}$/;
const TOKEN = /^[A-Za-z0-9_-]{20,64}$/;

interface StatusRow {
  id: string;
  order_number: string;
  payment_status: string;
  subtotal_sen: number | null;
  shipping_sen: number;
  amount_sen: number | null;
  shipping_region: string | null;
  locale: string;
  paid_at: string | null;
  created_at: string;
}

interface ItemRow {
  item_title: string;
  quantity: number;
  unit_price_sen: number;
  line_total_sen: number;
  variant_json: string;
  custom_text: string | null;
}

/** GET /api/orders/:orderNumber?t=<statusToken>. Wrong number or token both answer 404. No personal data is returned. */
export async function handleOrderStatus(db: ShopDb, orderNumber: string | undefined, token: string | null): Promise<Response> {
  const number = (orderNumber ?? "").trim().toUpperCase();
  if (!ORDER_NUMBER.test(number) || token === null || !TOKEN.test(token)) return json({ error: "not_found" }, 404);
  try {
    const hash = await sha256Hex(token);
    const order = await db
      .prepare(
        `SELECT id, order_number, payment_status, subtotal_sen, shipping_sen, amount_sen, shipping_region, locale, paid_at, created_at
         FROM orders WHERE order_number = ?1 AND status_token_hash = ?2`,
      )
      .bind(number, hash)
      .first<StatusRow>();
    if (!order) return json({ error: "not_found" }, 404);
    const { results } = await db
      .prepare(
        `SELECT item_title, quantity, unit_price_sen, line_total_sen, variant_json, custom_text
         FROM order_items WHERE order_id = ?1 ORDER BY line_no`,
      )
      .bind(order.id)
      .all<ItemRow>();
    return json({
      order: {
        orderNumber: order.order_number,
        status: order.payment_status,
        subtotalSen: order.subtotal_sen,
        shippingSen: order.shipping_sen,
        amountSen: order.amount_sen,
        shippingRegion: order.shipping_region,
        locale: order.locale,
        paidAt: order.paid_at,
        createdAt: order.created_at,
        items: results.map((r) => ({
          title: r.item_title,
          quantity: r.quantity,
          unitPriceSen: r.unit_price_sen,
          lineTotalSen: r.line_total_sen,
          variant: safeObject(r.variant_json),
          customText: r.custom_text,
        })),
      },
    });
  } catch {
    return json({ error: "service_unavailable" }, 503);
  }
}

function safeObject(text: string): Record<string, unknown> {
  try {
    const v: unknown = JSON.parse(text);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
