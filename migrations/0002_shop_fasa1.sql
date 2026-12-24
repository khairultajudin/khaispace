-- Migration 0002: Kedai Fasa 1 additions (Tiket 3)
-- Additive only (ALTER TABLE ADD COLUMN): Tiket 1 tables, CHECKs and tests stay untouched.
-- Names follow docs/SHOP_FASA1.md. No secrets, no seed data (seed lives in seeds/catalog.sql).

-- products: price mode, extra photos, custom-text capability
ALTER TABLE products ADD COLUMN pricing_mode TEXT NOT NULL DEFAULT 'fixed'
  CHECK (pricing_mode IN ('fixed', 'per_gram_quote'));
-- per_gram_quote: base_price_sen is the starting price in sen PER GRAM (50 = RM0.50/g), not a cart price.

ALTER TABLE products ADD COLUMN images_json TEXT NOT NULL DEFAULT '[]'
  CHECK (json_valid(images_json) AND json_type(images_json) = 'array');
-- Gallery paths, each under /images/products/. image_path stays the primary photo.

ALTER TABLE products ADD COLUMN custom_text_max INTEGER NOT NULL DEFAULT 0
  CHECK (custom_text_max BETWEEN 0 AND 100);
-- 0 = no custom text field; >0 = max characters accepted for order_items.custom_text.

-- order_items: the customer's custom text (name / engraving), validated against products.custom_text_max at checkout
ALTER TABLE order_items ADD COLUMN custom_text TEXT
  CHECK (custom_text IS NULL OR length(custom_text) BETWEEN 1 AND 100);

-- orders: postage region and a hook for bulk shipping discounts in Fasa 2
ALTER TABLE orders ADD COLUMN shipping_region TEXT
  CHECK (shipping_region IS NULL OR shipping_region IN ('peninsular', 'east_malaysia'));

ALTER TABLE orders ADD COLUMN shipping_discount_sen INTEGER NOT NULL DEFAULT 0
  CHECK (shipping_discount_sen >= 0);
-- shipping_sen is the postage actually charged (after discount), so the Tiket 1 check
-- amount_sen = subtotal_sen + shipping_sen still holds. shipping_discount_sen records the discount given (0 in Fasa 1).
