"""Penjana automatik papan nama meja 3D parametrik untuk pesanan TikTok Shop.

Menyokong 3 gaya:
  - slide    (Lalai — Gaya A: Executive Slide-In Plaque, plat muka rata 3 lapisan AMS)
  - wedge    (Gaya B: Classic Framed Wedge, bongkah condong berbingkai serif timbul)
  - standing (Templat asal huruf berdiri desk_name_sign.scad)
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import struct
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


SCRIPT_DIR = Path(__file__).resolve().parent
DEFAULT_ORDERS_DIR = SCRIPT_DIR / "orders"

STYLE_TEMPLATES = {
    "slide": SCRIPT_DIR / "slide_plaque.scad",
    "wedge": SCRIPT_DIR / "framed_wedge.scad",
    "standing": SCRIPT_DIR / "desk_name_sign.scad",
}

STYLE_DEFAULT_FONTS = {
    "slide": ("Rockwell:style=Bold", "Arial:style=Bold"),
    "wedge": ("Georgia:style=Bold", "Georgia:style=Bold"),
    "standing": ("Arial:style=Bold", "Arial:style=Bold"),
}

VALID_ICONS = ("none", "star", "flask", "book", "gear", "badge", "diamond", "bambu")

_OPENSCAD_CANDIDATES = (
    Path(r"C:\Program Files\OpenSCAD\openscad.com"),
    Path(r"C:\Program Files\OpenSCAD\openscad.exe"),
    Path(r"C:\Program Files (x86)\OpenSCAD\openscad.com"),
    Path(r"C:\Program Files (x86)\OpenSCAD\openscad.exe"),
)


def resolve_openscad(explicit_path: Optional[str] = None) -> str:
    """Cari laluan binari CLI OpenSCAD di sistem Windows."""
    if explicit_path:
        p = Path(explicit_path)
        if p.is_file():
            return str(p)
        found = shutil.which(explicit_path)
        if found:
            return found
        raise FileNotFoundError(f"Binari OpenSCAD tidak dijumpai: {explicit_path}")

    for name in ("openscad.com", "openscad", "openscad.exe"):
        found = shutil.which(name)
        if found:
            return found

    for candidate in _OPENSCAD_CANDIDATES:
        if candidate.is_file():
            return str(candidate)

    raise FileNotFoundError("OpenSCAD CLI tidak dijumpai di PATH atau Program Files.")


def sanitize_order_slug(text: str) -> str:
    """Tukar nama pelanggan menjadi nama subfolder yang bersih dan selamat."""
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "_", text.strip().lower()).strip("_")
    return cleaned or "order"


def format_scad_literal(val: Any) -> str:
    """Format nilai Python menjadi literal OpenSCAD UTF-8 (menyokong Unicode seperti •)."""
    if isinstance(val, bool):
        return "true" if val else "false"
    if isinstance(val, (int, float)):
        return str(val)
    text = str(val)
    out: List[str] = ['"']
    for ch in text:
        code = ord(ch)
        if ch == "\\":
            out.append("\\\\")
        elif ch == '"':
            out.append('\\"')
        elif ch == "\n":
            out.append("\\n")
        elif ch == "\r":
            out.append("\\r")
        elif ch == "\t":
            out.append("\\t")
        elif code > 127:
            out.append(f"\\u{code:04x}")
        else:
            out.append(ch)
    out.append('"')
    return "".join(out)


def read_stl_bounds(stl_path: Path) -> Tuple[float, float, float, float, float, float]:
    """Baca kotak sempadan (min_x, max_x, min_y, max_y, min_z, max_z) daripada STL binari/ASCII."""
    data = stl_path.read_bytes()
    if not data:
        raise ValueError(f"Fail STL kosong: {stl_path}")

    xs: List[float] = []
    ys: List[float] = []
    zs: List[float] = []

    if data[:5] == b"solid" and b"facet normal" in data[:256]:
        for line in data.decode("utf-8", errors="ignore").splitlines():
            stripped = line.strip()
            if stripped.startswith("vertex "):
                parts = stripped.split()
                if len(parts) == 4:
                    xs.append(float(parts[1]))
                    ys.append(float(parts[2]))
                    zs.append(float(parts[3]))
    else:
        tri_count = struct.unpack_from("<I", data, 80)[0]
        offset = 84
        for _ in range(tri_count):
            for v in range(3):
                vx, vy, vz = struct.unpack_from("<fff", data, offset + 12 + v * 12)
                xs.append(vx)
                ys.append(vy)
                zs.append(vz)
            offset += 50

    if not xs:
        raise ValueError(f"Tiada bucu geometri ditemui dalam STL: {stl_path}")

    return min(xs), max(xs), min(ys), max(ys), min(zs), max(zs)


def run_openscad_wrapper(
    openscad_bin: str,
    scad_path: Path,
    output_path: Path,
    defines: Dict[str, Any],
    work_dir: Path,
    job_tag: str,
    extra_args: Optional[List[str]] = None,
) -> None:
    """Jana fail pembalut UTF-8 sementara supaya aksara Unicode sentiasa tepat dalam OpenSCAD 2021.01."""
    wrapper_lines = [f"include <{scad_path.resolve().as_posix()}>"]
    for key, val in defines.items():
        wrapper_lines.append(f"{key} = {format_scad_literal(val)};")
    wrapper_path = work_dir / f"wrap_{job_tag}.scad"
    wrapper_path.write_text("\n".join(wrapper_lines) + "\n", encoding="utf-8")

    cmd: List[str] = [openscad_bin, "--hardwarnings"]
    if extra_args:
        cmd.extend(extra_args)
    cmd.extend(["-o", str(output_path), str(wrapper_path)])

    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(
            f"OpenSCAD gagal menghasilkan {output_path.name} (kod={proc.returncode}):\n"
            f"{proc.stderr.strip() or proc.stdout.strip()}"
        )


def measure_text_bounds(
    openscad_bin: str,
    scad_path: Path,
    probe_mode: str,
    defines: Dict[str, Any],
    tmp_dir: Path,
    tag: str,
) -> Tuple[float, float, float, float]:
    """Ukur lebar & tinggi sebenar tulisan melalui OpenSCAD STL sementara."""
    probe_stl = tmp_dir / f"{probe_mode}_{tag}.stl"
    probe_defines = dict(defines)
    probe_defines["export_part"] = probe_mode
    probe_defines["standing_preview"] = False
    run_openscad_wrapper(openscad_bin, scad_path, probe_stl, probe_defines, tmp_dir, f"{probe_mode}_{tag}")
    min_x, max_x, min_y, max_y, _, _ = read_stl_bounds(probe_stl)
    return min_x, max_x, min_y, max_y


def fit_text_size_for_width(
    openscad_bin: str,
    scad_path: Path,
    probe_mode: str,
    size_key: str,
    initial_size: float,
    min_size: float,
    usable_width: float,
    base_defines: Dict[str, Any],
    tmp_dir: Path,
    label: str,
) -> Tuple[float, float, float, float, float, bool]:
    """Ukur lebar teks dan kecilkan saiz fon secara automatik jika melebihi ruang boleh guna."""
    defs = dict(base_defines)
    defs[size_key] = initial_size
    mn_x, mx_x, mn_y, mx_y = measure_text_bounds(
        openscad_bin, scad_path, probe_mode, defs, tmp_dir, f"{label}_0"
    )
    width = mx_x - mn_x
    eff_size = initial_size
    scaled = False

    if width > usable_width:
        ratio = usable_width / width
        eff_size = round(max(min_size, initial_size * ratio), 2)
        defs[size_key] = eff_size
        mn_x, mx_x, mn_y, mx_y = measure_text_bounds(
            openscad_bin, scad_path, probe_mode, defs, tmp_dir, f"{label}_1"
        )
        width = mx_x - mn_x
        scaled = True

    optical_offset_x = round(-(mn_x + mx_x) / 2.0, 3)
    return eff_size, optical_offset_x, round(width, 2), round(mx_y - mn_y, 2), scaled


def export_jobs_parallel(
    openscad_bin: str,
    scad_path: Path,
    jobs: List[Tuple[str, Path, Dict[str, Any], List[str]]],
    tmp_dir: Path,
) -> None:
    """Jalankan semua tugasan eksport STL & PNG secara serentak."""
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = [
            pool.submit(
                run_openscad_wrapper,
                openscad_bin,
                scad_path,
                out_p,
                defs,
                tmp_dir,
                tag.replace(".", "_"),
                extra,
            )
            for tag, out_p, defs, extra in jobs
        ]
        for fut in futures:
            fut.result()


def generate_slide_order(
    args: argparse.Namespace,
    openscad_bin: str,
    scad_path: Path,
    order_dir: Path,
    slug: str,
    main_font: str,
    sub_font: str,
) -> Dict[str, Any]:
    """Jana Gaya A — Executive Slide-In Plaque (stand.stl, plate_body.stl, plate_text.stl)."""
    main_text = args.main_text.strip()
    subtitle_text = args.subtitle.strip()
    has_sub = bool(subtitle_text)
    has_icon = args.icon != "none"

    plate_length = 199.0
    plate_height = 46.5
    stand_length = 200.0
    text_zone_cx = 15.0 if has_icon else 0.0
    usable_w = 144.0 if has_icon else 177.0

    start_main_size = float(args.main_size) if args.main_size > 0 else (14.5 if has_sub else 18.0)
    start_sub_size = float(args.subtitle_size) if args.subtitle_size > 0 else 7.2

    defines: Dict[str, Any] = {
        "main_text": main_text,
        "subtitle_text": subtitle_text,
        "font_name": main_font,
        "subtitle_font_name": sub_font,
        "icon_name": args.icon,
        "plate_length": plate_length,
        "plate_height": plate_height,
        "stand_length": stand_length,
        "text_zone_center_x": text_zone_cx,
        "main_font_size": start_main_size,
        "subtitle_font_size": start_sub_size,
    }

    with tempfile.TemporaryDirectory() as td:
        tmp_dir = Path(td)
        eff_main_size, text_off_x, main_w, main_h, main_scaled = fit_text_size_for_width(
            openscad_bin,
            scad_path,
            "probe_main",
            "main_font_size",
            start_main_size,
            7.5,
            usable_w,
            defines,
            tmp_dir,
            "slide_main",
        )
        defines["main_font_size"] = eff_main_size
        defines["text_offset_x"] = text_off_x

        eff_sub_size = 0.0
        sub_off_x = 0.0
        sub_w = 0.0
        sub_scaled = False
        if has_sub:
            eff_sub_size, sub_off_x, sub_w, _, sub_scaled = fit_text_size_for_width(
                openscad_bin,
                scad_path,
                "probe_subtitle",
                "subtitle_font_size",
                start_sub_size,
                4.8,
                usable_w,
                defines,
                tmp_dir,
                "slide_sub",
            )
            defines["subtitle_font_size"] = eff_sub_size
            defines["subtitle_offset_x"] = sub_off_x

        jobs: List[Tuple[str, Path, Dict[str, Any], List[str]]] = [
            ("stand.stl", order_dir / "stand.stl", {**defines, "export_part": "stand"}, []),
            ("plate_body.stl", order_dir / "plate_body.stl", {**defines, "export_part": "plate_body"}, []),
            ("plate_text.stl", order_dir / "plate_text.stl", {**defines, "export_part": "plate_text"}, []),
            ("preview.stl", order_dir / "preview.stl", {**defines, "export_part": "preview"}, []),
            (
                "preview_front.png",
                order_dir / "preview_front.png",
                {**defines, "export_part": "preview", "standing_preview": True},
                ["--imgsize=1400,700", "--camera=0,-2,25,80,0,4,330", "--projection=p"],
            ),
            (
                "preview_angle.png",
                order_dir / "preview_angle.png",
                {**defines, "export_part": "preview", "standing_preview": True},
                ["--imgsize=1400,700", "--camera=0,4,24,66,0,28,345", "--projection=p"],
            ),
        ]
        export_jobs_parallel(openscad_bin, scad_path, jobs, tmp_dir)

    stand_b = read_stl_bounds(order_dir / "stand.stl")
    body_b = read_stl_bounds(order_dir / "plate_body.stl")
    text_b = read_stl_bounds(order_dir / "plate_text.stl")

    return {
        "order_slug": slug,
        "style": "slide",
        "style_label": "Gaya A — Executive Slide-In Plaque",
        "main_text": main_text,
        "subtitle_text": subtitle_text,
        "icon": args.icon,
        "font_name": main_font,
        "subtitle_font_name": sub_font,
        "auto_scaled_to_fit": main_scaled or sub_scaled,
        "dimensions_mm": {
            "stand_length": stand_length,
            "stand_angle_deg": 72.0,
            "stand_slot_height": 47.3,
            "slot_clearance": 0.4,
            "plate_length": plate_length,
            "plate_height": plate_height,
            "plate_thickness": 2.6,
            "text_flush_depth": 0.6,
            "main_font_size_effective": eff_main_size,
            "main_text_width": main_w,
            "main_text_height": main_h,
            "subtitle_font_size_effective": eff_sub_size,
            "subtitle_text_width": sub_w,
        },
        "stl_bounds_mm": {
            "stand": _bounds_dict(stand_b),
            "plate_body": _bounds_dict(body_b),
            "plate_text": _bounds_dict(text_b),
        },
        "bambu_a1_plate_fit_256mm": True,
        "ams_lite_color_layers_plate": "3 lapisan pertama @ 0.20mm (Z=0.0..0.6mm tertelangkup)",
        "files": {
            "stand_stl": str(order_dir / "stand.stl"),
            "plate_body_stl": str(order_dir / "plate_body.stl"),
            "plate_text_stl": str(order_dir / "plate_text.stl"),
            "preview_stl": str(order_dir / "preview.stl"),
            "preview_front_png": str(order_dir / "preview_front.png"),
            "preview_angle_png": str(order_dir / "preview_angle.png"),
        },
    }


def generate_wedge_order(
    args: argparse.Namespace,
    openscad_bin: str,
    scad_path: Path,
    order_dir: Path,
    slug: str,
    main_font: str,
    sub_font: str,
) -> Dict[str, Any]:
    """Jana Gaya B — Classic Framed Wedge (wedge_body.stl, wedge_accent.stl)."""
    main_text = args.main_text.strip()
    subtitle_text = args.subtitle.strip()
    has_sub = bool(subtitle_text)

    wedge_length = 200.0
    wedge_height = 45.0
    usable_w = 176.4

    start_main_size = float(args.main_size) if args.main_size > 0 else (14.5 if has_sub else 18.5)
    start_sub_size = float(args.subtitle_size) if args.subtitle_size > 0 else 7.0

    defines: Dict[str, Any] = {
        "main_text": main_text,
        "subtitle_text": subtitle_text,
        "font_name": main_font,
        "subtitle_font_name": sub_font,
        "wedge_length": wedge_length,
        "wedge_height": wedge_height,
        "main_font_size": start_main_size,
        "subtitle_font_size": start_sub_size,
    }

    with tempfile.TemporaryDirectory() as td:
        tmp_dir = Path(td)
        eff_main_size, text_off_x, main_w, main_h, main_scaled = fit_text_size_for_width(
            openscad_bin,
            scad_path,
            "probe_main",
            "main_font_size",
            start_main_size,
            7.5,
            usable_w,
            defines,
            tmp_dir,
            "wedge_main",
        )
        defines["main_font_size"] = eff_main_size
        defines["text_offset_x"] = text_off_x

        eff_sub_size = 0.0
        sub_off_x = 0.0
        sub_w = 0.0
        sub_scaled = False
        if has_sub:
            eff_sub_size, sub_off_x, sub_w, _, sub_scaled = fit_text_size_for_width(
                openscad_bin,
                scad_path,
                "probe_subtitle",
                "subtitle_font_size",
                start_sub_size,
                4.8,
                usable_w,
                defines,
                tmp_dir,
                "wedge_sub",
            )
            defines["subtitle_font_size"] = eff_sub_size
            defines["subtitle_offset_x"] = sub_off_x

        jobs: List[Tuple[str, Path, Dict[str, Any], List[str]]] = [
            ("wedge_body.stl", order_dir / "wedge_body.stl", {**defines, "export_part": "wedge_body"}, []),
            ("wedge_accent.stl", order_dir / "wedge_accent.stl", {**defines, "export_part": "wedge_accent"}, []),
            ("preview.stl", order_dir / "preview.stl", {**defines, "export_part": "preview"}, []),
            (
                "preview_front.png",
                order_dir / "preview_front.png",
                {**defines, "export_part": "preview"},
                ["--imgsize=1400,700", "--camera=0,14,22,74,0,4,335", "--projection=p"],
            ),
            (
                "preview_angle.png",
                order_dir / "preview_angle.png",
                {**defines, "export_part": "preview"},
                ["--imgsize=1400,700", "--camera=0,14,22,62,0,28,350", "--projection=p"],
            ),
        ]
        export_jobs_parallel(openscad_bin, scad_path, jobs, tmp_dir)

    body_b = read_stl_bounds(order_dir / "wedge_body.stl")
    accent_b = read_stl_bounds(order_dir / "wedge_accent.stl")

    return {
        "order_slug": slug,
        "style": "wedge",
        "style_label": "Gaya B — Classic Framed Wedge",
        "main_text": main_text,
        "subtitle_text": subtitle_text,
        "font_name": main_font,
        "subtitle_font_name": sub_font,
        "auto_scaled_to_fit": main_scaled or sub_scaled,
        "dimensions_mm": {
            "wedge_length": wedge_length,
            "wedge_height": wedge_height,
            "wedge_angle_deg": 65.0,
            "wedge_base_depth": 38.0,
            "accent_relief_depth": 1.5,
            "main_font_size_effective": eff_main_size,
            "main_text_width": main_w,
            "main_text_height": main_h,
            "subtitle_font_size_effective": eff_sub_size,
            "subtitle_text_width": sub_w,
        },
        "stl_bounds_mm": {
            "wedge_body": _bounds_dict(body_b),
            "wedge_accent": _bounds_dict(accent_b),
        },
        "bambu_a1_plate_fit_256mm": True,
        "files": {
            "wedge_body_stl": str(order_dir / "wedge_body.stl"),
            "wedge_accent_stl": str(order_dir / "wedge_accent.stl"),
            "preview_stl": str(order_dir / "preview.stl"),
            "preview_front_png": str(order_dir / "preview_front.png"),
            "preview_angle_png": str(order_dir / "preview_angle.png"),
        },
    }


def generate_standing_order(
    args: argparse.Namespace,
    openscad_bin: str,
    scad_path: Path,
    order_dir: Path,
    slug: str,
    main_font: str,
    sub_font: str,
) -> Dict[str, Any]:
    """Jana templat asal huruf berdiri (desk_name_sign.scad)."""
    main_text = args.main_text.strip()
    subtitle_text = args.subtitle.strip()
    eff_letter_height = float(args.main_size) if args.main_size > 0 else 28.0
    eff_subtitle_height = float(args.subtitle_size) if args.subtitle_size > 0 else 5.2
    eff_base_height = max(float(args.base_height), 10.0) if subtitle_text else float(args.base_height)

    base_defines: Dict[str, Any] = {
        "main_text": main_text,
        "subtitle_text": subtitle_text,
        "font_name": main_font,
        "subtitle_font_name": sub_font,
        "letter_height": eff_letter_height,
        "letter_depth": float(args.letter_depth),
        "text_face_depth": float(args.text_face_depth),
        "base_height": float(args.base_height),
        "base_depth": float(args.base_depth),
        "base_padding_x": float(args.padding_x),
        "subtitle_height": eff_subtitle_height,
    }

    with tempfile.TemporaryDirectory() as td:
        tmp_dir = Path(td)
        min_x, max_x, _, max_y = measure_text_bounds(
            openscad_bin, scad_path, "probe_main", base_defines, tmp_dir, "st_main0"
        )
        raw_text_w = max_x - min_x
        auto_scaled = False
        if args.max_width > 0 and (raw_text_w + 2.0 * args.padding_x) > args.max_width:
            usable_w = max(40.0, args.max_width - 2.0 * args.padding_x)
            eff_letter_height = round(eff_letter_height * (usable_w / raw_text_w), 2)
            base_defines["letter_height"] = eff_letter_height
            auto_scaled = True
            min_x, max_x, _, max_y = measure_text_bounds(
                openscad_bin, scad_path, "probe_main", base_defines, tmp_dir, "st_main1"
            )
            raw_text_w = max_x - min_x

        exact_base_w = round(raw_text_w + 2.0 * args.padding_x, 2)
        text_offset_x = round(-(min_x + max_x) / 2.0, 3)

        subtitle_offset_x = 0.0
        if subtitle_text:
            s_min_x, s_max_x, _, _ = measure_text_bounds(
                openscad_bin, scad_path, "probe_subtitle", base_defines, tmp_dir, "st_sub0"
            )
            subtitle_w = s_max_x - s_min_x
            max_sub_w = exact_base_w - 2.0 * max(6.0, args.padding_x * 0.8)
            if subtitle_w > max_sub_w:
                eff_subtitle_height = round(eff_subtitle_height * (max_sub_w / subtitle_w), 2)
                base_defines["subtitle_height"] = eff_subtitle_height
                s_min_x, s_max_x, _, _ = measure_text_bounds(
                    openscad_bin, scad_path, "probe_subtitle", base_defines, tmp_dir, "st_sub1"
                )
            subtitle_offset_x = round(-(s_min_x + s_max_x) / 2.0, 3)

        final_defines = {
            **base_defines,
            "base_width": exact_base_w,
            "text_offset_x": text_offset_x,
            "subtitle_offset_x": subtitle_offset_x,
        }

        sign_total_h = max(eff_base_height + eff_letter_height, float(max_y))
        cam_z = round(sign_total_h * 0.48, 2)
        cam_y = round(-float(args.base_depth) * 0.45, 2)
        dist_front = round(max(160.0, exact_base_w * 1.48, sign_total_h * 3.1), 1)
        dist_angle = round(max(175.0, exact_base_w * 1.58, sign_total_h * 3.3), 1)

        jobs: List[Tuple[str, Path, Dict[str, Any], List[str]]] = [
            ("base.stl", order_dir / "base.stl", {**final_defines, "export_part": "base", "standing_preview": False}, []),
            ("text.stl", order_dir / "text.stl", {**final_defines, "export_part": "text", "standing_preview": False}, []),
            ("preview.stl", order_dir / "preview.stl", {**final_defines, "export_part": "preview", "standing_preview": False}, []),
            (
                "preview_front.png",
                order_dir / "preview_front.png",
                {**final_defines, "export_part": "preview", "standing_preview": True},
                ["--imgsize=1400,700", f"--camera=0,{cam_y},{cam_z},84,0,4,{dist_front}", "--projection=p"],
            ),
            (
                "preview_angle.png",
                order_dir / "preview_angle.png",
                {**final_defines, "export_part": "preview", "standing_preview": True},
                ["--imgsize=1400,700", f"--camera=0,{cam_y},{cam_z},68,0,28,{dist_angle}", "--projection=p"],
            ),
        ]
        export_jobs_parallel(openscad_bin, scad_path, jobs, tmp_dir)

    base_b = read_stl_bounds(order_dir / "base.stl")
    text_b = read_stl_bounds(order_dir / "text.stl")

    return {
        "order_slug": slug,
        "style": "standing",
        "style_label": "Gaya Asal — 3D Standing Letters",
        "main_text": main_text,
        "subtitle_text": subtitle_text,
        "font_name": main_font,
        "subtitle_font_name": sub_font,
        "auto_scaled_to_fit": auto_scaled,
        "dimensions_mm": {
            "base_width": exact_base_w,
            "base_depth": float(args.base_depth),
            "base_height_effective": eff_base_height,
            "letter_height_effective": eff_letter_height,
            "letter_depth": float(args.letter_depth),
            "text_face_depth": float(args.text_face_depth),
            "subtitle_height_effective": eff_subtitle_height if subtitle_text else 0.0,
            "total_standing_height": round(base_b[3] - base_b[2], 2),
        },
        "stl_bounds_mm": {
            "base": _bounds_dict(base_b),
            "text": _bounds_dict(text_b),
        },
        "bambu_a1_plate_fit_256mm": exact_base_w <= 250.0,
        "files": {
            "base_stl": str(order_dir / "base.stl"),
            "text_stl": str(order_dir / "text.stl"),
            "preview_stl": str(order_dir / "preview.stl"),
            "preview_front_png": str(order_dir / "preview_front.png"),
            "preview_angle_png": str(order_dir / "preview_angle.png"),
        },
    }


def _bounds_dict(b: Tuple[float, float, float, float, float, float]) -> Dict[str, List[float]]:
    return {
        "x": [round(b[0], 2), round(b[1], 2)],
        "y": [round(b[2], 2), round(b[3], 2)],
        "z": [round(b[4], 2), round(b[5], 2)],
    }


def generate_order(args: argparse.Namespace) -> Dict[str, Any]:
    """Titik pusat penjaan pesanan mengikut gaya (`slide`, `wedge`, atau `standing`)."""
    main_text = args.main_text.strip()
    if not main_text:
        raise ValueError("main_text tidak boleh kosong.")

    style = args.style
    openscad_bin = resolve_openscad(args.openscad)
    scad_path = Path(args.scad).resolve() if args.scad else STYLE_TEMPLATES[style].resolve()
    if not scad_path.is_file():
        raise FileNotFoundError(f"Fail OpenSCAD tidak dijumpai: {scad_path}")

    default_main_font, default_sub_font = STYLE_DEFAULT_FONTS[style]
    main_font = args.font or default_main_font
    sub_font = args.subtitle_font or default_sub_font

    base_slug = sanitize_order_slug(args.order_name or main_text)
    slug = base_slug if args.order_name else f"{base_slug}_{style}"
    order_dir = Path(args.orders_dir).resolve() / slug
    order_dir.mkdir(parents=True, exist_ok=True)

    if style == "slide":
        metadata = generate_slide_order(args, openscad_bin, scad_path, order_dir, slug, main_font, sub_font)
    elif style == "wedge":
        metadata = generate_wedge_order(args, openscad_bin, scad_path, order_dir, slug, main_font, sub_font)
    else:
        metadata = generate_standing_order(args, openscad_bin, scad_path, order_dir, slug, main_font, sub_font)

    (order_dir / "order_info.json").write_text(
        json.dumps(metadata, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    return metadata


def build_parser() -> argparse.ArgumentParser:
    """Bina penghurai hujah CLI."""
    parser = argparse.ArgumentParser(
        description="Jana fail STL sedia cetak Bambu Studio AMS Lite untuk SKU #1 Desk Name Sign."
    )
    parser.add_argument("main_text", help="Nama utama pelanggan (cth: 'CIKGU NABIHAH')")
    parser.add_argument("--subtitle", "-s", default="", help="Teks baris kedua / jawatan (pilihan)")
    parser.add_argument(
        "--style",
        choices=("slide", "wedge", "standing"),
        default="slide",
        help="Gaya rekaan: slide (Gaya A lalai), wedge (Gaya B berbingkai), standing (huruf berdiri)",
    )
    parser.add_argument(
        "--icon",
        choices=VALID_ICONS,
        default="none",
        help="Ikon vektor di kiri plat (untuk --style slide)",
    )
    parser.add_argument("--order-name", "-o", default="", help="Nama folder pesanan tersuai")
    parser.add_argument("--font", default=None, help="Fon nama utama OpenSCAD (pilihan)")
    parser.add_argument("--subtitle-font", default=None, help="Fon subtitle OpenSCAD (pilihan)")
    parser.add_argument("--main-size", type=float, default=0.0, help="Saiz fon nama utama (0 = automatik)")
    parser.add_argument("--subtitle-size", type=float, default=0.0, help="Saiz fon subtitle (0 = automatik)")

    # Parameter khusus untuk gaya asal (`--style standing`)
    parser.add_argument("--letter-depth", type=float, default=16.0, help="[standing] Ketebalan huruf penuh (mm)")
    parser.add_argument("--text-face-depth", type=float, default=2.4, help="[standing] Tebal muka warna huruf (mm)")
    parser.add_argument("--base-height", type=float, default=6.0, help="[standing] Tinggi tapak asas (mm)")
    parser.add_argument("--base-depth", type=float, default=22.0, help="[standing] Kedalaman tapak (mm)")
    parser.add_argument("--padding-x", type=float, default=10.0, help="[standing] Margin kiri & kanan tapak (mm)")
    parser.add_argument("--max-width", type=float, default=240.0, help="[standing] Had lebar plat A1 (mm)")

    parser.add_argument("--scad", default="", help="Laluan fail .scad tersuai (pilihan)")
    parser.add_argument("--orders-dir", default=str(DEFAULT_ORDERS_DIR), help="Folder output orders")
    parser.add_argument("--openscad", default=None, help="Laluan binari OpenSCAD (pilihan)")
    return parser


def main() -> int:
    """Titik masuk CLI."""
    args = build_parser().parse_args()
    meta = generate_order(args)
    dims = meta["dimensions_mm"]
    print(f"[SIAP] {meta['style_label']} -> {meta['order_slug']}")
    print(f"  Nama     : {meta['main_text']}")
    if meta["subtitle_text"]:
        print(f"  Subtitle : {meta['subtitle_text']}")
    if meta["style"] == "slide":
        print(
            f"  Pemegang : {dims['stand_length']} mm ({dims['stand_angle_deg']}°) | "
            f"Plat: {dims['plate_length']}x{dims['plate_height']}x{dims['plate_thickness']} mm"
        )
        print(
            f"  Fon      : {meta['font_name']} ({dims['main_font_size_effective']} mm)"
            + (" [auto-fit]" if meta["auto_scaled_to_fit"] else "")
        )
    elif meta["style"] == "wedge":
        print(
            f"  Bongkah  : {dims['wedge_length']} mm (L) x {dims['wedge_base_depth']} mm (D) x "
            f"{dims['wedge_height']} mm (T), {dims['wedge_angle_deg']}°"
        )
        print(
            f"  Fon      : {meta['font_name']} ({dims['main_font_size_effective']} mm)"
            + (" [auto-fit]" if meta["auto_scaled_to_fit"] else "")
        )
    else:
        print(
            f"  Dimensi  : {dims['base_width']} mm (L) x {dims['base_depth']} mm (D) x "
            f"{dims['total_standing_height']} mm (T)"
        )
    print(f"  Folder   : {Path(next(iter(meta['files'].values()))).parent}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
