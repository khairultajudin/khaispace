// ============================================================================
// KAI CAD Studio — SKU #1 TikTok Shop: Personalised 3D Desk Name Sign
// Direka untuk cetakan pelbagai warna 1-klik Bambu Lab A1 Combo (AMS Lite).
// Semua ukuran dalam milimeter (mm). Orientasi eksport STL: 0% support.
// ============================================================================

// --- 1. PARAMETER UTAMA PELANGGAN (MUDAH DIUBAH) ---
main_text     = "KHAIRUL";           // Nama utama (baris atas)
subtitle_text = "";                  // Jawatan/gelaran pilihan (cth: "GURU SAINS", kosongkan jika tiada)

// Fon tebal yang dipasang pada Windows & kemas untuk cetakan 3D:
// Pilihan lain: "Arial Black", "Arial Rounded MT Bold", "Segoe UI Black", "Inter:style=Bold"
font_name          = "Arial:style=Bold";
subtitle_font_name = "Arial:style=Bold";

// --- 2. DIMENSI HURUF & TAPAK (mm) ---
letter_height   = 28;    // Tinggi huruf utama (mm)
letter_depth    = 16;    // Tebal keseluruhan badan huruf dari belakang ke depan (mm)
text_face_depth = 2.4;   // Tebal muka huruf berwarna di hadapan (2mm - 3mm untuk AMS Lite)

base_height              = 6;    // Tinggi tapak asas apabila tiada subtitle (mm)
subtitle_min_base_height = 10;   // Tinggi minimum tapak apabila ada subtitle (supaya tulisan jelas)
base_depth               = 22;   // Kedalaman tapak depan-belakang (mm)
base_chamfer             = 1.0;  // Chamfer 45 darjah pada bucu hadapan tapak (mm)
base_corner_radius       = 2.0;  // Lengkungan halus bucu atas kiri & kanan tapak (mm)
base_padding_x           = 10;   // Ruang kiri & kanan tapak di tepi nama (mm)

// --- 3. PENYAMBUNGAN & SUBTITLE ---
letter_sink          = 1.6;  // Benaman pangkal huruf ke dalam tapak supaya huruf bulat kukuh
letter_spacing       = 1.02; // Jarak antara huruf utama
subtitle_height      = 5.2;  // Tinggi huruf subtitle di muka depan tapak (mm)
subtitle_inlay_depth = 2.0;  // Kedalaman benaman warna subtitle pada tapak (mm)
subtitle_relief      = 0.4;  // Timbulan ringan muka subtitle supaya nampak premium (mm)

// --- 4. PENENTUKURAN AUTOMATIK (DIISI OLEH generate_sign.py ATAU 0 UNTUK ANGGARAN) ---
base_width        = 0;   // 0 = anggar automatik dalam OpenSCAD; skrip Python mengisi lebar tepat
text_offset_x     = 0;   // Pelarasan pusat optik nama utama (mm)
subtitle_offset_x = 0;   // Pelarasan pusat optik subtitle (mm)

// --- 5. MOD EKSPORT & PAPARAN ---
// "preview"        : Gabungan penuh berwarna (untuk semakan)
// "base"           : Bahagian 1 — Tapak + badan belakang huruf (untuk Bambu Studio AMS)
// "text"           : Bahagian 2 — Muka huruf hadapan + inlay subtitle (untuk Bambu Studio AMS)
// "probe_main"     : Dalaman — ukur kotak sempadan sebenar main_text
// "probe_subtitle" : Dalaman — ukur kotak sempadan sebenar subtitle_text
export_part      = "preview";
standing_preview = false; // false = terbaring rata di atas plat cetakan (Z=0, 0% support)
                          // true  = berdiri tegak untuk gambar pratonton PNG

$fn = 32;

// ============================================================================
// PENGIRAAN DALAMAN
// ============================================================================
has_subtitle = len(subtitle_text) > 0;
eff_base_h   = has_subtitle ? max(base_height, subtitle_min_base_height) : base_height;

// Anggaran sandaran jika fail .scad dibuka terus tanpa generate_sign.py
function estimate_char_factor(ch) =
    (ch == "I" || ch == "i" || ch == "l" || ch == "!" || ch == "." || ch == "'") ? 0.36 :
    (ch == " ") ? 0.34 :
    (ch == "J" || ch == "j" || ch == "1" || ch == "f" || ch == "r" || ch == "t") ? 0.56 :
    (ch == "M" || ch == "W" || ch == "m" || ch == "w") ? 0.96 :
    0.76;

function sum_char_factors(str, i = 0) =
    (i >= len(str)) ? 0 : estimate_char_factor(str[i]) + sum_char_factors(str, i + 1);

est_text_w = (len(main_text) == 0)
    ? 40
    : sum_char_factors(main_text) * letter_height * letter_spacing;

eff_base_w = (base_width > 0) ? base_width : (est_text_w + 2 * base_padding_x);

// ============================================================================
// MODUL BENTUK 2D & 3D
// ============================================================================

// Profil hadapan tapak: bahagian bawah Y=0 rata menyentuh meja, bucu atas melengkung halus
module base_profile_2d(w, h, r) {
    r_eff = min(r, h * 0.45, w * 0.15);
    hull() {
        translate([-w / 2, 0])
            square([w, max(0.5, h - r_eff)]);
        if (r_eff > 0.05) {
            for (sx = [-1, 1]) {
                translate([sx * (w / 2 - r_eff), h - r_eff])
                    circle(r = r_eff);
            }
        } else {
            translate([-w / 2, 0])
                square([w, h]);
        }
    }
}

// Blok tapak dengan chamfer 45 darjah di muka hadapan (0 overhang apabila dicetak rata pada Z=0)
module base_block() {
    ch = min(base_chamfer, eff_base_h * 0.3, base_depth * 0.3);
    if (ch > 0.05) {
        hull() {
            linear_extrude(height = base_depth - ch)
                base_profile_2d(eff_base_w, eff_base_h, base_corner_radius);
            translate([0, 0, base_depth - 0.02])
                linear_extrude(height = 0.02)
                    offset(r = -ch)
                        base_profile_2d(eff_base_w, eff_base_h, base_corner_radius);
        }
    } else {
        linear_extrude(height = base_depth)
            base_profile_2d(eff_base_w, eff_base_h, base_corner_radius);
    }
}

module main_text_2d(apply_offset = true) {
    ox = apply_offset ? text_offset_x : 0;
    translate([ox, eff_base_h - letter_sink])
        text(
            main_text,
            size = letter_height,
            font = font_name,
            halign = "center",
            valign = "baseline",
            spacing = letter_spacing
        );
}

module subtitle_2d(apply_offset = true) {
    ox = apply_offset ? subtitle_offset_x : 0;
    translate([ox, eff_base_h / 2])
        text(
            subtitle_text,
            size = subtitle_height,
            font = subtitle_font_name,
            halign = "center",
            valign = "center",
            spacing = 1.03
        );
}

// Bahagian 1: Tapak + badan sokongan belakang huruf (dicetak warna tapak)
module part_base() {
    backing_depth = max(1.0, letter_depth - text_face_depth);
    difference() {
        union() {
            base_block();
            linear_extrude(height = backing_depth)
                main_text_2d(true);
        }
        if (has_subtitle) {
            translate([0, 0, base_depth - subtitle_inlay_depth])
                linear_extrude(height = subtitle_inlay_depth + 1.0)
                    subtitle_2d(true);
        }
    }
}

// Bahagian 2: Muka huruf hadapan (2.4mm) + inlay subtitle (tanpa bertindih dengan tapak)
module part_text() {
    backing_depth = max(1.0, letter_depth - text_face_depth);
    clip_w = max(eff_base_w * 2, 800);
    clip_h = letter_height * 3 + 50;

    union() {
        translate([0, 0, backing_depth])
            linear_extrude(height = text_face_depth)
                intersection() {
                    main_text_2d(true);
                    // Potong bahagian bawah Y < eff_base_h supaya tidak bertindih dengan base_block
                    translate([-clip_w / 2, eff_base_h])
                        square([clip_w, clip_h]);
                }

        if (has_subtitle) {
            translate([0, 0, base_depth - subtitle_inlay_depth])
                linear_extrude(height = subtitle_inlay_depth + subtitle_relief)
                    subtitle_2d(true);
        }
    }
}

module render_scene() {
    if (export_part == "base") {
        part_base();
    } else if (export_part == "text") {
        part_text();
    } else if (export_part == "probe_main") {
        linear_extrude(height = 1)
            main_text_2d(false);
    } else if (export_part == "probe_subtitle") {
        linear_extrude(height = 1)
            subtitle_2d(false);
    } else {
        color("#242933") part_base();
        color("#F4C430") part_text();
    }
}

if (standing_preview && export_part != "probe_main" && export_part != "probe_subtitle") {
    rotate([90, 0, 0])
        render_scene();
} else {
    render_scene();
}
