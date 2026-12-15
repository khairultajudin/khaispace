// ============================================================================
// KAI CAD Studio — SKU #1 (Gaya B): Classic Framed Wedge
// Bongkah condong segi tiga klasik berbingkai & huruf serif timbul.
// Direka untuk cetakan 2 warna 1-klik Bambu Studio (AMS Lite) — 0% support.
// Semua ukuran dalam milimeter (mm).
//
// BAHAGIAN EKSPORT:
//   1. "wedge_body"   -> wedge_body.stl (Bongkah segi tiga putih/gading)
//   2. "wedge_accent" -> wedge_accent.stl (Bingkai + huruf timbul warna kontras)
//   3. "preview"      -> Gabungan penuh berwarna untuk semakan visual
// ============================================================================

// --- 1. PARAMETER UTAMA PELANGGAN (MUDAH DIUBAH) ---
main_text     = "CIKGU NABIHAH";
subtitle_text = "GURU SAINS";   // Kosongkan "" jika hanya mahu 1 baris nama

// Fon Serif klasik yang kemas & timbul elegan:
// Pilihan lain: "Times New Roman:style=Bold", "Cambria:style=Bold", "Rockwell:style=Bold"
font_name          = "Georgia:style=Bold";
subtitle_font_name = "Georgia:style=Bold";

// --- 2. DIMENSI BONGKAH CONDONG & BINGKAI (mm) ---
wedge_length     = 200.0; // Panjang bongkah kiri-kanan (mm)
wedge_height     = 45.0;  // Tinggi berdiri dari meja ke puncak (mm)
wedge_angle      = 65.0;  // Sudut condong muka depan (darjah)
wedge_base_depth = 38.0;  // Kedalaman tapak bawah di atas meja (mm)
top_flat_depth   = 4.0;   // Tebal rata di puncak atas supaya bucu tidak tajam (mm)

frame_inset  = 1.6; // Jarak bingkai dari tepi luar muka condong (mm)
frame_width  = 3.0; // Lebar garisan bingkai timbul (mm)
accent_depth = 1.5; // Ketinggian timbul bingkai & teks daripada muka condong (mm)

// --- 3. SAIZ & PENENTUKURAN TEKS (DIISI AUTOMATIK OLEH generate_sign.py) ---
main_font_size     = 14.5; // Saiz fon nama utama (mm)
subtitle_font_size = 7.0;  // Saiz fon jawatan/subtitle (mm)
main_spacing       = 1.02;
subtitle_spacing   = 1.03;
text_offset_x      = 0.0;  // Pelarasan pusat optik teks utama (mm)
subtitle_offset_x  = 0.0;  // Pelarasan pusat optik subtitle (mm)

// --- 4. MOD EKSPORT & PAPARAN ---
export_part      = "preview"; // "wedge_body" | "wedge_accent" | "preview" | "probe_main" | "probe_subtitle"
standing_preview = false;

$fn = 32;

// ============================================================================
// PENGIRAAN GEOMETRI DALAMAN
// ============================================================================
has_sub = len(subtitle_text) > 0;
face_h  = wedge_height / sin(wedge_angle); // Panjang cerun muka depan (~49.65 mm)
top_y   = wedge_height / tan(wedge_angle); // Kedudukan Y puncak depan (~20.98 mm)

eff_main_size = (main_font_size > 0) ? main_font_size : (has_sub ? 14.5 : 18.5);
eff_sub_size  = (subtitle_font_size > 0) ? subtitle_font_size : 7.0;

u_center = face_h / 2;
u_main   = has_sub ? (u_center + 5.6) : u_center;
u_sub    = u_center - 8.6;

// ============================================================================
// MODUL BENTUK 2D & 3D
// ============================================================================
module wedge_profile_2d() {
    // Keratan sisi (Y, Z): tapak rata Z=0, muka depan condong 65°, belakang tertutup kemas
    polygon([
        [0, 0],
        [wedge_base_depth, 0],
        [top_y + top_flat_depth, wedge_height],
        [top_y, wedge_height]
    ]);
}

module part_wedge_body() {
    translate([-wedge_length / 2, 0, 0])
        rotate([90, 0, 90])
            linear_extrude(height = wedge_length)
                wedge_profile_2d();
}

module frame_border_2d() {
    outer_w = wedge_length - 2 * frame_inset;
    outer_h = face_h - 2 * frame_inset;
    inner_w = outer_w - 2 * frame_width;
    inner_h = outer_h - 2 * frame_width;
    translate([0, u_center])
        difference() {
            square([outer_w, outer_h], center = true);
            square([inner_w, inner_h], center = true);
        }
}

module main_text_2d(apply_offset = true) {
    cx = apply_offset ? text_offset_x : 0;
    cy = apply_offset ? u_main : 0;
    translate([cx, cy])
        text(
            main_text,
            size = eff_main_size,
            font = font_name,
            halign = "center",
            valign = "center",
            spacing = main_spacing
        );
}

module subtitle_text_2d(apply_offset = true) {
    cx = apply_offset ? subtitle_offset_x : 0;
    cy = apply_offset ? u_sub : 0;
    translate([cx, cy])
        text(
            subtitle_text,
            size = eff_sub_size,
            font = subtitle_font_name,
            halign = "center",
            valign = "center",
            spacing = subtitle_spacing
        );
}

module part_wedge_accent() {
    // Diputar tepat pada sudut wedge_angle supaya n=0 melekap rapat pada muka depan bongkah
    rotate([wedge_angle, 0, 0])
        linear_extrude(height = accent_depth) {
            frame_border_2d();
            main_text_2d(true);
            if (has_sub) {
                subtitle_text_2d(true);
            }
        }
}

// ============================================================================
// PENGELUARAN AKHIR MENGIKUT MOD
// ============================================================================
if (export_part == "wedge_body") {
    part_wedge_body();
} else if (export_part == "wedge_accent") {
    part_wedge_accent();
} else if (export_part == "probe_main") {
    linear_extrude(height = 1)
        main_text_2d(false);
} else if (export_part == "probe_subtitle") {
    linear_extrude(height = 1)
        subtitle_text_2d(false);
} else {
    color("#F4F3EE") part_wedge_body();
    color("#1D222B") part_wedge_accent();
}
