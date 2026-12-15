# SKU #1 TikTok Shop — Personalised 3D Desk Name Sign (Bambu Lab A1 Combo / AMS Lite)

Koleksi templat 3D parametrik untuk **Bambu Lab A1 Combo (AMS Lite)** dengan kemasan eksekutif, **0% support**, dan pertukaran warna yang sangat jimat (*minimal filament purge*).

---

## Gaya Yang Disokong

### 1. Gaya A — **Executive Slide-In Plaque** (`--style slide`, Lalai)
Rekaan modular 2 keping berasingan:
- **`stand.stl`**: Pemegang meja L/V condong `72°` sepanjang `200 mm` dengan slot rel `47.3 mm` (`0.4 mm` toleransi untuk plat). Dicetak **terbaring di atas sisi (`Z = 0..200 mm`) dengan 0% support**.
- **`plate_body.stl` + `plate_text.stl`**: Plat muka rata (`199 × 46.5 × 2.6 mm`) dengan teks & ikon *flush* pada **`Z = 0.0 .. 0.6 mm`** untuk dicetak **TERTELANGKUP (Face-Down)** di atas plat *Textured PEI*.
  - Menghasilkan permukaan hadapan bertekstur premium seakan akrilik/logam matte.
  - Hanya **3 lapisan pertama (`0.6 mm` @ `0.20 mm layer`)** melibatkan warna teks → **~2–3 pertukaran warna AMS Lite sahaja**!

### 2. Gaya B — **Classic Framed Wedge** (`--style wedge`)
Bongkah condong klasik (`200 mm` panjang, `~45 mm` tinggi, sudut `65°`) dengan bingkai dan huruf serif timbul:
- **`wedge_body.stl`**: Bongkah asas segi tiga/trapezoid.
- **`wedge_accent.stl`**: Bingkai segi empat timbul + teks serif klasik (`Georgia:style=Bold`) berasingan untuk pewarnaan 1-klik.

### 3. Gaya Asal — **3D Standing Letters** (`--style standing`)
Huruf berdiri penuh di atas tapak menggunakan [desk_name_sign.scad](file:///E:/KhaiSpace/projects/tiktok-shop-3d/sku01-desk-name-sign/desk_name_sign.scad).

---

## Cara Jana Pesanan TikTok Shop (1 Arahan)

```powershell
# Gaya A — Executive Slide-In Plaque (lalai):
python E:\KhaiSpace\projects\tiktok-shop-3d\sku01-desk-name-sign\generate_sign.py "CIKGU NABIHAH" --subtitle "GURU SAINS" --style slide

# Gaya A dengan ikon di sebelah kiri (star, flask, book, gear, badge, diamond, bambu):
python E:\KhaiSpace\projects\tiktok-shop-3d\sku01-desk-name-sign\generate_sign.py "CIKGU NABIHAH" -s "GURU SAINS" --icon flask

# Gaya B — Classic Framed Wedge:
python E:\KhaiSpace\projects\tiktok-shop-3d\sku01-desk-name-sign\generate_sign.py "KHAIRUL" --subtitle "FOUNDER • KHAI SPACE" --style wedge
```

Semua fail pesanan disimpan di dalam `orders/<nama_pelanggan>_<style>/` berserta gambar pratonton `preview_front.png`, `preview_angle.png`, dan rekod `order_info.json`.

---

## Panduan Cetak Bambu Studio (AMS Lite)

### Untuk Gaya A (`slide`) — Paling Jimat Filamen:
1. **Plat 1 (Pemegang):** Seret masuk `stand.stl` sahaja → cetak satu warna, **0% support**, `0.20 mm Standard` *(boleh aktifkan Brim 5 mm jika perlu kerana panjangnya 200 mm berdiri pada sisi)*.
2. **Plat 2 (Plat Nama Face-Down):**
   - Seret masuk **`plate_body.stl` dan `plate_text.stl` serentak** → klik **YES** (*single object with multiple parts*).
   - Teks sudah dicerminkan & rata pada `Z = 0`, jadi **jangan putar**.
   - Pada tab **Objects**, tetapkan warna `plate_body.stl` (cth. Hitam Matte) dan `plate_text.stl` (cth. Emas / Hijau / Putih).
   - Aktifkan **Textured PEI Plate**, `0.20 mm Standard`, **0% support**, dan **Flush into objects' infill**.
3. Setelah siap, luncurkan plat nama ke dalam rel `stand.stl`!

### Untuk Gaya B (`wedge`):
1. Seret masuk **`wedge_body.stl` dan `wedge_accent.stl` serentak** → klik **YES** (*single object with multiple parts*).
2. Tetapkan warna pada tab **Objects**, pilih `0.20 mm` (atau `0.16 mm` untuk permukaan serif lebih halus), **0% support**.
