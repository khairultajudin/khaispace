# Changelog

Format: tarikh, tiket, perubahan. Terbaharu di atas.

## 2026-12-24
- chore(shop): binding R2 env Preview dimatikan sementara kerana R2 belum aktif (ralat 10042); bucket R2 jadi pilihan dalam `Env`; `/api/health` lapor `db` dan `r2` berasingan. Preview Cloudflare kini hidup (`9fa7dbc`).
- chore(shop): ID D1 Preview dan Produksi, dan `SITE_BASE_URL` Preview, diisi dalam `wrangler.toml` (`df5fddf`). D1 Preview dimigrasi dan di-seed.
- fix(shop): `/checkout` melimpah 29 px ke kanan pada telefon 360 px (kolum grid tanpa `min-w-0`); kini `minmax(0,1fr)`, baris kuantiti `flex-wrap`. Disahkan 0 limpahan pada 360 dan 390 px (`/`, `/shop`, `/checkout`, `/order-status`).
- feat(shop): Tiket 5 dan 6, `POST /api/checkout`, `POST /api/webhooks/billplz`, `GET /api/orders/:orderNumber`, penyesuai mock tempatan, warna SKU01 (7 warna), `scripts/simulate-billplz-callback.mjs` (`92dfc15`).
- fix(db): CHECK `orders.order_number` dipendekkan kerana D1 menolak corak GLOB melebihi 50 bait (`14ee888`).
- feat(shop): Tiket 7, halaman `/shop`, `/checkout`, `/order-status`, troli, EN/BM (`a169d6e`). 75/75 ujian lulus.
- feat(shop): Tiket 3, migrasi `0002_shop_fasa1.sql`, seed `seeds/catalog.sql` (4 produk fizikal + SKU07), 5 foto studio di `public/images/products/`, skrip salinan R2.
- feat(shop): Tiket 4, `GET /api/products` dan `GET /api/products/:id`; ujian `tests/shop-catalog.test.ts` (53/53 ujian lulus).
- docs: tambah `docs/SHOP_FASA1.md` (rujukan rasmi Kedai Fasa 1), `STATUS.md` dan `CHANGELOG.md`; selaraskan keputusan Handoff Brief dengan nama sedia ada Tiket 1 dan 2.

## Tiket 2 (`dc9f917`)
- feat(shop): `PaymentAdapter` Billplz dan ujian HMAC-SHA256.

## Tiket 1 (`ee85f96`)
- feat(shop): skema D1, konfigurasi R2/Cloudflare Pages dan endpoint `/api/health`.
