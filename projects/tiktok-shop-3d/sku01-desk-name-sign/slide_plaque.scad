// ============================================================================
// KAI CAD Studio — SKU #1 (Gaya A): Executive Slide-In Plaque
// Direka untuk Bambu Lab A1 Combo (AMS Lite) — 0% support & ~2-3 pertukaran warna.
// Semua ukuran dalam milimeter (mm).
//
// BAHAGIAN EKSPORT:
//   1. "stand"      -> stand.stl (Pemegang L/V condong 72°, dicetak dari sisi)
//   2. "plate_body" -> plate_body.stl (Plat 199x46.5x2.6mm, dicetak TERTELANGKUP Z=0)
//   3. "plate_text" -> plate_text.stl (Teks + ikon flush 0.6mm di Z=0 untuk PEI bertekstur)
//   4. "preview"    -> Gabungan penuh berwarna dalam kedudukan berdiri
// ============================================================================

// --- 1. PARAMETER UTAMA PELANGGAN (MUDAH DIUBAH) ---
main_text     = "CIKGU NABIHAH";
subtitle_text = "GURU SAINS";   // Kosongkan "" jika hanya mahu 1 baris nama

// Fon pilihan terpasang di Windows:
// "Rockwell:style=Bold", "Georgia:style=Bold", "Arial:style=Bold", "Arial Black"
font_name          = "Rockwell:style=Bold";
subtitle_font_name = "Arial:style=Bold";

// Ikon vektor pilihan di sebelah kiri plat:
// "none" | "star" | "flask" | "book" | "gear" | "badge" | "diamond" | "bambu"
icon_name = "none";

// --- 2. DIMENSI PEMEGANG (STAND) & TOLERANSI ---
stand_length      = 200.0; // Panjang tapak pemegang (mm)
stand_angle       = 72.0;  // Sudut kecondongan paparan dari permukaan meja (darjah)
stand_slot_height = 47.3;  // Tinggi bukaan slot rel (46.5mm plat + 0.4mm atas & bawah)
stand_rail_lip    = 3.0;   // Tinggi bibir rel hadapan atas & bawah (mm)
stand_foot_depth  = 34.0;  // Tapak sokongan rata di belakang supaya tidak mudah terbalik (mm)
stand_wall        = 2.6;   // Ketebalan dinding pemegang (mm)
slot_clearance    = 0.4;   // Toleransi kelegaan meluncur (mm)

// --- 3. DIMENSI PLAT MUKA RATA (DICETAK TERTELANGKUP / FACE-DOWN) ---
plate_length        = 199.0; // Panjang plat (mm, 1mm lebih pendek supaya mudah masuk rel)
plate_height        = 46.5;  // Tinggi plat (mm)
plate_thickness     = 2.6;   // Ketebalan keseluruhan plat (mm)
plate_corner_radius = 0.8;   // Lengkungan halus bucu plat supaya lancar meluncur
text_flush_depth    = 0.6;   // Tebal inlay teks rata di Z=0 (0.6mm = 3 lapisan @ 0.20mm!)

// --- 4. SAIZ & PENENTUKURAN TEKS (DIISI AUTOMATIK OLEH generate_sign.py) ---
main_font_size     = 14.5; // Saiz fon nama utama (mm)
subtitle_font_size = 7.2;  // Saiz fon jawatan/subtitle (mm)
main_spacing       = 1.02;
subtitle_spacing   = 1.04;
text_zone_center_x = 0.0;  // Digerakkan ke kanan secara automatik jika ikon diaktifkan
text_offset_x      = 0.0;  // Pelarasan pusat optik teks utama (mm)
subtitle_offset_x  = 0.0;  // Pelarasan pusat optik subtitle (mm)

// --- 5. MOD EKSPORT & PAPARAN ---
export_part      = "preview"; // "stand" | "plate_body" | "plate_text" | "preview" | "probe_main" | "probe_subtitle"
standing_preview = false;     // true untuk render gambar produk berdiri

$fn = 32;

// ============================================================================
// PENGIRAAN GEOMETRI DALAMAN
// ============================================================================
has_sub          = len(subtitle_text) > 0;
has_icon         = (icon_name != "" && icon_name != "none");
slot_depth       = plate_thickness + slot_clearance; // 3.0 mm
rail_front_thick = 1.8;                              // Tebal bibir hadapan rel
bottom_rail_wall = 3.2;                              // Tapak bawah rel
top_rail_wall    = 2.6;                              // Bumbung atas rel
total_channel_n  = stand_wall + slot_depth + rail_front_thick; // 7.4 mm
total_slant_u    = bottom_rail_wall + stand_slot_height + top_rail_wall; // 53.1 mm

// Kedudukan menegak teks di atas muka plat
eff_main_size = (main_font_size > 0) ? main_font_size : (has_sub ? 14.5 : 18.0);
eff_sub_size  = (subtitle_font_size > 0) ? subtitle_font_size : 7.2;
eff_zone_cx   = (text_zone_center_x != 0) ? text_zone_center_x : (has_icon ? 16.0 : 0.0);

main_pos_y = has_sub ? 5.8 : 0.0;
sub_pos_y  = -9.0;

// ============================================================================
// MODUL 1: PROFIL 2D PEMEGANG L/V CONDONG 72° (DICETAK DARI SISI, 0% SUPPORT)
// ============================================================================
module stand_channel_2d() {
    // Dinding belakang penuh saluran
    square([total_slant_u, stand_wall]);

    // Lantai & bibir rel bawah
    square([bottom_rail_wall, total_channel_n]);
    translate([0, stand_wall + slot_depth])
        square([bottom_rail_wall + stand_rail_lip, rail_front_thick]);

    // Bumbung & bibir rel atas
    translate([bottom_rail_wall + stand_slot_height, 0])
        square([top_rail_wall, total_channel_n]);
    translate([bottom_rail_wall + stand_slot_height - stand_rail_lip, stand_wall + slot_depth])
        square([stand_rail_lip + top_rail_wall, rail_front_thick]);
}

module stand_profile_2d() {
    foot_t = 3.2;
    strut_u = 23.0;
    strut_top_x = strut_u * cos(stand_angle);
    strut_top_y = strut_u * sin(stand_angle);

    union() {
        // Saluran rel condong 72°
        rotate(stand_angle)
            stand_channel_2d();

        // Tapak rata di atas meja (bentuk L/V kukuh)
        hull() {
            translate([0, 0]) square([0.8, 0.8]);
            translate([0, 0]) square([stand_foot_depth, foot_t]);
        }

        // Tulang sokongan serong belakang (bentuk V moden yang tegap)
        hull() {
            translate([stand_foot_depth - 4.0, 0])
                square([4.0, foot_t]);
            translate([strut_top_x - 2.6, strut_top_y])
                square([2.8, 3.0]);
        }

        // Sambungan bucu bawah hadapan supaya rata menyentuh meja pada Y=0
        hull() {
            translate([-total_channel_n * sin(stand_angle), total_channel_n * cos(stand_angle)])
                square([0.6, 0.6]);
            translate([0, 0])
                square([4.0, foot_t]);
        }
    }
}

module part_stand() {
    // Dicetak terbaring di atas sisi Z=0 .. 200mm (0% overhang, 0% support!)
    linear_extrude(height = stand_length)
        stand_profile_2d();
}

// ============================================================================
// MODUL 2: IKON GEOMETRI RINGKAS & GRAFIK MUKA PLAT
// ============================================================================
module icon_shape_2d(name) {
    if (name == "star") {
        // Bintang 5 bucu tebal
        pts = [for (i = [0 : 9])
            let(ang = i * 36 + 90, rad = (i % 2 == 0) ? 10.5 : 4.6)
            [rad * cos(ang), rad * sin(ang)]
        ];
        polygon(pts);
    } else if (name == "flask") {
        // Kelalang sains ringkas (untuk guru sains / makmal)
        difference() {
            union() {
                hull() {
                    translate([-3.4, 7.5]) square([6.8, 2.2]);
                    translate([-2.4, 2.2]) square([4.8, 1.5]);
                }
                hull() {
                    translate([-2.4, 2.2]) square([4.8, 1.0]);
                    translate([-9.0, -9.5]) circle(r = 1.6);
                    translate([ 9.0, -9.5]) circle(r = 1.6);
                }
            }
            // Potong ruang dalaman atas supaya nampak garis kelalang & cecair di bawah
            hull() {
                translate([-1.2, 7.8]) square([2.4, 1.0]);
                translate([-5.5, -3.5]) circle(r = 0.8);
                translate([ 5.5, -3.5]) circle(r = 0.8);
            }
        }
    } else if (name == "book") {
        // Buku terbuka ringkas
        for (sx = [-1, 1]) {
            scale([sx, 1])
                difference() {
                    polygon([[0.8, -8.5], [10.0, -6.5], [10.0, 8.5], [0.8, 6.5]]);
                    polygon([[2.6, -6.0], [8.2, -4.8], [8.2, 6.0], [2.6, 4.8]]);
                }
        }
    } else if (name == "gear") {
        // Roda gear kejuruteraan
        difference() {
            union() {
                circle(r = 7.6);
                for (i = [0 : 7]) {
                    rotate(i * 45)
                        translate([-1.8, 0]) square([3.6, 10.2]);
                }
            }
            circle(r = 3.6);
        }
    } else if (name == "diamond") {
        polygon([[0, 10.5], [9.5, 0], [0, -10.5], [-9.5, 0]]);
    } else if (name == "bambu") {
        // Ikon kiub/blok 4 bahagian gaya pencetak 3D (seperti inspirasi gambar rujukan)
        difference() {
            square([18.0, 20.0], center = true);
            translate([-9.5, -0.9]) square([19.0, 1.8]);
            translate([-0.9, -10.5]) square([1.8, 21.0]);
        }
    } else if (name == "badge") {
        difference() {
            circle(r = 10.2);
            circle(r = 7.4);
        }
        circle(r = 4.6);
    }
}

module main_text_2d(apply_offset = true) {
    cx = apply_offset ? (eff_zone_cx + text_offset_x) : 0;
    cy = apply_offset ? main_pos_y : 0;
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
    cx = apply_offset ? (eff_zone_cx + subtitle_offset_x) : 0;
    cy = apply_offset ? sub_pos_y : 0;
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

module graphic_2d() {
    union() {
        main_text_2d(true);
        if (has_sub) {
            subtitle_text_2d(true);
        }
        if (has_icon) {
            translate([-plate_length / 2 + 21.0, 0])
                icon_shape_2d(icon_name);
        }
    }
}

module graphic_2d_facedown() {
    // Cermin melintang supaya apabila dicetak TERTELANGKUP di Z=0 dan diterbalikkan, teks terbaca dari kiri ke kanan
    mirror([1, 0, 0])
        graphic_2d();
}

module plate_rect_2d() {
    r = min(plate_corner_radius, 3.0);
    hull() {
        for (sx = [-1, 1], sy = [-1, 1]) {
            translate([sx * (plate_length / 2 - r), sy * (plate_height / 2 - r)])
                circle(r = r);
        }
    }
}

// Bahagian 2A: Badan plat muka rata (dicetak tertelangkup Z=0, berlubang flush 0.6mm untuk teks)
module part_plate_body() {
    difference() {
        linear_extrude(height = plate_thickness)
            plate_rect_2d();
        translate([0, 0, -0.05])
            linear_extrude(height = text_flush_depth + 0.05)
                graphic_2d_facedown();
    }
}

// Bahagian 2B: Teks & ikon rata (Z = 0.0 .. 0.6 mm — hanya 3 lapisan @ 0.20mm!)
module part_plate_text() {
    linear_extrude(height = text_flush_depth)
        graphic_2d_facedown();
}

// Versi tegak untuk pratonton terpasang di dalam rel pemegang
module part_plate_body_upright() {
    difference() {
        linear_extrude(height = plate_thickness)
            plate_rect_2d();
        translate([0, 0, plate_thickness - text_flush_depth])
            linear_extrude(height = text_flush_depth + 0.05)
                graphic_2d();
    }
}

module part_plate_text_upright() {
    translate([0, 0, plate_thickness - text_flush_depth])
        linear_extrude(height = text_flush_depth)
            graphic_2d();
}

module assembled_preview() {
    // 1. Putar pemegang supaya berdiri rata di atas meja Z=0, berpusat pada X=0, menghadap -Y
    color("#D96B27")
        translate([-stand_length / 2, 0, 0])
            rotate([90, 0, 90])
                part_stand();

    // 2. Masukkan plat & teks tepat ke dalam slot 72° dengan toleransi 0.2mm di keliling
    u_mid  = bottom_rail_wall + stand_slot_height / 2;
    n_back = stand_wall + slot_clearance / 2;
    pos_y  = u_mid * cos(stand_angle) - n_back * sin(stand_angle);
    pos_z  = u_mid * sin(stand_angle) + n_back * cos(stand_angle);

    translate([0, pos_y, pos_z])
        rotate([stand_angle, 0, 0]) {
            color("#1B2028") part_plate_body_upright();
            color("#F4C430") part_plate_text_upright();
        }
}

// ============================================================================
// PENGELUARAN AKHIR MENGIKUT MOD
// ============================================================================
if (export_part == "stand") {
    part_stand();
} else if (export_part == "plate_body") {
    part_plate_body();
} else if (export_part == "plate_text") {
    part_plate_text();
} else if (export_part == "probe_main") {
    linear_extrude(height = 1)
        main_text_2d(false);
} else if (export_part == "probe_subtitle") {
    linear_extrude(height = 1)
        subtitle_text_2d(false);
} else {
    assembled_preview();
}
