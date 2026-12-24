/* eslint-disable @typescript-eslint/no-explicit-any -- test fixtures read loosely-typed JSON/SQL rows */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";

import { MAX_BODY_BYTES, normalizePhone } from "../functions/_lib/checkout.ts";
import { createPaymentAdapter } from "../functions/_lib/payments/index.ts";
import { MockPaymentAdapter } from "../functions/_lib/payments/mock.ts";
import { calculateShippingSen } from "../functions/_lib/shipping.ts";
import { API_KEY, SITE, checkout, newCtx, validBody } from "./helpers/shop.ts";

const issueCodes = (json: Record<string, any>) =>
  (json.issues as { field: string; code: string }[]).map((i) => `${i.field}:${i.code}`);

test("calculateShippingSen: flat RM8 / RM15 per order, 0 without physical items", () => {
  const phys = [{ fulfillmentType: "physical" as const, quantity: 3 }];
  assert.equal(calculateShippingSen(phys, "peninsular"), 800);
  assert.equal(calculateShippingSen(phys, "east_malaysia"), 1500);
  assert.equal(calculateShippingSen([{ fulfillmentType: "service", quantity: 1 }], "peninsular"), 0);
  assert.equal(calculateShippingSen([], "east_malaysia"), 0);
});

test("normalizePhone makes Malaysian numbers +60 and rejects junk", () => {
  assert.equal(normalizePhone("012-345 6789"), "+60123456789");
  assert.equal(normalizePhone("60123456789"), "+60123456789");
  assert.equal(normalizePhone("+6561234567"), "+6561234567");
  assert.equal(normalizePhone("abc"), null);
  assert.equal(normalizePhone("12345"), null);
});

test("checkout prices everything on the server and ignores client prices", async () => {
  const ctx = newCtx();
  const body = validBody({
    amountSen: 1, totalSen: 1, shippingSen: 0,
    items: [
      { productId: "SKU01", quantity: 2, unitPriceSen: 1, priceSen: 1,
        options: { style: "slide", base_colour: "blue", text_colour: "yellow" }, customText: "Aiman" },
      { productId: "sku04", quantity: 1 },
    ],
    shippingRegion: "east_malaysia",
  });
  const { res, json } = await checkout(ctx, body);
  assert.equal(res.status, 201);
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  assert.equal(json.subtotalSen, 2 * 2500 + 3500);
  assert.equal(json.shippingSen, 1500);
  assert.equal(json.amountSen, 10000);
  assert.equal(json.billplz_url, "https://www.billplz-sandbox.com/bills/bill_1");
  assert.equal(json.mock, undefined);
  assert.match(json.orderNumber, /^KS-\d{6}-[0-9A-Z]{6}$/);
  assert.ok(String(json.statusUrl).startsWith(`${SITE}/order-status?order=${json.orderNumber}&t=`));

  const bill = ctx.billRequests[0]!;
  assert.equal(bill.get("amount"), "10000");
  assert.equal(bill.get("callback_url"), `${SITE}/api/webhooks/billplz`);
  assert.equal(bill.get("email"), "aiman@example.com");
  assert.equal(bill.get("mobile"), "+60123456789");

  const order = ctx.sqlite.prepare("SELECT * FROM orders").get() as Record<string, any>;
  assert.equal(order.payment_status, "pending_payment");
  assert.equal(order.amount_sen, 10000);
  assert.equal(order.shipping_region, "east_malaysia");
  assert.equal(order.shipping_discount_sen, 0);
  assert.equal(order.payment_bill_id, "bill_1");
  assert.equal(order.customer_phone, "+60123456789");
  // Only the hash of the token is stored.
  assert.equal(order.status_token_hash, createHash("sha256").update(json.statusToken).digest("hex"));
  assert.ok(!JSON.stringify(order).includes(json.statusToken));

  const items = ctx.sqlite.prepare("SELECT * FROM order_items ORDER BY line_no").all() as Record<string, any>[];
  assert.equal(items.length, 2);
  assert.equal(items[0]!.unit_price_sen, 2500);
  assert.equal(items[0]!.line_total_sen, 5000);
  assert.equal(items[0]!.custom_text, "Aiman");
  assert.equal(items[0]!.item_title, "Papan Tanda Nama Meja 3D Custom");
  assert.equal(JSON.parse(items[0]!.variant_json).base_colour.value, "blue");
  assert.equal(items[1]!.custom_text, null);

  const events = ctx.sqlite.prepare("SELECT event_type, signature_valid FROM payment_events").all() as Record<string, any>[];
  assert.deepEqual(events.map((e) => ({ ...e })), [{ event_type: "bill_created", signature_valid: 1 }]);
});

test("checkout rejects bad options, custom text and non-purchasable items", async () => {
  const ctx = newCtx();
  const item = (over: Record<string, unknown>) => ({
    productId: "sku01", quantity: 1,
    options: { style: "wedge", base_colour: "black", text_colour: "white" }, customText: "Aiman", ...over,
  });
  const cases: [string, Record<string, unknown>, string][] = [
    ["missing option", item({ options: { style: "wedge", base_colour: "black" } }), "items[0].options.text_colour:required"],
    ["bad option value", item({ options: { style: "wedge", base_colour: "pink", text_colour: "white" } }), "items[0].options.base_colour:invalid_option"],
    ["extra option", item({ options: { style: "wedge", base_colour: "black", text_colour: "white", glow: "yes" } }), "items[0].options.glow:unknown_option"],
    ["same colour", item({ options: { style: "wedge", base_colour: "red", text_colour: "red" } }), "items[0].options.text_colour:colour_clash"],
    ["no custom text", item({ customText: null }), "items[0].customText:required"],
    ["text too long", item({ customText: "x".repeat(31) }), "items[0].customText:too_long"],
    ["text not allowed", { productId: "sku04", quantity: 1, customText: "hi" }, "items[0].customText:not_allowed"],
    ["quote service", { productId: "sku07", quantity: 1 }, "items[0].productId:not_purchasable"],
    ["unknown product", { productId: "sku99", quantity: 1 }, "items[0].productId:unknown_product"],
    ["zero qty", item({ quantity: 0 }), "items[0].quantity:invalid"],
    ["fraction qty", item({ quantity: 1.5 }), "items[0].quantity:invalid"],
  ];
  for (const [label, line, expected] of cases) {
    const { res, json } = await checkout(ctx, validBody({ items: [line] }));
    assert.equal(res.status, 400, label);
    assert.ok(issueCodes(json).includes(expected), `${label}: ${issueCodes(json).join(",")}`);
  }
  assert.equal((ctx.sqlite.prepare("SELECT count(*) AS n FROM orders").get() as { n: number }).n, 0);
  assert.equal(ctx.billRequests.length, 0);
});

test("checkout rejects invalid customer data, region and an inactive product", async () => {
  const ctx = newCtx();
  const bad = [
    validBody({ customer: { name: "A", email: "aiman@example.com", phone: "0123456789" } }),
    validBody({ customer: { name: "Aiman", email: "not-an-email", phone: "0123456789" } }),
    validBody({ customer: { name: "Aiman", email: "a@b.co", phone: "abc" } }),
    validBody({ shippingRegion: "mars" }),
    validBody({ shippingAddress: "short" }),
    validBody({ items: [] }),
    validBody({ items: "nope" }),
  ];
  for (const b of bad) assert.equal((await checkout(ctx, b)).res.status, 400);
  ctx.sqlite.exec("UPDATE products SET is_active = 0 WHERE id = 'sku04'");
  const inactive = await checkout(ctx, validBody({ items: [{ productId: "sku04", quantity: 1 }] }));
  assert.equal(inactive.res.status, 400);
  assert.ok(issueCodes(inactive.json).includes("items[0].productId:unknown_product"));
});

test("checkout guards: origin, content type, JSON and body size", async () => {
  const ctx = newCtx();
  assert.equal((await checkout(ctx, validBody(), { Origin: "https://evil.example" })).res.status, 403);
  assert.equal((await checkout(ctx, validBody(), { Origin: SITE })).res.status, 201);
  assert.equal((await checkout(ctx, validBody(), { "Content-Type": "text/plain" })).res.status, 415);
  assert.equal((await checkout(ctx, "{not json")).res.status, 400);
  assert.equal((await checkout(ctx, JSON.stringify({ pad: "x".repeat(MAX_BODY_BYTES) }))).res.status, 413);
});

test("checkout closes the order when Billplz fails and never leaks the API key", async () => {
  const ctx = newCtx(async () => ({ ok: false, status: 500, text: async () => `boom ${API_KEY}` }));
  const { res, json } = await checkout(ctx, validBody());
  assert.equal(res.status, 502);
  assert.equal(json.error, "payment_unavailable");
  assert.ok(!JSON.stringify(json).includes(API_KEY));
  const order = ctx.sqlite.prepare("SELECT payment_status, needs_review, review_reason, payment_bill_id FROM orders").get() as Record<string, any>;
  assert.equal(order.payment_status, "failed");
  assert.equal(order.needs_review, 1);
  assert.equal(order.review_reason, "bill_creation_failed");
  assert.equal(order.payment_bill_id, null);
});

test("mock provider: only on http://localhost, flagged in the response, bill is fake", async () => {
  assert.throws(() => createPaymentAdapter({ PAYMENT_PROVIDER: "mock", SITE_BASE_URL: "https://khaispace.com" }), /localhost/);
  assert.throws(() => createPaymentAdapter({ PAYMENT_PROVIDER: "mock" }), /localhost/);
  const adapter = createPaymentAdapter({ PAYMENT_PROVIDER: "mock", SITE_BASE_URL: "http://localhost:8788" });
  assert.ok(adapter instanceof MockPaymentAdapter);
  const ctx = newCtx();
  const { handleCheckout } = await import("../functions/_lib/checkout.ts");
  const { checkoutRequest } = await import("./helpers/shop.ts");
  const res = await handleCheckout(checkoutRequest(validBody()), { db: ctx.db, adapter, siteBaseUrl: SITE });
  const json = (await res.json()) as Record<string, any>;
  assert.equal(res.status, 201);
  assert.equal(json.mock, true);
  assert.ok(String(json.billplz_url).startsWith("https://mock.invalid/"));
});
