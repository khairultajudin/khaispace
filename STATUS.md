# Status: Kedai Fasa 1 (`feat/shop-fasa1`)

- **Tarikh:** 2026-12-24
- **Siap:** Tiket 1 (`ee85f96`), Tiket 2 (`dc9f917`), Tiket 0 penyelarasan dokumen, Tiket 3 (seed D1 + foto), Tiket 4 (API katalog). Disahkan: typecheck, lint, 53/53 ujian, migrasi + seed pada D1 tempatan, 5/5 foto ke R2 tempatan, `wrangler pages dev` memulangkan 200/404/405 yang betul.
- **Bukti/Commit:** lihat `CHANGELOG.md` dan `git log`.
- **Halangan:** (1) Warna pilihan `SKU01` belum dinyatakan oleh Khai. (2) Akaun Billplz Sandbox (`BILLPLZ_API_KEY`, `BILLPLZ_COLLECTION_ID`, `BILLPLZ_SIGNATURE_KEY`) dan ID D1 pratonton belum disediakan; diperlukan sebelum Tiket 8. (3) Salinan R2 jauh dan seed D1 jauh belum dijalankan (perlu ID D1 sebenar dan log masuk Cloudflare).
- **Seterusnya:** Tiket 5 (`POST /api/checkout`). Rujukan rasmi: `docs/SHOP_FASA1.md`.
