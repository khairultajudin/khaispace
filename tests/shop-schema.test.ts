import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const SQL = readFileSync(new URL("../migrations/0001_shop_schema.sql", import.meta.url), "utf8");
const UUID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const HASH = (c: string) => c.repeat(64);

function freshDb() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;"); // D1 enforces FKs by default
  db.exec(SQL);
  db.prepare(
    `INSERT INTO products (id, slug, name_ms, name_en, category, fulfillment_type, base_price_sen)
     VALUES ('sku01', 'sku01-papan-nama', 'Papan nama meja', 'Desk name sign', '3d_print', 'physical', NULL),
            ('dg01', 'dg01-planner', 'Planner digital', 'Digital planner', 'digital_template', 'digital', NULL)`,
  ).run();
  return db;
}

function insertOrder(db: DatabaseSync, o: Record<string, unknown>) {
  const row = {
    id: UUID(1), order_number: "KS-261220-AB12CD", status_token_hash: HASH("a"),
    order_type: "cart", product_id: null, subtotal_sen: 1000, shipping_sen: 0, amount_sen: 1000,
    customer_name: "Ujian", customer_email: "ujian@example.com", customer_phone: "0123456789",
    requires_shipping: 0, shipping_address: null, payment_status: "pending_payment", ...o,
  };
  const cols = Object.keys(row);
  db.prepare(`INSERT INTO orders (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`)
    .run(...(Object.values(row) as (string | number | null)[]));
}

test("schema creates the 6 tables", () => {
  const db = freshDb();
  const names = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all()
    .map((r) => (r as { name: string }).name);
  assert.deepEqual(names, ["download_grants", "order_items", "order_uploads", "orders", "payment_events", "products"]);
});

test("custom quote: no product, no amount, no items", () => {
  const db = freshDb();
  insertOrder(db, { order_type: "custom_print", subtotal_sen: null, amount_sen: null, payment_status: "awaiting_quote" });
  assert.equal(db.prepare("SELECT count(*) AS n FROM order_items").get()!.n, 0);
});

test("cart order cannot await a quote or omit the amount", () => {
  const db = freshDb();
  assert.throws(() => insertOrder(db, { amount_sen: null, subtotal_sen: null, payment_status: "awaiting_quote" }), /CHECK/);
});

test("physical shipping requires an address; digital may omit it", () => {
  const db = freshDb();
  assert.throws(() => insertOrder(db, { requires_shipping: 1 }), /CHECK/);
  insertOrder(db, { requires_shipping: 0 });
});

test("amount must equal subtotal + shipping", () => {
  const db = freshDb();
  assert.throws(() => insertOrder(db, { subtotal_sen: 1000, shipping_sen: 800, amount_sen: 1000 }), /CHECK/);
});

test("line total and digital rules are enforced", () => {
  const db = freshDb();
  insertOrder(db, {});
  const add = db.prepare(
    `INSERT INTO order_items (order_id, line_no, product_id, item_title, fulfillment_type, quantity, unit_price_sen, line_total_sen, digital_asset_key)
     VALUES (?, ?, ?, 'x', ?, ?, 500, ?, ?)`,
  );
  add.run(UUID(1), 1, "sku01", "physical", 2, 1000, null);
  assert.throws(() => add.run(UUID(1), 2, "sku01", "physical", 2, 999, null), /CHECK/);
  assert.throws(() => add.run(UUID(1), 3, "dg01", "digital", 2, 1000, "planner.pdf"), /CHECK/);
  assert.throws(() => add.run(UUID(1), 4, "dg01", "digital", 1, 500, null), /CHECK/);
  assert.throws(() => add.run(UUID(1), 1, "sku01", "physical", 1, 500, null), /UNIQUE/);
  assert.throws(() => add.run(UUID(9), 5, "sku01", "physical", 1, 500, null), /FOREIGN KEY/);
});

test("payment event_key is idempotent; rejected signatures never bind to an order", () => {
  const db = freshDb();
  insertOrder(db, {});
  const ev = db.prepare(
    `INSERT INTO payment_events (id, order_id, provider, event_key, event_type, signature_valid, raw_payload_json)
     VALUES (?, ?, 'billplz', ?, ?, ?, '{}')`,
  );
  ev.run(UUID(10), UUID(1), "billplz:bill1:true:2026-12-20", "webhook_paid", 1);
  assert.throws(() => ev.run(UUID(11), UUID(1), "billplz:bill1:true:2026-12-20", "webhook_paid", 1), /UNIQUE/);
  assert.throws(() => ev.run(UUID(12), UUID(1), "rejected:" + UUID(12), "signature_rejected", 0), /CHECK/);
  ev.run(UUID(13), null, "rejected:" + UUID(13), "signature_rejected", 0);
  assert.throws(() => ev.run(UUID(14), UUID(1), "billplz:bill1:false:x", "webhook_failed", 0), /CHECK/);
});

test("paid requires paid_at and bill id; bill id unique per provider", () => {
  const db = freshDb();
  assert.throws(() => insertOrder(db, { payment_status: "paid" }), /CHECK/);
  insertOrder(db, { payment_status: "paid", paid_at: "2026-12-20T01:00:00.000Z", payment_bill_id: "b1" });
  assert.throws(() => insertOrder(db, { id: UUID(2), order_number: "KS-261220-ZZ99ZZ", status_token_hash: HASH("b"), payment_bill_id: "b1" }), /UNIQUE/);
});

test("upload size limits: 25 MB model, 5 MB image", () => {
  const db = freshDb();
  insertOrder(db, { order_type: "custom_print", subtotal_sen: null, amount_sen: null, payment_status: "awaiting_quote" });
  const up = db.prepare(
    `INSERT INTO order_uploads (id, order_id, kind, object_key, original_name, content_type, size_bytes) VALUES (?, ?, ?, ?, 'f', ?, ?)`,
  );
  up.run(UUID(20), UUID(1), "model_3d", "quotes/a", "model/stl", 26214400);
  assert.throws(() => up.run(UUID(21), UUID(1), "model_3d", "quotes/b", "model/stl", 26214401), /CHECK/);
  assert.throws(() => up.run(UUID(22), UUID(1), "reference_image", "quotes/c", "image/png", 5242881), /CHECK/);
  assert.throws(() => up.run(UUID(23), UUID(1), "reference_image", "quotes/d", "image/svg+xml", 100), /CHECK/);
  assert.throws(() => up.run(UUID(24), UUID(1), "model_3d", "public/e", "model/stl", 100), /CHECK/);
});

test("download grant: 72 h window, count capped", () => {
  const db = freshDb();
  insertOrder(db, { payment_status: "paid", paid_at: "2026-12-20T01:00:00.000Z", payment_bill_id: "b1" });
  db.prepare(
    `INSERT INTO order_items (order_id, line_no, product_id, item_title, fulfillment_type, quantity, unit_price_sen, line_total_sen, digital_asset_key)
     VALUES (?, 1, 'dg01', 'Planner', 'digital', 1, 1000, 1000, 'assets/planner-v1.pdf')`,
  ).run(UUID(1));
  const g = db.prepare(
    `INSERT INTO download_grants (id, order_id, order_item_id, expires_at, created_at) VALUES (?, ?, 1, ?, '2026-12-20T01:00:00.000Z')`,
  );
  g.run(UUID(30), UUID(1), "2026-12-23T01:00:00.000Z");
  assert.throws(() => g.run(UUID(31), UUID(1), "2026-12-23T01:00:00.000Z"), /UNIQUE/);
  assert.throws(
    () => db.prepare("UPDATE download_grants SET download_count = 6 WHERE id = ?").run(UUID(30)),
    /CHECK/,
  );
});

test("no LIKE/GLOB pattern in the migrations exceeds the D1 limit of 50 bytes", () => {
  // Cloudflare D1 rejects longer patterns at INSERT time ("LIKE or GLOB pattern too complex"), node:sqlite does not.
  for (const file of readdirSync(new URL("../migrations/", import.meta.url))) {
    const sql = readFileSync(new URL(`../migrations/${file}`, import.meta.url), "utf8");
    for (const m of sql.matchAll(/(?:GLOB|LIKE)\s+'((?:[^']|'')*)'/g)) {
      assert.ok(Buffer.byteLength(m[1]!) <= 50, `${file}: pattern too long for D1 (${Buffer.byteLength(m[1]!)} bytes): ${m[1]}`);
    }
  }
});
