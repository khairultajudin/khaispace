import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  getActiveProduct,
  listActiveProducts,
  methodNotAllowedResponse,
  productDetailResponse,
  productsListResponse,
  type CatalogDb,
  type CatalogStatement,
} from "../functions/_lib/catalog.ts";

const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

// Minimal D1-shaped wrapper over node:sqlite so the real SQL runs in tests.
function d1(db: DatabaseSync): CatalogDb {
  const stmt = (sql: string, values: unknown[]): CatalogStatement => ({
    bind: (...v) => stmt(sql, v),
    all: async <T>() => ({ results: db.prepare(sql).all(...(values as never[])) as T[] }),
    first: async <T>() => ((db.prepare(sql).get(...(values as never[])) as T | undefined) ?? null),
  });
  return { prepare: (sql) => stmt(sql, []) };
}

function seeded() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(read("migrations/0001_shop_schema.sql"));
  db.exec(read("migrations/0002_shop_fasa1.sql"));
  db.exec(read("seeds/catalog.sql"));
  return db;
}

test("migration 0002 adds the Fasa 1 columns", () => {
  const db = seeded();
  const cols = (t: string) => (db.prepare(`PRAGMA table_info(${t})`).all() as { name: string }[]).map((c) => c.name);
  assert.ok(cols("products").includes("pricing_mode"));
  assert.ok(cols("products").includes("custom_text_max"));
  assert.ok(cols("order_items").includes("custom_text"));
  assert.ok(cols("orders").includes("shipping_discount_sen"));
  assert.ok(cols("orders").includes("shipping_region"));
});

test("seed holds the 4 physical products and the WhatsApp service with exact prices", () => {
  const db = seeded();
  const rows = db.prepare("SELECT id, fulfillment_type, pricing_mode, base_price_sen FROM products ORDER BY sort_order").all();
  assert.deepEqual(
    rows.map((r) => ({ ...r })),
    [
      { id: "sku01", fulfillment_type: "physical", pricing_mode: "fixed", base_price_sen: 2500 },
      { id: "sku02", fulfillment_type: "physical", pricing_mode: "fixed", base_price_sen: 3900 },
      { id: "sku04", fulfillment_type: "physical", pricing_mode: "fixed", base_price_sen: 3500 },
      { id: "sku05", fulfillment_type: "physical", pricing_mode: "fixed", base_price_sen: 2200 },
      { id: "sku07", fulfillment_type: "service", pricing_mode: "per_gram_quote", base_price_sen: 50 },
    ],
  );
});

test("seed is idempotent and does not bring back removed products", () => {
  const db = seeded();
  db.exec(read("seeds/catalog.sql"));
  assert.equal((db.prepare("SELECT count(*) AS n FROM products").get() as { n: number }).n, 5);
  assert.equal(db.prepare("SELECT 1 FROM products WHERE id IN ('sku03', 'sku06')").get(), undefined);
});

test("every seeded photo exists in public/images/products", () => {
  const db = seeded();
  const rows = db.prepare("SELECT image_path, images_json FROM products").all() as { image_path: string | null; images_json: string }[];
  const paths = rows.flatMap((r) => [r.image_path, ...(JSON.parse(r.images_json) as string[])]).filter((p): p is string => !!p);
  assert.equal(new Set(paths).size, 5);
  for (const p of paths) assert.ok(existsSync(new URL(`../public${p}`, import.meta.url)), `missing ${p}`);
});

test("listActiveProducts returns active products only, ordered, with SKU, image and sen prices", async () => {
  const db = seeded();
  db.exec("UPDATE products SET is_active = 0 WHERE id = 'sku04'");
  const list = await listActiveProducts(d1(db));
  assert.deepEqual(list.map((p) => p.sku), ["SKU01", "SKU02", "SKU05", "SKU07"]);
  const sku01 = list[0]!;
  assert.equal(sku01.pricing.amountSen, 2500);
  assert.equal(sku01.images.length, 2);
  assert.equal(sku01.customTextMax, 30);
  assert.equal(sku01.options[0]?.key, "style");
  assert.equal(sku01.checkout, true);
  assert.equal(sku01.cta, null);
});

test("SKU07 has no checkout and a WhatsApp CTA to the verified number", async () => {
  const p = (await getActiveProduct(d1(seeded()), "SKU07"))!;
  assert.equal(p.checkout, false);
  assert.equal(p.pricing.mode, "per_gram_quote");
  assert.equal(p.pricing.unit, "gram");
  assert.equal(p.pricing.amountSen, 50);
  assert.equal(p.image, null);
  assert.ok(p.cta);
  assert.ok(p.cta.urlMs.startsWith("https://wa.me/60187604289?text="));
  assert.ok(p.cta.urlEn.startsWith("https://wa.me/60187604289?text="));
});

test("getActiveProduct is case-insensitive and rejects unknown, inactive and malformed ids", async () => {
  const db = seeded();
  db.exec("UPDATE products SET is_active = 0 WHERE id = 'sku05'");
  const c = d1(db);
  assert.equal((await getActiveProduct(c, "SKU02"))?.id, "sku02");
  assert.equal(await getActiveProduct(c, "sku05"), null);
  assert.equal(await getActiveProduct(c, "sku99"), null);
  assert.equal(await getActiveProduct(c, "x'; DROP TABLE products;--"), null);
  assert.equal(await getActiveProduct(c, ""), null);
});

test("GET /api/products responds 200 JSON without leaking internals", async () => {
  const res = await productsListResponse(d1(seeded()));
  assert.equal(res.status, 200);
  const body = (await res.json()) as { products: Record<string, unknown>[] };
  assert.equal(body.products.length, 5);
  const text = JSON.stringify(body);
  for (const banned of ["digital_asset_key", "is_active", "created_at", "Kedai Karya", "Cytron"]) {
    assert.ok(!text.includes(banned), banned);
  }
});

test("GET /api/products/:id returns 200, 404 and 503 correctly", async () => {
  const db = d1(seeded());
  const ok = await productDetailResponse(db, "SKU01");
  assert.equal(ok.status, 200);
  assert.equal(((await ok.json()) as { product: { sku: string } }).product.sku, "SKU01");

  assert.equal((await productDetailResponse(db, "nope")).status, 404);
  assert.equal((await productDetailResponse(db, undefined)).status, 404);

  const broken: CatalogDb = { prepare: () => { throw new Error("db down"); } };
  const down = await productDetailResponse(broken, "sku01");
  assert.equal(down.status, 503);
  assert.ok(!(await down.text()).includes("db down"));
  assert.equal((await productsListResponse(broken)).status, 503);
});

test("non-GET methods get 405 with Allow: GET", () => {
  const res = methodNotAllowedResponse("GET");
  assert.equal(res.status, 405);
  assert.equal(res.headers.get("Allow"), "GET");
});
