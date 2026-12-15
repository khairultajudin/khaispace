// ============================================================================
// KAI CAD Studio — Model Parametrik Perumah Tombol Kepit (Clamshell Shaft Knob)
// Status: DISAHKAN PENUH — Sedia Untuk TinkerCAD & Cetakan 3D
// Semua ukuran dalam milimeter (mm).
// ============================================================================

$fn = 64;

// --- Mod Eksport / Paparan ("kedua_dua" | "separuh_skru" | "separuh_licin") ---
mod_paparan = "kedua_dua";
jarak_susun_y = 56.0;

// ============================================================================
// A. DIMENSI LUAR KESELURUHAN [DISAHKAN]
// ============================================================================
L_luar           = 44.5;  // Panjang keseluruhan sepanjang paksi batang (X)
W_luar           = 46.0;  // Lebar keseluruhan merentasi satah belahan (Y)
H_jumlah         = 46.0;  // Jumlah tinggi apabila kedua-dua belah dicantum
H_skru           = 23.0;  // Tinggi Separuh Skru
H_licin          = 23.0;  // Tinggi Separuh Licin
t_dinding        = 2.6;   // Tebal dinding kulit luar

R_bahu_depan     = 13.5;  // Lengkung bahu luar sebelah lubang masuk
R_kubah_belakang = 14.5;  // Lengkung bahu luar sebelah hujung belakang tertutup

// ============================================================================
// B. GEOMETRI LUBANG BATANG & DINDING PENGHADANG DALAMAN [DISAHKAN]
// ============================================================================
D_lubang_masuk      = 16.0; // Diameter lubang masuk batang & lekuk tengah (16mm)
t_dinding_dalam     = 2.0;  // Tebal dinding/tulang penghadang dalaman (2mm)
jarak_dua_dinding   = 13.0; // Jarak bersih antara dua dinding tengah (13mm, berpusat)
jarak_ke_rib_ketiga = 4.6;  // Jarak dari dinding tengah ke penghadang ke-3 (4.6mm)

x_dinding_depan     = (L_luar - jarak_dua_dinding) / 2 - t_dinding_dalam; // 13.75 mm
x_dinding_belakang  = (L_luar + jarak_dua_dinding) / 2;                   // 28.75 mm
x_penghadang_ketiga = x_dinding_depan - jarak_ke_rib_ketiga - t_dinding_dalam; // 7.15 mm

D_alur_4_6mm        = 16.0; // Mengikut D_lubang_masuk = 16.0mm

// ============================================================================
// C. TIANG SKRU M3x12mm SELF-TAPPING DIPERKUKUH [DISAHKAN]
// ============================================================================
D_cbore         = 6.5;   // Diameter 4 lubang benam kepala skru luar
P_lebar         = 24.0;  // Jarak skru kiri-ke-kanan (segi empat sama 24mm)
P_panjang       = 24.0;  // Jarak skru depan-ke-belakang (segi empat sama 24mm)
X_skru_depan    = (L_luar - P_panjang) / 2; // 10.25 mm (berpusat di tengah objek)
X_skru_belakang = X_skru_depan + P_panjang; // 34.25 mm

D_benang        = 3.0;   // Skru M3 self-tapping
L_skru          = 12.0;  // Panjang skru M3 = 12mm
D_tembus        = 3.3;   // Lubang tembus longgar badan skru M3 (Separuh Skru)
ID_pilot        = 2.5;   // Lubang pilot optimum cetakan 3D untuk M3 self-tapping
H_baki_skru     = 5.5;   // Tebal plastik bawah kepala skru (6.5mm benang keluar)
dalam_pilot     = 9.0;   // Kedalaman lubang pilot buta (Separuh Licin)

// Penambahbaikan kekuatan cetakan 3D:
OD_boss         = 8.0;   // Dinding tebal penuh (tangen tepat dengan saluran Ø16mm)
t_gusset        = 2.6;   // Tebal tulang gusset sokongan ke dinding luar & hujung

// ============================================================================
// MODUL GEOMETRI PUSINGAN (BODY OF REVOLUTION SEPANJANG PAKSI X)
// ============================================================================

module profil_meridian_simetri_2d(L, R_luar, r_depan, r_belakang) {
    r_d = min(r_depan, R_luar - 1.0);
    r_b = min(r_belakang, L - r_d - 0.5);
    hull() {
        for (sx = [-1, 1]) {
            translate([sx * (R_luar - r_d), r_d])
                circle(r = r_d);
        }
        translate([-(R_luar - r_d), 0])
            square([2 * (R_luar - r_d), r_d]);

        translate([0, L - r_b])
            scale([R_luar, r_b])
                circle(r = 1.0);
    }
}

module separuh_badan_padat(L, W, H, r_depan, r_belakang) {
    R_luar = W / 2;
    scale([1, 1, H / R_luar])
        rotate([90, 0, 90])
            rotate_extrude(angle = 180)
                intersection() {
                    profil_meridian_simetri_2d(L, R_luar, r_depan, r_belakang);
                    translate([0, -1]) square([R_luar + 2, L + 3]);
                }
}

module kulit_separuh_badan(L, W, H, tebal, r_depan, r_belakang) {
    R_luar = W / 2;
    scale([1, 1, H / R_luar])
        rotate([90, 0, 90])
            rotate_extrude(angle = 180)
                intersection() {
                    difference() {
                        profil_meridian_simetri_2d(L, R_luar, r_depan, r_belakang);
                        translate([0, tebal])
                            profil_meridian_simetri_2d(
                                L - 2 * tebal,
                                R_luar - tebal,
                                max(1.0, r_depan - tebal),
                                max(1.0, r_belakang - tebal)
                            );
                    }
                    translate([0, -1]) square([R_luar + 2, L + 3]);
                }
}

function senarai_pusat_skru() = [
    [X_skru_depan,    -P_lebar / 2],
    [X_skru_depan,     P_lebar / 2],
    [X_skru_belakang, -P_lebar / 2],
    [X_skru_belakang,  P_lebar / 2]
];

module struktur_dalaman_mentah(H) {
    // 1. Dinding Tengah A (sebelah lubang masuk) — merentasi lebar penuh
    translate([x_dinding_depan, -W_luar / 2, 0])
        cube([t_dinding_dalam, W_luar, H]);

    // 2. Dinding Tengah B (sebelah belakang) — merentasi lebar penuh
    translate([x_dinding_belakang, -W_luar / 2, 0])
        cube([t_dinding_dalam, W_luar, H]);

    // 3. Penghadang Ketiga — sebelah D_lubang_masuk sahaja (antara dua tiang skru hadapan)
    translate([x_penghadang_ketiga, -P_lebar / 2, 0])
        cube([t_dinding_dalam, P_lebar, H]);

    // 4. Empat tiang boss tebal
    for (p = senarai_pusat_skru()) {
        translate([p[0], p[1], 0])
            cylinder(d = OD_boss, h = H);
    }

    // 5. Tulang gusset luaran (dari setiap tiang boss terus ke dinding kulit luar tepi Y)
    for (p = senarai_pusat_skru()) {
        arah_y = (p[1] > 0) ? 1 : -1;
        y_mula = (arah_y > 0) ? p[1] : -W_luar / 2;
        lebar_gusset_y = (W_luar / 2) - abs(p[1]);
        translate([p[0] - t_gusset / 2, y_mula, 0])
            cube([t_gusset, lebar_gusset_y, H]);
    }

    // 6. Tulang gusset paksi X (mengikat boss belakang ke dinding belakang & boss depan ke dinding depan)
    for (sy = [-1, 1]) {
        y_pos = sy * (P_lebar / 2) - t_gusset / 2;
        translate([x_dinding_belakang, y_pos, 0])
            cube([L_luar - x_dinding_belakang, t_gusset, H]);
        translate([0, y_pos, 0])
            cube([x_dinding_depan + t_dinding_dalam, t_gusset, H]);
    }
}

module tolakan_saluran_batang() {
    panjang_lekuk_batang = x_dinding_belakang + t_dinding_dalam + 1.5;

    translate([-1.0, 0, 0])
        rotate([0, 90, 0])
            cylinder(d = D_lubang_masuk, h = panjang_lekuk_batang + 1.0);

    if (D_alur_4_6mm > D_lubang_masuk) {
        x_mula_alur = x_penghadang_ketiga + t_dinding_dalam;
        translate([x_mula_alur, 0, 0])
            rotate([0, 90, 0])
                cylinder(d = D_alur_4_6mm, h = jarak_ke_rib_ketiga);
    }
}

// ============================================================================
// KOMPONEN 1: SEPARUH SKRU (LUBANG TEMBUS + COUNTERBORE Ø6.5mm LUAR)
// ============================================================================
module separuh_skru() {
    difference() {
        intersection() {
            separuh_badan_padat(L_luar, W_luar, H_skru, R_bahu_depan, R_kubah_belakang);
            union() {
                kulit_separuh_badan(L_luar, W_luar, H_skru, t_dinding, R_bahu_depan, R_kubah_belakang);
                struktur_dalaman_mentah(H_skru);
            }
        }

        tolakan_saluran_batang();

        for (p = senarai_pusat_skru()) {
            translate([p[0], p[1], -0.5])
                cylinder(d = D_tembus, h = H_skru + 1.0);
            translate([p[0], p[1], H_baki_skru])
                cylinder(d = D_cbore, h = H_skru + 1.0);
        }
    }
}

// ============================================================================
// KOMPONEN 2: SEPARUH PENUTUP LICIN (KUBAH LICIN + TIANG BOSS BUTA)
// ============================================================================
module separuh_licin() {
    difference() {
        intersection() {
            separuh_badan_padat(L_luar, W_luar, H_licin, R_bahu_depan, R_kubah_belakang);
            union() {
                kulit_separuh_badan(L_luar, W_luar, H_licin, t_dinding, R_bahu_depan, R_kubah_belakang);
                struktur_dalaman_mentah(H_licin);
            }
        }

        tolakan_saluran_batang();

        // Lubang pilot buta dengan hujung tirus 45° supaya cetakan 3D tidak memerlukan support
        for (p = senarai_pusat_skru()) {
            translate([p[0], p[1], -0.5])
                cylinder(d = ID_pilot, h = dalam_pilot + 0.5);
            translate([p[0], p[1], dalam_pilot - 0.01])
                cylinder(d1 = ID_pilot, d2 = 0, h = ID_pilot / 2);
        }
    }
}

// ============================================================================
// SUSUNAN EKSPORT (SATAH BELAHAN RATA Z=0 MENGHADAP BAWAH — SEDIA CETAK 3D)
// ============================================================================
if (mod_paparan == "separuh_skru") {
    separuh_skru();
} else if (mod_paparan == "separuh_licin") {
    separuh_licin();
} else {
    translate([0, -jarak_susun_y / 2, 0]) separuh_skru();
    translate([0,  jarak_susun_y / 2, 0]) separuh_licin();
}
