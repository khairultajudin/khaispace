-- Kedai Fasa 1 catalogue seed (Tiket 3). Idempotent: safe to run many times.
-- Apply after migrations: npm run db:seed:local
-- Prices are integer sen. SKU07 is a WhatsApp quote service: base_price_sen = sen per gram, never charged by checkout.
-- variants_json = option groups the shop UI renders; the server validates choices against it at checkout.
-- SKU01 colours (confirmed by Khai 2026-12-24): 7 base colours, picked separately for base/frame and for text. Same colour for both is rejected at checkout.

INSERT INTO products (id, slug, name_ms, name_en, category, fulfillment_type, base_price_sen, pricing_mode,
                      variants_json, image_path, images_json, custom_text_max, is_active, sort_order)
VALUES
  ('sku01', 'sku01-papan-nama-meja-3d', 'Papan Tanda Nama Meja 3D Custom', 'Custom 3D Desk Name Sign',
   '3d_print', 'physical', 2500, 'fixed',
   '[{"key":"style","label_ms":"Gaya","label_en":"Style","options":[{"value":"wedge","label_ms":"Wedge","label_en":"Wedge"},{"value":"slide","label_ms":"Slide","label_en":"Slide"}]},{"key":"base_colour","label_ms":"Warna tapak/bingkai","label_en":"Base/frame colour","options":[{"value":"black","label_ms":"Hitam","label_en":"Black","swatch":"#1A1A1A"},{"value":"white","label_ms":"Putih","label_en":"White","swatch":"#FFFFFF"},{"value":"yellow","label_ms":"Kuning","label_en":"Yellow","swatch":"#FACC15"},{"value":"blue","label_ms":"Biru","label_en":"Blue","swatch":"#2563EB"},{"value":"red","label_ms":"Merah","label_en":"Red","swatch":"#DC2626"},{"value":"green","label_ms":"Hijau","label_en":"Green","swatch":"#16A34A"},{"value":"brown","label_ms":"Coklat","label_en":"Brown","swatch":"#7C4A21"}]},{"key":"text_colour","label_ms":"Warna teks","label_en":"Text colour","options":[{"value":"black","label_ms":"Hitam","label_en":"Black","swatch":"#1A1A1A"},{"value":"white","label_ms":"Putih","label_en":"White","swatch":"#FFFFFF"},{"value":"yellow","label_ms":"Kuning","label_en":"Yellow","swatch":"#FACC15"},{"value":"blue","label_ms":"Biru","label_en":"Blue","swatch":"#2563EB"},{"value":"red","label_ms":"Merah","label_en":"Red","swatch":"#DC2626"},{"value":"green","label_ms":"Hijau","label_en":"Green","swatch":"#16A34A"},{"value":"brown","label_ms":"Coklat","label_en":"Brown","swatch":"#7C4A21"}]}]',
   '/images/products/papan-nama-meja-wedge-studio.jpg',
   '["/images/products/papan-nama-meja-wedge-studio.jpg","/images/products/papan-nama-meja-slide-studio.jpg"]',
   30, 1, 10),
  ('sku02', 'sku02-plak-cenderahati-3d', 'Plak Cenderahati 3D Custom', 'Custom 3D Souvenir Plaque',
   '3d_print', 'physical', 3900, 'fixed', '[]',
   '/images/products/plak-cenderahati-3d-studio.jpg',
   '["/images/products/plak-cenderahati-3d-studio.jpg"]',
   60, 1, 20),
  ('sku04', 'sku04-3d-toolset-kit', '3D Toolset Kit (Tools Holder)', '3D Toolset Kit (Tools Holder)',
   '3d_print', 'physical', 3500, 'fixed', '[]',
   '/images/products/tools-holder-3d-studio.jpg',
   '["/images/products/tools-holder-3d-studio.jpg"]',
   0, 1, 30),
  ('sku05', 'sku05-angle-phone-holder-3d', 'Angle Adjustment Phone Holder 3D', 'Angle Adjustment Phone Holder 3D',
   '3d_print', 'physical', 2200, 'fixed', '[]',
   '/images/products/angle-adjustment-phone-holder-studio.jpg',
   '["/images/products/angle-adjustment-phone-holder-studio.jpg"]',
   0, 1, 40),
  ('sku07', 'sku07-servis-cetakan-rekaan-3d', 'Servis Cetakan & Rekaan 3D Khas', 'Custom 3D Printing & Design Service',
   'service_custom', 'service', 50, 'per_gram_quote', '[]',
   NULL, '[]', 0, 1, 50)
ON CONFLICT (id) DO UPDATE SET
  slug = excluded.slug, name_ms = excluded.name_ms, name_en = excluded.name_en,
  category = excluded.category, fulfillment_type = excluded.fulfillment_type,
  base_price_sen = excluded.base_price_sen, pricing_mode = excluded.pricing_mode,
  variants_json = excluded.variants_json, image_path = excluded.image_path, images_json = excluded.images_json,
  custom_text_max = excluded.custom_text_max, is_active = excluded.is_active, sort_order = excluded.sort_order,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');
