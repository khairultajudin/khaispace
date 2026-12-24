import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { SHIPPING_FLAT_SEN as SERVER_SHIPPING } from "../functions/_lib/shipping.ts";
import { shopEn, shopMs } from "@/i18n/dictionaries/shop";
import { addLine, estimateTotals, formatRM, isTrustedBillplzUrl, lineKey, parseStoredCart, removeLine, setQuantity, SHIPPING_FLAT_SEN } from "@/lib/shop/cart";
import type { ShopProduct } from "@/lib/shop/types";

const product = (over: Partial<ShopProduct> = {}): ShopProduct => ({
  id: "sku04", sku: "SKU04", slug: "x", name: { ms: "a", en: "b" }, category: "c", fulfillmentType: "physical",
  pricing: { mode: "fixed", amountSen: 3500, unit: "item", currency: "MYR" }, image: null, images: [], options: [],
  customTextMax: 0, checkout: true, cta: null, ...over,
});

test("client shipping display matches the server constants", () => {
  assert.deepEqual(SHIPPING_FLAT_SEN, { ...SERVER_SHIPPING });
});

test("formatRM", () => {
  assert.equal(formatRM(2500), "RM25");
  assert.equal(formatRM(7850), "RM78.50");
  assert.equal(formatRM(0), "RM0");
});

test("cart merges identical lines, separates different options/text, and caps quantity", () => {
  let lines = addLine([], { productId: "sku01", quantity: 1, options: { a: "1", b: "2" }, customText: " Aiman " });
  lines = addLine(lines, { productId: "sku01", quantity: 2, options: { b: "2", a: "1" }, customText: "aiman" });
  assert.equal(lines.length, 1);
  assert.equal(lines[0]!.quantity, 3);
  assert.equal(lines[0]!.customText, "Aiman");
  lines = addLine(lines, { productId: "sku01", quantity: 1, options: { a: "1", b: "3" }, customText: "Aiman" });
  assert.equal(lines.length, 2);
  lines = addLine(lines, { productId: "sku01", quantity: 99, options: { a: "1", b: "3" }, customText: "Aiman" });
  assert.equal(lines[1]!.quantity, 20);
  assert.equal(setQuantity(lines, lines[0]!.key, 0).length, 1);
  assert.equal(removeLine(lines, lines[0]!.key).length, 1);
  assert.equal(lineKey("a", { x: "1" }, null), lineKey("a", { x: "1" }, "  "));
});

test("estimateTotals ignores unknown or non-checkout products and charges postage once", () => {
  const p = [product(), product({ id: "sku07", checkout: false, fulfillmentType: "service", pricing: { mode: "per_gram_quote", amountSen: 50, unit: "gram", currency: "MYR" } })];
  const lines = [
    { key: "1", productId: "sku04", quantity: 2, options: {}, customText: null },
    { key: "2", productId: "sku07", quantity: 1, options: {}, customText: null },
    { key: "3", productId: "gone", quantity: 1, options: {}, customText: null },
  ];
  assert.deepEqual(estimateTotals(lines, p, "peninsular"), { subtotalSen: 7000, shippingSen: 800, amountSen: 7800 });
  assert.equal(estimateTotals(lines, p, "east_malaysia").amountSen, 8500);
  assert.deepEqual(estimateTotals([], p, "peninsular"), { subtotalSen: 0, shippingSen: 0, amountSen: 0 });
});

test("parseStoredCart drops malformed data instead of throwing", () => {
  assert.deepEqual(parseStoredCart(null), []);
  assert.deepEqual(parseStoredCart("{not json"), []);
  assert.deepEqual(parseStoredCart('{"a":1}'), []);
  const ok = parseStoredCart(JSON.stringify([
    { productId: "sku04", quantity: 2, options: { a: "b", bad: 5 }, customText: "  hi " },
    { productId: "sku04", quantity: 0 },
    { productId: 5, quantity: 1 },
    null,
  ]));
  assert.equal(ok.length, 1);
  assert.deepEqual(ok[0]!.options, { a: "b" });
  assert.equal(ok[0]!.customText, "hi");
});

test("only https Billplz hosts are trusted redirect targets", () => {
  assert.ok(isTrustedBillplzUrl("https://www.billplz.com/bills/abc"));
  assert.ok(isTrustedBillplzUrl("https://www.billplz-sandbox.com/bills/abc"));
  assert.equal(isTrustedBillplzUrl("http://www.billplz.com/bills/abc"), false);
  assert.equal(isTrustedBillplzUrl("https://billplz.com.evil.example/x"), false);
  assert.equal(isTrustedBillplzUrl("https://evilbillplz.com/x"), false);
  assert.equal(isTrustedBillplzUrl("javascript:alert(1)"), false);
  assert.equal(isTrustedBillplzUrl(""), false);
});

test("shop copy has the same shape in EN and BM and no forbidden brand terms", () => {
  const shape = (o: unknown): unknown =>
    o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o;
  assert.deepEqual(shape(shopEn), shape(shopMs));
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|css)$/.test(n) ? [p] : [];
    });
  const files = [...walk("src/components/shop"), ...walk("src/app/shop"), ...walk("src/app/checkout"), ...walk("src/app/order-status"), ...walk("src/lib/shop"), "src/i18n/dictionaries/shop.ts"];
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    assert.ok(!/kedai\s+karya|cytron/i.test(text), `forbidden term in ${f}`);
  }
});
