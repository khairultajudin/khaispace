# Status: Kedai Fasa 1 (`feat/shop-fasa1`)

- **Tarikh:** 2026-12-24
- **Siap:** Tiket 1 hingga 7. Disahkan: typecheck, lint, 75/75 ujian, `next build`, aliran penuh tempatan dengan penyesuai mock, dan paparan telefon 360/390 px (0 limpahan). D1 Preview dan Produksi dicipta; D1 Preview dimigrasi dan di-seed pada Cloudflare (5 produk). Preview Cloudflare hidup dan menghidang `/shop`, `/checkout`, `/order-status`, `/api/products` (5 produk dari D1) dan foto produk.
- **Bukti/Commit:** `92dfc15` (Tiket 5-6), `14ee888` (pembetulan CHECK D1), `a169d6e` (Tiket 7), `2ba56db` (limpahan telefon), `df5fddf` (ID D1 dan SITE_BASE_URL), `9fa7dbc` (binding R2 Preview dimatikan). Lihat `CHANGELOG.md`.
- **Halangan:** (1) Kunci Billplz Sandbox (`BILLPLZ_API_KEY`, `BILLPLZ_COLLECTION_ID`, `BILLPLZ_SIGNATURE_KEY`) belum dimasukkan sebagai Pages Secrets (Preview); perlu sebelum Tiket 8. (2) R2 belum diaktifkan pada akaun Cloudflare (ralat 10042), jadi binding R2 Preview dikomen keluar; bucket belum dicipta dan salinan foto ke R2 belum dibuat (kedai tidak membacanya). (3) D1 Produksi belum dimigrasi atau di-seed (menunggu gerbang deploy, kebenaran Khai).
- **Nota:** Semakan "Workers Builds: khaispace" gagal juga pada `main`, jadi bukan regresi. DNS PC hos menyekat `*.pages.dev`; semak Preview dengan `curl --resolve` atau dari rangkaian lain.
- **Seterusnya:** Tiket 8 (E2E Billplz Sandbox dan semakan kualiti) selepas kunci dimasukkan. Senarai semak: `docs/SHOP_FASA1.md` bahagian 11.
