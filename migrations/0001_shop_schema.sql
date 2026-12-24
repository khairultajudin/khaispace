-- Migration 0001: KhaiSpace shop schema (Fasa 1, Tiket 1)
-- Target: Cloudflare D1 (SQLite). Apply: npm run db:migrate:local
-- Money is integer sen. Prices stay NULL until Khai sets them ([HARGA]).
-- No secrets, no seed data. Timestamps are ISO-8601 UTC text.

-- 1. Catalogue (server-side price source for /api/checkout)
CREATE TABLE products (
  id                TEXT    PRIMARY KEY CHECK (id GLOB '[a-z0-9]*' AND id NOT GLOB '*[^a-z0-9-]*' AND length(id) BETWEEN 2 AND 64),
  slug              TEXT    NOT NULL UNIQUE CHECK (slug GLOB '[a-z0-9]*' AND slug NOT GLOB '*[^a-z0-9-]*' AND length(slug) BETWEEN 2 AND 64),
  name_ms           TEXT    NOT NULL CHECK (length(name_ms) BETWEEN 1 AND 120),
  name_en           TEXT    NOT NULL CHECK (length(name_en) BETWEEN 1 AND 120),
  category          TEXT    NOT NULL CHECK (category IN ('3d_print', 'merch_ip', 'digital_template', 'service_custom')),
  fulfillment_type  TEXT    NOT NULL CHECK (fulfillment_type IN ('physical', 'digital', 'service')),
  base_price_sen    INTEGER CHECK (base_price_sen IS NULL OR base_price_sen > 0),
  variants_json     TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(variants_json) AND json_type(variants_json) = 'array'),
  image_path        TEXT    CHECK (image_path IS NULL OR image_path GLOB '/images/products/*'),
  digital_asset_key TEXT    CHECK (digital_asset_key IS NULL OR (fulfillment_type = 'digital' AND length(digital_asset_key) BETWEEN 1 AND 256)),
  is_active         INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  sort_order        INTEGER NOT NULL DEFAULT 0,
  created_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
) STRICT;

CREATE INDEX idx_products_active_category ON products (is_active, category, sort_order);

-- 2. Orders: cart checkout (1..N order_items) or quote request (0 order_items)
CREATE TABLE orders (
  id                TEXT    PRIMARY KEY CHECK (length(id) = 36),
  order_number      TEXT    NOT NULL UNIQUE CHECK (order_number GLOB 'KS-[0-9][0-9][0-9][0-9][0-9][0-9]-*' AND length(order_number) = 16 AND substr(order_number, 11) NOT GLOB '*[^0-9A-Z]*'),
  status_token_hash TEXT    NOT NULL UNIQUE CHECK (length(status_token_hash) = 64 AND status_token_hash NOT GLOB '*[^0-9a-f]*'),
  order_type        TEXT    NOT NULL CHECK (order_type IN ('cart', 'custom_print', 'custom_design', 'service_quote')),
  product_id        TEXT    REFERENCES products (id) ON DELETE RESTRICT,
  locale            TEXT    NOT NULL DEFAULT 'ms' CHECK (locale IN ('ms', 'en')),
  subtotal_sen      INTEGER CHECK (subtotal_sen IS NULL OR subtotal_sen >= 0),
  shipping_sen      INTEGER NOT NULL DEFAULT 0 CHECK (shipping_sen >= 0),
  amount_sen        INTEGER CHECK (amount_sen IS NULL OR amount_sen > 0),
  currency          TEXT    NOT NULL DEFAULT 'MYR' CHECK (currency = 'MYR'),
  customer_name     TEXT    NOT NULL CHECK (length(customer_name) BETWEEN 1 AND 120),
  customer_email    TEXT    NOT NULL CHECK (length(customer_email) BETWEEN 3 AND 254 AND customer_email LIKE '%_@_%'),
  customer_phone    TEXT    NOT NULL CHECK (length(customer_phone) BETWEEN 7 AND 20),
  requires_shipping INTEGER NOT NULL DEFAULT 0 CHECK (requires_shipping IN (0, 1)),
  shipping_address  TEXT    CHECK (shipping_address IS NULL OR length(shipping_address) BETWEEN 10 AND 500),
  notes             TEXT    CHECK (notes IS NULL OR length(notes) <= 2000),
  payment_status    TEXT    NOT NULL CHECK (payment_status IN ('awaiting_quote', 'pending_payment', 'paid', 'failed', 'cancelled')),
  payment_provider  TEXT    NOT NULL DEFAULT 'billplz' CHECK (payment_provider IN ('billplz', 'stripe')),
  payment_bill_id   TEXT,
  payment_url       TEXT    CHECK (payment_url IS NULL OR payment_url GLOB 'https://*'),
  paid_at           TEXT,
  needs_review      INTEGER NOT NULL DEFAULT 0 CHECK (needs_review IN (0, 1)),
  review_reason     TEXT    CHECK (review_reason IS NULL OR length(review_reason) <= 200),
  created_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  -- cart: amount known up front, never linked to a single product, never awaiting a quote
  CHECK (order_type <> 'cart' OR (product_id IS NULL AND amount_sen IS NOT NULL AND payment_status <> 'awaiting_quote')),
  -- every status that involves money needs an amount
  CHECK (payment_status IN ('awaiting_quote', 'cancelled') OR amount_sen IS NOT NULL),
  -- awaiting_quote means no price yet
  CHECK (payment_status <> 'awaiting_quote' OR amount_sen IS NULL),
  -- amount = subtotal + shipping whenever both are known
  CHECK (amount_sen IS NULL OR subtotal_sen IS NULL OR amount_sen = subtotal_sen + shipping_sen),
  -- physical goods need an address; digital/service may omit it
  CHECK (requires_shipping = 0 OR shipping_address IS NOT NULL),
  -- paid orders carry a timestamp and a bill reference
  CHECK (payment_status <> 'paid' OR (paid_at IS NOT NULL AND payment_bill_id IS NOT NULL))
) STRICT;

CREATE UNIQUE INDEX idx_orders_bill ON orders (payment_provider, payment_bill_id) WHERE payment_bill_id IS NOT NULL;
CREATE INDEX idx_orders_status_created ON orders (payment_status, created_at);
CREATE INDEX idx_orders_review ON orders (needs_review) WHERE needs_review = 1;

-- 3. Cart lines (price and title snapshots at checkout time)
CREATE TABLE order_items (
  id                INTEGER PRIMARY KEY,
  order_id          TEXT    NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  line_no           INTEGER NOT NULL CHECK (line_no BETWEEN 1 AND 20),
  product_id        TEXT    NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  item_title        TEXT    NOT NULL CHECK (length(item_title) BETWEEN 1 AND 160),
  fulfillment_type  TEXT    NOT NULL CHECK (fulfillment_type IN ('physical', 'digital', 'service')),
  variant_json      TEXT    NOT NULL DEFAULT '{}' CHECK (json_valid(variant_json) AND json_type(variant_json) = 'object' AND length(variant_json) <= 1000),
  quantity          INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  unit_price_sen    INTEGER NOT NULL CHECK (unit_price_sen > 0),
  line_total_sen    INTEGER NOT NULL,
  digital_asset_key TEXT,
  created_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (order_id, line_no),
  CHECK (line_total_sen = unit_price_sen * quantity),
  -- one licence per digital line; digital lines must point at a private asset
  CHECK (fulfillment_type <> 'digital' OR quantity = 1),
  CHECK ((fulfillment_type = 'digital') = (digital_asset_key IS NOT NULL))
) STRICT;

CREATE INDEX idx_order_items_order ON order_items (order_id);
CREATE INDEX idx_order_items_product ON order_items (product_id);

-- 4. Customer uploads for quotes (objects live in UPLOADS_BUCKET, never in public/)
CREATE TABLE order_uploads (
  id                TEXT    PRIMARY KEY CHECK (length(id) = 36),
  order_id          TEXT    NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  kind              TEXT    NOT NULL CHECK (kind IN ('model_3d', 'reference_image')),
  object_key        TEXT    NOT NULL UNIQUE CHECK (object_key GLOB 'quotes/*' AND length(object_key) <= 200),
  original_name     TEXT    NOT NULL CHECK (length(original_name) BETWEEN 1 AND 200),
  content_type      TEXT    NOT NULL CHECK (content_type IN ('model/stl', 'application/sla', 'application/octet-stream', 'model/3mf', 'application/vnd.ms-package.3dmanufacturing-3dmodel+xml', 'image/png', 'image/jpeg', 'image/webp')),
  size_bytes        INTEGER NOT NULL CHECK (size_bytes > 0),
  created_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  -- 25 MB for .stl/.3mf, 5 MB for reference images
  CHECK ((kind = 'model_3d' AND size_bytes <= 26214400) OR (kind = 'reference_image' AND size_bytes <= 5242880 AND content_type IN ('image/png', 'image/jpeg', 'image/webp')))
) STRICT;

CREATE INDEX idx_order_uploads_order ON order_uploads (order_id);

-- 5. Payment audit trail (idempotency via event_key)
CREATE TABLE payment_events (
  id                TEXT    PRIMARY KEY CHECK (length(id) = 36),
  order_id          TEXT    REFERENCES orders (id) ON DELETE RESTRICT,
  provider          TEXT    NOT NULL CHECK (provider IN ('billplz', 'stripe')),
  provider_bill_id  TEXT,
  event_key         TEXT    NOT NULL UNIQUE CHECK (length(event_key) BETWEEN 8 AND 200),
  event_type        TEXT    NOT NULL CHECK (event_type IN ('bill_created', 'webhook_paid', 'webhook_failed', 'redirect_seen', 'signature_rejected', 'amount_mismatch')),
  signature_valid   INTEGER NOT NULL CHECK (signature_valid IN (0, 1)),
  amount_sen        INTEGER CHECK (amount_sen IS NULL OR amount_sen >= 0),
  raw_payload_json  TEXT    NOT NULL CHECK (json_valid(raw_payload_json) AND length(raw_payload_json) <= 16384),
  received_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  -- only signature_rejected rows may hold an invalid signature, and they never point at an order
  CHECK ((event_type = 'signature_rejected') = (signature_valid = 0)),
  CHECK (event_type <> 'signature_rejected' OR order_id IS NULL)
) STRICT;

CREATE INDEX idx_payment_events_order ON payment_events (order_id, received_at);
CREATE INDEX idx_payment_events_bill ON payment_events (provider, provider_bill_id);

-- 6. Digital download entitlement: 72 h after payment, limited count
--    Served by streaming from DIGITAL_ASSETS_BUCKET via the binding (no presigned URL, no R2 keys)
CREATE TABLE download_grants (
  id                TEXT    PRIMARY KEY CHECK (length(id) = 36),
  order_id          TEXT    NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  order_item_id     INTEGER NOT NULL UNIQUE REFERENCES order_items (id) ON DELETE CASCADE,
  expires_at        TEXT    NOT NULL CHECK (expires_at GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]T*Z'),
  max_downloads     INTEGER NOT NULL DEFAULT 5 CHECK (max_downloads BETWEEN 1 AND 20),
  download_count    INTEGER NOT NULL DEFAULT 0 CHECK (download_count >= 0),
  last_downloaded_at TEXT,
  revoked_at        TEXT,
  created_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (download_count <= max_downloads),
  CHECK (expires_at > created_at)
) STRICT;

CREATE INDEX idx_download_grants_order ON download_grants (order_id);
