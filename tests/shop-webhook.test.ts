/* eslint-disable @typescript-eslint/no-explicit-any -- test fixtures read loosely-typed JSON/SQL rows */
import assert from "node:assert/strict";
import test from "node:test";

import { handleBillplzWebhook, handleOrderStatus } from "../functions/_lib/orders.ts";
import { checkout, newCtx, paidFields, signedCallback, validBody, type Ctx } from "./helpers/shop.ts";

async function placeOrder(ctx: Ctx) {
  const { res, json } = await checkout(ctx, validBody({ items: [{ productId: "sku04", quantity: 2 }] }));
  assert.equal(res.status, 201);
  return json as { orderNumber: string; statusToken: string; amountSen: number };
}
const hook = (ctx: Ctx, req: Request) => handleBillplzWebhook(req, { db: ctx.db, adapter: ctx.adapter });
const order = (ctx: Ctx) => ctx.sqlite.prepare("SELECT * FROM orders").get() as Record<string, any>;
const eventCount = (ctx: Ctx, type: string) =>
  (ctx.sqlite.prepare("SELECT count(*) AS n FROM payment_events WHERE event_type = ?").get(type) as { n: number }).n;

test("paid callback marks the order paid; a repeat is a harmless duplicate", async () => {
  const ctx = newCtx();
  const o = await placeOrder(ctx); // 2 x 3500 + 800
  assert.equal(o.amountSen, 7800);
  const r1 = await hook(ctx, signedCallback(paidFields("bill_1", 7800)));
  assert.equal(r1.status, 200);
  assert.equal(order(ctx).payment_status, "paid");
  assert.ok(order(ctx).paid_at);
  const before = { ...order(ctx) };
  const r2 = await hook(ctx, signedCallback(paidFields("bill_1", 7800)));
  assert.equal(r2.status, 200);
  assert.equal(((await r2.json()) as any).duplicate, true);
  assert.deepEqual({ ...order(ctx) }, before);
  assert.equal(eventCount(ctx, "webhook_paid"), 1);
});

test("bad signature gives 401, logs a rejected event and changes nothing", async () => {
  const ctx = newCtx();
  await placeOrder(ctx);
  const res = await hook(ctx, signedCallback(paidFields("bill_1", 7800), "wrong-key"));
  assert.equal(res.status, 401);
  assert.equal(order(ctx).payment_status, "pending_payment");
  assert.equal(eventCount(ctx, "signature_rejected"), 1);
  const bad = await hook(ctx, new Request("https://x.test/api/webhooks/billplz", { method: "POST", body: "" }));
  assert.ok([400, 401].includes(bad.status));
});

test("amount mismatch is not marked paid and is flagged for review", async () => {
  const ctx = newCtx();
  await placeOrder(ctx);
  const res = await hook(ctx, signedCallback(paidFields("bill_1", 100)));
  assert.equal(res.status, 200);
  const o = order(ctx);
  assert.equal(o.payment_status, "pending_payment");
  assert.equal(o.needs_review, 1);
  assert.equal(eventCount(ctx, "amount_mismatch"), 1);
});

test("unknown bill is acknowledged and ignored", async () => {
  const ctx = newCtx();
  await placeOrder(ctx);
  const res = await hook(ctx, signedCallback(paidFields("bill_zzz", 7800)));
  assert.equal(res.status, 200);
  assert.equal(((await res.json()) as any).ignored, "unknown_bill");
  assert.equal(order(ctx).payment_status, "pending_payment");
});

test("state transitions: failed can still become paid, paid is never overwritten", async () => {
  const ctx = newCtx();
  await placeOrder(ctx);
  await hook(ctx, signedCallback(paidFields("bill_1", 7800, false)));
  assert.equal(order(ctx).payment_status, "failed");
  await hook(ctx, signedCallback(paidFields("bill_1", 7800, true)));
  assert.equal(order(ctx).payment_status, "paid");
  await hook(ctx, signedCallback(paidFields("bill_1", 7800, false)));
  assert.equal(order(ctx).payment_status, "paid");
});

test("order status needs the right number and token, and exposes no personal data", async () => {
  const ctx = newCtx();
  const o = await placeOrder(ctx);
  const ok = await handleOrderStatus(ctx.db, o.orderNumber, o.statusToken);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("Cache-Control"), "no-store");
  const text = await ok.text();
  const json = JSON.parse(text).order;
  assert.equal(json.status, "pending_payment");
  assert.equal(json.amountSen, 7800);
  assert.equal(json.shippingSen, 800);
  assert.equal(json.items[0].quantity, 2);
  assert.equal(json.items[0].lineTotalSen, 7000);
  for (const secret of ["example.com", "012", "+60", "Jalan Contoh", "Aiman"]) {
    assert.ok(!text.includes(secret), `leaked ${secret}`);
  }
  assert.equal((await handleOrderStatus(ctx.db, o.orderNumber, "wrong")).status, 404);
  assert.equal((await handleOrderStatus(ctx.db, o.orderNumber, "")).status, 404);
  assert.equal((await handleOrderStatus(ctx.db, "KS-000000-AAAAAA", o.statusToken)).status, 404);
  assert.equal((await handleOrderStatus(ctx.db, "bad", o.statusToken)).status, 404);
  await hook(ctx, signedCallback(paidFields("bill_1", 7800)));
  const paid = JSON.parse(await (await handleOrderStatus(ctx.db, o.orderNumber, o.statusToken)).text()).order;
  assert.equal(paid.status, "paid");
  assert.ok(paid.paidAt);
});
