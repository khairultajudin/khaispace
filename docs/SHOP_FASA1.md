# Kedai Fasa 1: rujukan rasmi (`khaispace.com`)

Dokumen ini ialah rujukan rasmi untuk Kedai Fasa 1 pada branch `feat/shop-fasa1`.
Sumber: **Handoff Brief Kedai Fasa 1 (Tiket 3 hingga 8)**, dimuktamadkan oleh Khai pada 2026-12-24.
Jika dokumen lama (palet warna lama, item tanpa gambar, muat naik fail 3D, notifikasi WhatsApp) bercanggah dengan dokumen ini, dokumen ini yang menang.

## 1. Keputusan pelaksanaan (diluluskan Khai, 2026-12-24)

1. **Foto produk disajikan secara statik** dari `public/images/products/` (laluan awam `/images/products/<fail>.jpg`). Laluan `/images/products/*` dipilih kerana CHECK `products.image_path` Tiket 1 hanya menerima awalan itu, dan `_headers` sudah menetapkan cache untuk `/images/*`. Ini lulus CSP `img-src 'self'` tanpa pindaan CSP dan tanpa domain awam R2. Skrip muat naik ke R2 dikekalkan sebagai salinan sandaran sahaja.
2. **Nama sedia ada Tiket 1 dan 2 dikekalkan.** Brief menggunakan nama umum; nama sebenar dalam kod ialah yang berikut dan inilah rujukan rasmi.

| Perkara | Nama dalam Brief | Nama rasmi dalam kod |
| :--- | :--- | :--- |
| Binding D1 | `DB` | `DB` |
| Binding R2 (muat naik pelanggan, peribadi) | `ASSETS` | `UPLOADS_BUCKET` (tidak digunakan dalam Fasa 1) |
| Binding R2 (aset digital, peribadi) | `ASSETS` | `DIGITAL_ASSETS_BUCKET` (tidak digunakan dalam Fasa 1) |
| Salinan foto produk di R2 | `public/products/` | kunci objek `public/products/<fail>` dalam `UPLOADS_BUCKET`, salinan sandaran sahaja |
| Jadual audit webhook | `payment_webhooks` | `payment_events` (idempoten melalui `event_key` UNIQUE) |
| Lajur status pesanan | `status` (`pending`, `paid`, `failed`) | `payment_status` (`pending_payment`, `paid`, `failed`, `cancelled`, `awaiting_quote`) |
| Jumlah akhir | `total_sen` | `amount_sen` |
| Subtotal / pos | `subtotal_sen`, `shipping_sen` | `subtotal_sen`, `shipping_sen` |
| Diskaun pos | `shipping_discount_sen` | `shipping_discount_sen` (ditambah dalam migrasi 0002) |
| Teks custom | `order_items.custom_text` | `order_items.custom_text` (ditambah dalam migrasi 0002) |
| Mod harga produk | `fixed` / `per_gram_quote` | `products.pricing_mode` (ditambah dalam migrasi 0002) |
| Kunci tandatangan Billplz | `BILLPLZ_X_SIGNATURE_KEY` | `BILLPLZ_SIGNATURE_KEY` |
| Sandbox / produksi Billplz | `BILLPLZ_ENV=sandbox` | `BILLPLZ_BASE_URL` (sandbox: `https://www.billplz-sandbox.com/api/v3`); tiada `BILLPLZ_ENV` |
| URL pulangan selepas bayar | `/order/[id]` | `/order-status?order=<order_number>&t=<status_token>` (eksport statik tidak menyokong ID dinamik) |

Persamaan: `amount_sen = subtotal_sen + shipping_sen`. `shipping_sen` ialah pos yang dikenakan selepas diskaun; `shipping_discount_sen` hanya merekod diskaun yang diberi (sentiasa 0 dalam Fasa 1). CHECK Tiket 1 kekal sah tanpa membina semula jadual.

## 2. Seni bina

Next.js `16.5.1` (`output: "export"`) di Cloudflare Pages, Cloudflare Pages Functions (`functions/api/*`), Cloudflare D1 (`DB`), Cloudflare R2 dan Billplz di belakang `PaymentAdapter`.

Kekal utuh: `/bijakloka/privacy`, `/bijakloka/delete-account`, `public/_redirects`, `public/_headers`, `apps/hub/`, `supabase/`.
Sifar istilah "Kedai Karya" atau "Cytron" pada teks UI awam.

## 3. Identiti visual

- Logo asal sahaja (`assets/logo/`): navbar `khaispace-wordmark-header.png`; ikon `favicon.ico`, `khaispace-mark.svg`, `khaispace-apple-touch-icon.png`.
- Palet: Primary `#007DAA`, Secondary `#00A4DB`, Background `#F7F9FA`, Text `#1E293B`, Accent/CTA `#FF7F50`.
- Tipografi: `Plus Jakarta Sans` (tajuk), `Inter` (isi), `JetBrains Mono` (harga, SKU, kod pesanan).

## 4. Katalog Fasa 1

| SKU | Produk | `fulfillment_type` | `pricing_mode` | Harga | Foto |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `SKU01` | Papan Tanda Nama Meja 3D Custom | `physical` | `fixed` | RM25 (2500 sen) | `papan-nama-meja-wedge-studio.jpg`, `papan-nama-meja-slide-studio.jpg` |
| `SKU02` | Plak Cenderahati 3D Custom | `physical` | `fixed` | RM39 (3900 sen) | `plak-cenderahati-3d-studio.jpg` |
| `SKU04` | 3D Toolset Kit (Tools Holder) | `physical` | `fixed` | RM35 (3500 sen) | `tools-holder-3d-studio.jpg` |
| `SKU05` | Angle Adjustment Phone Holder 3D | `physical` | `fixed` | RM22 (2200 sen) | `angle-adjustment-phone-holder-studio.jpg` |
| `SKU07` | Servis Cetakan & Rekaan 3D Khas | `service` | `per_gram_quote` | bermula RM0.50/g | tiada foto |

- `SKU07`: tiada checkout Billplz dan tiada muat naik fail dalam Fasa 1. CTA membuka `https://wa.me/60187604289` dengan mesej pra-isi.
- Dikeluarkan daripada Fasa 1: Tandatangan 3D Custom dan Mini Sumo Robot Chassis (ditangguh).
- `SKU01` dan `SKU02` menerima teks custom (`custom_text_max`: 30 dan 60 aksara; had cadangan, boleh diubah dalam `seeds/catalog.sql`). `SKU01` mempunyai pilihan gaya (Wedge, Slide). **Pilihan warna `SKU01` belum diseed:** brief menyebut warna tetapi tidak menyenaraikannya; menunggu Khai.
- `SKU07`: `base_price_sen = 50` bermaksud 50 sen per gram, bukan harga troli.

## 5. Pos, pembayaran dan notifikasi

- Pos tetap: `peninsular` (J&T) RM8 (800 sen); `east_malaysia` (Pos Laju) RM15 (1500 sen). Dikira dalam `calculateShippingSen(items, region)`.
- Billplz Sandbox dahulu. Secrets: `BILLPLZ_API_KEY`, `BILLPLZ_COLLECTION_ID`, `BILLPLZ_SIGNATURE_KEY`. Jangan hardcode; guna `.dev.vars` (tempatan) dan `wrangler secret put` / Pages Secrets (Cloudflare).
- Notifikasi pesanan `paid` ialah e-mel automatik Billplz sahaja. Tiada API WhatsApp (Fonnte, Meta Cloud API, Wablas) dalam Fasa 1; ditangguh ke Fasa 2.

## 6. Tiket (penomboran baharu, menggantikan jadual lama dalam ROADMAP)

| Tiket | Skop | Status |
| :--- | :--- | :--- |
| 1 | Skema D1 dan konfigurasi R2 | Selesai (`ee85f96`) |
| 2 | `PaymentAdapter` Billplz | Selesai (`dc9f917`) |
| 3 | Seeding D1 dan aset foto | Selesai |
| 4 | API katalog `GET /api/products`, `GET /api/products/:id` | Selesai |
| 5 | `POST /api/checkout` | Selesai (`92dfc15`) |
| 6 | `POST /api/webhooks/billplz`, `GET /api/orders/:orderNumber` | Selesai (`92dfc15`) |
| 7 | UI kedai, troli, pemilih pos, halaman pengesahan | Selesai (`a169d6e`) |
| 8 | Ujian E2E Billplz Sandbox dan semakan kualiti | Belum bermula (menunggu kunci Billplz Sandbox) |

## 7. Peraturan dokumen

`STATUS.md` dan `CHANGELOG.md` dikemas kini setiap kali satu tiket selesai.

## 8. Data dan API katalog (Tiket 3 dan 4)

- Migrasi `migrations/0002_shop_fasa1.sql` (tambahan sahaja): `products.pricing_mode`, `products.images_json`, `products.custom_text_max`, `order_items.custom_text`, `orders.shipping_region`, `orders.shipping_discount_sen`.
- Seed `seeds/catalog.sql` (idempoten, `ON CONFLICT DO UPDATE`): `npm run db:migrate:local` kemudian `npm run db:seed:local`. Untuk Preview/Produksi: `wrangler d1 execute DB --remote --env <env> --file seeds/catalog.sql` (selepas ID D1 sebenar diisi dalam `wrangler.toml`).
- Salinan foto ke R2: `npm run r2:upload-photos` (tempatan) atau `node scripts/upload-product-photos.mjs --bucket <nama> --remote`. Kunci: `public/products/<fail>`. Kedai tidak membaca R2 dalam Fasa 1.
- `GET /api/products` memulangkan `{ products: [...] }` (aktif sahaja, mengikut `sort_order`). `GET /api/products/:id` menerima id atau SKU dalam apa-apa huruf (`SKU01`) dan memulangkan `{ product }`, atau 404 jika tiada/tidak aktif.
- Medan produk: `id`, `sku`, `slug`, `name{ms,en}`, `category`, `fulfillmentType`, `pricing{mode,amountSen,unit,currency}`, `image`, `images`, `options`, `customTextMax`, `checkout`, `cta`. Harga hanya dari D1. `SKU07` mempunyai `checkout: false` dan `cta` WhatsApp (`urlMs`, `urlEn`).

## 9. Checkout, webhook dan status pesanan (Tiket 5 dan 6)

- **Warna SKU01** (disahkan Khai 2026-12-24): tiga kumpulan pilihan: `style` (wedge/slide), `base_colour` dan `text_colour`, masing-masing 7 warna: Hitam, Putih, Kuning, Biru, Merah, Hijau, Coklat. Warna tapak dan teks yang sama ditolak (`colour_clash`).
- `POST /api/checkout` (JSON, maks 32 KB, `Origin` mesti sama dengan laman): badan `{ locale, customer{name,email,phone}, shippingRegion, shippingAddress, items[{productId,quantity,options,customText}] }`. Klien tidak pernah menghantar harga; semua harga dari D1. Maks 20 baris dan 20 unit setiap baris. Jawapan 201: `{ orderNumber, statusToken, statusUrl, billplz_url, subtotalSen, shippingSen, amountSen }` (+ `mock: true` dalam mod tempatan). Ralat: 400 `validation_failed` dengan `issues[{field,code}]`, 403 origin, 413, 415, 502 `payment_unavailable`, 503 `payment_not_configured` atau `service_unavailable`.
- `amount_sen = subtotal_sen + shipping_sen`. Pos tetap sekali setiap pesanan (0 jika tiada barang fizikal). `shipping_discount_sen` ialah rekod sahaja (0 dalam Fasa 1).
- Token status (32 bait, base64url) dipaparkan sekali sahaja; hanya SHA-256 disimpan dalam `orders.status_token_hash`. Nombor pesanan: `KS-YYMMDD-XXXXXX`.
- `POST /api/webhooks/billplz`: tandatangan HMAC-SHA256 (`BILLPLZ_SIGNATURE_KEY`) disahkan; tandatangan salah = 401 + rekod `signature_rejected`. Idempoten melalui `payment_events.event_key` UNIQUE; kemas kini status dan rekod peristiwa dalam satu `db.batch`. Jumlah tidak sepadan = `amount_mismatch` + `needs_review`, pesanan tidak ditanda dibayar. `paid` tidak pernah ditimpa; `failed` boleh jadi `paid`.
- `GET /api/orders/:orderNumber?t=<token>`: tiada data peribadi dipulangkan; nombor atau token salah = 404 yang sama. `Cache-Control: no-store`.
- **Mod mock (tempatan sahaja):** `PAYMENT_PROVIDER=mock` hanya diterima jika `SITE_BASE_URL` ialah `http://localhost…`; di tempat lain ia dilontar sebagai ralat. Salin `.dev.vars.example` ke `.dev.vars`. Untuk mensimulasi bayaran: `node scripts/simulate-billplz-callback.mjs <billId> <amountSen> [paid|failed]`.
- **Had D1:** corak `LIKE`/`GLOB` dalam migrasi tidak boleh melebihi 50 bait (`node:sqlite` tidak menguatkuasakannya, D1 menguatkuasakannya semasa INSERT). Ujian `tests/shop-schema.test.ts` menjaga ini. CHECK `orders.order_number` dipendekkan dalam `0001` (belum pernah digunakan pada D1 jauh).

## 10. UI kedai (Tiket 7)

- Laluan: `/shop` (dalam sitemap), `/checkout` dan `/order-status` (noindex). Halaman status membaca `?order=&t=`, memulakan polling setiap 4 saat sehingga 10 minit selagi `pending_payment`, dan menggunakan `referrer: no-referrer`. Eksport statik tidak menyokong `/order/[id]` dinamik, jadi parameter query digunakan.
- Troli disimpan dalam `localStorage` (`khaispace:cart:v1`): hanya pilihan, bukan harga. Pengalihan ke Billplz hanya jika URL ialah `https` pada hos `billplz.com` atau `billplz-sandbox.com`.
- Bahasa ikut suis EN/BM sedia ada (lalai laman kekal EN). Teks kedai dalam `src/i18n/dictionaries/shop.ts`.
- Palet Biru-Sian sebagai token Tailwind (`shop`, `shop-dark`, `shop-bg`, `shop-text`, `accent`); fon Plus Jakarta Sans dihoskan sendiri melalui `next/font`. Logo asal KhaiSpace digunakan semula.
- Diketahui, sedia ada sebelum Tiket 7: pelayar meminta `/<laluan>/__next.<laluan>.__PAGE__.txt` (prefetch RSC) dan mendapat 404 pada `wrangler pages dev` untuk semua laluan termasuk `/about`; navigasi tetap berfungsi. Perlu disemak pada Preview Linux.

## 11. Persediaan Tiket 8 (Preview)

- **Pangkalan data:** D1 Preview `khaispace-shop-preview` sudah dimigrasi (0001, 0002) dan di-seed. D1 Produksi `khaispace-shop` dicipta sahaja; migrasi dan seed hanya pada gerbang deploy dengan kebenaran Khai. ID D1 bukan rahsia dan ada dalam `wrangler.toml`.
- **R2:** binding R2 env Preview dikomen keluar dalam `wrangler.toml` kerana R2 belum diaktifkan pada akaun (ralat 10042) dan Pages mengesahkan binding semasa deploy. Untuk memasang semula: aktifkan R2, cipta bucket `khaispace-shop-uploads-preview` dan `khaispace-shop-digital-preview`, nyahkomen dua blok itu, kemudian `node scripts/upload-product-photos.mjs --bucket <nama> --remote`. `/api/health` melaporkan `db` dan `r2` berasingan.
- **Rahsia Preview** (dashboard Pages hanya menulis ke Production untuk projek ini; guna `wrangler pages secret put <NAMA> --project-name khaispace --env preview`, nilai daripada borang kunci OpenBot; jangan commit dan jangan hantar dalam chat; berkuat kuasa pada deploy seterusnya): `BILLPLZ_API_KEY`, `BILLPLZ_COLLECTION_ID`, `BILLPLZ_SIGNATURE_KEY`. `PAYMENT_PROVIDER=billplz`, `BILLPLZ_BASE_URL` (sandbox) dan `SITE_BASE_URL` sudah ada dalam `wrangler.toml`.
- **Senarai semak E2E (Billplz Sandbox):**
  1. `/shop`: tambah SKU01 (pilih gaya, warna tapak dan teks, teks custom) dan satu SKU lain; semak jumlah dan pos (RM8 Semenanjung, RM15 Sabah/Sarawak).
  2. `/checkout`: hantar borang; pastikan dialihkan ke `billplz-sandbox.com` dan nombor pesanan `KS-YYMMDD-XXXXXX` terhasil.
  3. Bayar dengan akaun FPX Sandbox; semak halaman `/order-status` bertukar kepada Dibayar tanpa muat semula manual.
  4. Semak webhook: satu rekod `payment_events`, status `paid`; ulang panggilan balik yang sama tidak menggandakan rekod.
  5. Bayaran gagal atau dibatalkan: status `failed`, boleh jadi `paid` jika bayaran berjaya kemudian.
  6. Tandatangan webhook salah: 401 dan rekod `signature_rejected`.
  7. E-mel `paid` automatik Billplz diterima pelanggan.
  8. SKU07: CTA WhatsApp sahaja, tiada checkout.
  9. Telefon 360 dan 390 px, EN dan BM; tiada teks "Kedai Karya" atau "Cytron".
  10. `/bijakloka/privacy` dan `/bijakloka/delete-account` masih 200.
