# Status: Kedai Fasa 1 (`feat/shop-fasa1`)

- **Tarikh:** 2026-12-24
- **Siap:** Tiket 1 hingga 7. Disahkan: typecheck, lint, 75/75 ujian, `next build`, dan aliran penuh pada `wrangler pages dev` dengan penyesuai mock (pilih pilihan, troli, borang, pesanan dibuat, panggilan balik ditandatangani menukar status kepada Dibayar pada halaman status, EN dan BM).
- **Bukti/Commit:** `92dfc15` (Tiket 5-6), `14ee888` (pembetulan CHECK D1), `a169d6e` (Tiket 7). Lihat `CHANGELOG.md`.
- **Halangan:** (1) Kunci Billplz Sandbox (`BILLPLZ_API_KEY`, `BILLPLZ_COLLECTION_ID`, `BILLPLZ_SIGNATURE_KEY`) belum ada; perlu sebelum Tiket 8. (2) Wrangler belum log masuk (`wrangler whoami`), maka D1 Preview dan Produksi belum boleh dicipta; ID dalam `wrangler.toml` masih `<PREVIEW_D1_DATABASE_ID>` dan `<PRODUCTION_D1_DATABASE_ID>`. (3) Seed D1 jauh dan salinan R2 jauh belum dijalankan.
- **Seterusnya:** Tiket 8 (E2E Billplz Sandbox dan semakan kualiti) selepas halangan di atas selesai. Rujukan rasmi: `docs/SHOP_FASA1.md`.
