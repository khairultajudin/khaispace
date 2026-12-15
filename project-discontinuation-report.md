# Project Discontinuation & Safe Archival Report

**Date:** 2026-11-20 (23:20 MYT / 15:20 UTC)  
**Authorized By:** Khai (autonomous execution)  
**Scope:** Strictly limited to the 5 designated projects (`PixelPop`, `Nano33BLE_AMOLED`, `ESP32-S3 Casing`, `Smart Rain Gauge`, `TikTok Content Analysis`).  
**Workspace Boundary:** `E:\KhaiSpace` (plus authorized read-only rescue copy of `C:\Users\user\.gemini\antigravity-ide\scratch\esp32_s3_touch_amoled_175_casing`).  
**Hub Database:** Supabase project `dpicdhjaabfjbvppmsxk` (`workspace_id = ca116272-0332-46f8-8de5-25df2e91fb3a`).

---

## Executive Summary

| # | Project | Hub Record (`public.projects`) | Before Status | After Status | Backup / Archive Location | Automation Stopped | Blocked / Risks |
|---|---|---|---|---|---|---|---|
| 1 | **PixelPop** | `1c9f4762-a25a-4cdb-9ce1-4071ef5cde3c` (`pixelpop`) | `In Development` (`archived: false`) | `Documented` + `metadata.archived: true`, `lifecycle: discontinued` | `E:\KhaiSpace\apps\hub\public\portfolio\pixelpop\` (preserved in-tree) | None found (0 project-specific jobs) | None (see enum note below) |
| 2 | **Nano33BLE AMOLED** (`Nano33BLE_AMOLED`) | None in `public.projects` | No Hub record (exists on disk at `E:\Nano33BLE_AMOLED`) | No Hub record (indirect reference in `smart-rain-gauge` now archived) | `E:\Nano33BLE_AMOLED` + GitHub `khairultajudin/Nano33BLE_AMOLED.git` (untouched) | None found (0 project-specific jobs) | None |
| 3 | **ESP32-S3 Casing** (`esp32_s3_touch_amoled_175_casing`) | None in `public.projects` | No Hub record; unversioned in IDE `scratch/` (no Git) | No Hub record; **rescued & SHA-256 verified** in archive | `E:\KhaiSpace\archive\esp32-s3-casing\` (25 files, 21,655,711 bytes, verified) | None found (0 project-specific jobs) | None (original scratch kept; see `.gitignore` & `waveshare_3d` notes) |
| 4 | **Smart Rain Gauge** (`smart-rain-gauge`) | `808b46e0-f3fe-483f-8857-28d39f736682` (`smart-rain-gauge`) | `Planning` (`archived: false`) | `Planning` + `metadata.archived: true`, `lifecycle: discontinued` | Concept-only (no local files); DB record + history preserved | None found (0 project-specific jobs) | None (see enum note below) |
| 5 | **TikTok Content Analysis** (`tiktokContent`) | None in `public.projects` | Missing on disk (`C:\Users\user\tiktokContent` absent); no Hub record | Confirmed missing (not recreated); no Hub record | None (folder already absent on disk; no Git repo) | None found (0 project-specific jobs) | **DATA-LOSS NOTE:** Original local folder `C:\Users\user\tiktokContent` was already missing prior to this task (no local backup/Git repo exists). |

---

## Schema & Archival Mechanism Notes (No Schema / RLS Changes Made)

- **Database Schema Inspected (`dpicdhjaabfjbvppmsxk`):**
  - `public.projects.status` uses PostgreSQL enum `public.project_status` with allowed values: `Active`, `Production`, `In Development`, `Planning`, `Documented`. Neither `Archived` nor `Discontinued` is an enum member.
  - Per strict prohibition (**Do NOT alter Supabase schema or RLS**), zero DDL or RLS changes were executed.
  - **Native Hub Archival Mechanism Verified:** Inspection of `apps/hub/src/lib/supabase/projects-service.ts` (`setProjectArchived`), `apps/hub/src/components/projects/projects-view.tsx`, `apps/hub/src/components/dashboard/project-catalog.tsx`, and `apps/hub/src/components/dashboard/summary-metrics.tsx` confirmed that Khai Space Hub natively archives projects via `metadata.archived = true` and `metadata.archivedAt = <ISO-8601>`.
  - Setting `metadata.archived = true` immediately removes a project from the Hub Projects Directory **Active** view, excludes it from the Dashboard Overview **Workspace Projects** catalog and active counts, displays the **Archived** badge, and moves it to the **Archived** tab while keeping all history, tasks, milestones, and notes intact.
  - In addition, `metadata.lifecycle = 'discontinued'`, `metadata.discontinuedAt`, `metadata.previousStatus`, and `metadata.discontinuedReason` were recorded in JSONB `metadata`, and audit entries were written to `public.activity_logs`.
- **No Hub Code Changes Made:** `apps/hub/src/data/sample-dashboard-data.ts` contains a legacy unused `CATALOGED_PROJECTS` array mentioning `pixelpop`; verified via grep that `CATALOGED_PROJECTS` and `SAMPLE_SUMMARY_METRICS` are not imported anywhere in `apps/hub/src/` (only `SAMPLE_OWNER_PROFILE` and `SAMPLE_WORKSPACE_SETTINGS` are imported). Hub code was left unmodified per policy.

---

## Per-Project Discontinuation Details

### 1. PixelPop

- **Project ID / Slug:** `1c9f4762-a25a-4cdb-9ce1-4071ef5cde3c` / `pixelpop`
- **Hub Record:** Found in `public.projects` (`title: "PixelPop: Mainan Refleks & Memori"`, `category: "IoT & Electronics"`, `location: "/portfolio/pixelpop/"`).
- **Workspace Path:** `E:\KhaiSpace\apps\hub\public\portfolio\pixelpop\` (`index.html`, `assets/pixelpop-exploded-cad.jpg`, `assets/pixelpop-pod-render.jpg`).
- **Before Status:** `status = 'In Development'`, `metadata.archived` unset (appeared in Hub Active Projects Directory and Active/Dev counts).
- **After Status:** `status = 'Documented'`, `metadata.archived = true`, `metadata.archivedAt = '2026-11-20T15:20:00Z'`, `metadata.lifecycle = 'discontinued'`, `metadata.previousStatus = 'In Development'`.
- **Actions Taken:**
  1. Executed plain row `UPDATE` on `public.projects` for `id = '1c9f4762-a25a-4cdb-9ce1-4071ef5cde3c'`.
  2. Inserted audit log row in `public.activity_logs` (`id = 4f6d7302-3d0d-4e8f-b93f-1cc07ef8659c`).
  3. Preserved existing linked task (`a4cd8db9-f09a-45b0-8431-8d1a5ec16fe7`: *"Finalize ESP32 hardware & 3D pod prototype for Domechy Maker Challenge"*) and milestone (`a00807e0-3b18-4c80-83fe-f6ee86db5ec2`: *"Domechy Maker Challenge Submission"*) as historical records.
  4. Preserved static portfolio archive page at `E:\KhaiSpace\apps\hub\public\portfolio\pixelpop\` untouched (no Hub code edit or redeploy required).
- **Archive / Backup Location:** `E:\KhaiSpace\apps\hub\public\portfolio\pixelpop\` (tracked in `khairultajudin/khaispace.git`).
- **Git & Deployment Status:** Part of `E:\KhaiSpace` monorepo (`https://github.com/khairultajudin/khaispace.git`, branch `main`). No dedicated deployment; static showcase served under shared private Hub Cloudflare Pages project `khai-space-hub` (`hub.khaispace.com`, behind Cloudflare Access). Not deleted or altered.
- **Automation Stopped:** None. Zero project-specific cron jobs, Cloudflare Workers/schedules, Supabase Edge Functions, or Windows Scheduled Tasks exist for PixelPop.
- **Verification Evidence:**
  - Supabase read-back confirmed `id = 1c9f4762-a25a-4cdb-9ce1-4071ef5cde3c`, `status = 'Documented'`, `is_archived = true`, `lifecycle = 'discontinued'`, `updated_at = 2026-11-20 15:20:29.932077+00`.
  - `Test-Path 'E:\KhaiSpace\apps\hub\public\portfolio\pixelpop\index.html'` = `True`.
- **Blocked Items:** None.

---

### 2. Nano33BLE AMOLED (`Nano33BLE_AMOLED`)

- **Project ID / Slug:** None (no row in `public.projects`).
- **Hub Record:** **No Hub record exists** in `public.projects` and no portfolio page exists under `apps/hub/public/portfolio/`. Referenced only indirectly as related external hardware firmware inside the `smart-rain-gauge` Hub record (which is now archived).
- **Workspace Path:** `E:\Nano33BLE_AMOLED` (outside `E:\KhaiSpace`; verified existing via `Test-Path` and previously audited in `E:\KhaiSpace\project-inventory-audit.md` §1.1 #13).
- **Before Status:** Active / Completed Prototype on disk; no Hub record.
- **After Status:** Discontinued / archived by status; no Hub record exists (and does not appear as active in Hub Projects Directory).
- **Actions Taken:**
  1. Verified absence of any `public.projects` row or `apps/hub/public/portfolio/` page.
  2. Archived the parent conceptual Hub record (`smart-rain-gauge`) that referenced Arduino Nano 33 BLE / ESP32-S3 display firmware.
  3. Left `E:\Nano33BLE_AMOLED` and its Git repository completely intact and untouched (in compliance with workspace boundary and non-deletion prohibitions).
- **Archive / Backup Location:** Local Git repo at `E:\Nano33BLE_AMOLED`; remote backup at `https://github.com/khairultajudin/Nano33BLE_AMOLED.git` (`main`, commit `8ba9550`, clean working tree per `project-inventory-audit.md`).
- **Git & Deployment Status:** Independent Git repo (`https://github.com/khairultajudin/Nano33BLE_AMOLED.git`). Embedded Arduino/ESP32 firmware only — zero web/cloud deployments. Repository untouched.
- **Automation Stopped:** None. Zero project-specific scheduled jobs, cron triggers, or monitoring found.
- **Verification Evidence:**
  - Supabase full-table query of `public.projects` confirmed 0 rows for `Nano33BLE_AMOLED`.
  - `Test-Path 'E:\Nano33BLE_AMOLED\.git'` = `True`.
- **Blocked Items:** None.

---

### 3. ESP32-S3 Casing (`esp32_s3_touch_amoled_175_casing`)

- **Project ID / Slug:** None (no row in `public.projects`).
- **Hub Record:** **No Hub record exists** in `public.projects` and no portfolio page exists under `apps/hub/public/portfolio/`.
- **Workspace Path (Original Scratch):** `C:\Users\user\.gemini\antigravity-ide\scratch\esp32_s3_touch_amoled_175_casing` (no Git repository).
- **Before Status:** Unversioned prototype trapped in IDE `scratch/` folder (high data-loss risk); no Hub record.
- **After Status:** Discontinued & **safely backed up** to `E:\KhaiSpace\archive\esp32-s3-casing\` with verified file count, byte size, and SHA-256 tree checksum; original scratch preserved untouched; no Hub record exists.
- **Actions Taken:**
  1. Located scratch directory at `C:\Users\user\.gemini\antigravity-ide\scratch\esp32_s3_touch_amoled_175_casing`.
  2. Recursively copied all source code (`index.html`, `app.js`, `style.css`, `3d_models/esp32_s3_amoled_175_casing.scad`), CAD/STL/STEP models (`3d_models/*.stl`, `3d_models/*.stp`, `product_3d_model/*.stl`, `product_3d_model/*.stp`, texture PNGs), and documentation (`README.md`, `documentation/*.pdf`, `documentation/*.png`) to `E:\KhaiSpace\archive\esp32-s3-casing\`.
  3. Verified backup integrity via recursive file count, total byte size, and deterministic per-file + tree-level SHA-256 checksum comparison against source.
  4. Left original scratch folder intact (not deleted).
- **Archive / Backup Location:** `E:\KhaiSpace\archive\esp32-s3-casing\` (original scratch retained at `C:\Users\user\.gemini\antigravity-ide\scratch\esp32_s3_touch_amoled_175_casing` — **verified safe to keep**).
- **Git & Deployment Status:** Original scratch had no Git repo and no cloud deployment (local static WebGL viewer + CAD files). Backup now resides in `E:\KhaiSpace\archive\esp32-s3-casing\` (currently untracked in root Git).
- **Automation Stopped:** None. Zero project-specific scheduled jobs, cron triggers, or monitoring found.
- **Verification Evidence:**
  - **Source (`C:\Users\user\.gemini\antigravity-ide\scratch\esp32_s3_touch_amoled_175_casing`):**
    - Recursive file count: `25`
    - Total byte size: `21,655,711` bytes
    - Tree SHA-256 (sorted `<sha256>  <bytes>  <relpath>` manifest): `b57413bbac016bda5d4870c6b35d23cf7f800e5b55010b81b8f058665b8b8417`
  - **Backup (`E:\KhaiSpace\archive\esp32-s3-casing`):**
    - Recursive file count: `25`
    - Total byte size: `21,655,711` bytes
    - Tree SHA-256: `b57413bbac016bda5d4870c6b35d23cf7f800e5b55010b81b8f058665b8b8417`
    - **Match:** `VERIFIED_MATCH=True` (100% bit-for-bit identical across all 25 files).
  - Original scratch intact: `Test-Path 'C:\Users\user\.gemini\antigravity-ide\scratch\esp32_s3_touch_amoled_175_casing\README.md'` = `True`.
- **Blocked / Advisory Notes:**
  - None blocked.
  - *Advisory 1 (`.gitignore`):* `E:\KhaiSpace\.gitignore` does not yet contain `/archive/`. To avoid committing the 21.6 MB binary CAD archive (including an 18.7 MB `.stp` file) into `khaispace.git`, add `/archive/` to `.gitignore` before running `git add .` (left unmodified here to keep `git diff` clean).
  - *Advisory 2 (companion scratch):* `project-inventory-audit.md` noted a separate sibling scratch folder `C:\Users\user\.gemini\antigravity-ide\scratch\waveshare_3d`. It was outside the explicitly named `esp32_s3_touch_amoled_175_casing` target and was not read or copied.

---

### 4. Smart Rain Gauge (`smart-rain-gauge`)

- **Project ID / Slug:** `808b46e0-f3fe-483f-8857-28d39f736682` / `smart-rain-gauge`
- **Hub Record:** Found in `public.projects` (`title: "Smart Rain Gauge"`, `category: "IoT & Electronics"`, `location: "Concept / Not Yet Built"`).
- **Workspace Path:** None (concept-only entry; zero files on disk, no portfolio page under `apps/hub/public/portfolio/`).
- **Before Status:** `status = 'Planning'`, `metadata.archived` unset (appeared in Hub Active Projects Directory).
- **After Status:** `status = 'Planning'`, `metadata.archived = true`, `metadata.archivedAt = '2026-11-20T15:20:00Z'`, `metadata.lifecycle = 'discontinued'`, `metadata.previousStatus = 'Planning'`.
- **Actions Taken:**
  1. Executed plain row `UPDATE` on `public.projects` for `id = '808b46e0-f3fe-483f-8857-28d39f736682'`.
  2. Inserted audit log row in `public.activity_logs` (`id = 21378c9a-a914-453f-9ac8-a0528a42315f`).
  3. Preserved existing linked task (`3894dc58-88f7-4eb2-ba53-a064aba9311f`: *"Link external IoT rain gauge repositories & confirm hardware BOM"*) and note (`3287d2ff-bb75-4365-a14d-644f595afa19`: *"Smart Rain Gauge Workstreams Requiring External Repo Links"*) as historical records.
- **Archive / Backup Location:** Preserved in Supabase `public.projects` (`dpicdhjaabfjbvppmsxk`) as an archived record; no filesystem source exists.
- **Git & Deployment Status:** No Git repository, no local files, no deployments.
- **Automation Stopped:** None. Zero project-specific scheduled jobs, cron triggers, or monitoring found.
- **Verification Evidence:**
  - Supabase read-back confirmed `id = 808b46e0-f3fe-483f-8857-28d39f736682`, `status = 'Planning'`, `is_archived = true`, `lifecycle = 'discontinued'`, `updated_at = 2026-11-20 15:20:32.104669+00`.
- **Blocked Items:** None.

---

### 5. TikTok Content Analysis (`tiktokContent`)

- **Project ID / Slug:** None (no row in `public.projects`).
- **Hub Record:** **No Hub record exists** in `public.projects` and no portfolio page exists under `apps/hub/public/portfolio/`.
- **Workspace Path:** Previously `C:\Users\user\tiktokContent` (referenced in Antigravity IDE conversation history `a19cb236`, 2026-09-26, per `project-inventory-audit.md` §1.4 #46) — **MISSING on disk**.
- **Before Status:** Missing / deleted on disk; no Git repo; no Hub record.
- **After Status:** Discontinued (confirmed absent on disk; **NOT recreated** per instructions); no Hub record exists (does not appear as active in Hub Projects Directory).
- **Actions Taken:**
  1. Verified `C:\Users\user\tiktokContent` does not exist (`Test-Path` = `False`) and did not recreate it.
  2. Verified zero rows in Supabase `public.projects`, zero portfolio pages in `apps/hub/public/portfolio/`, zero Cloudflare deployments/Workers, and zero scheduled jobs.
- **Archive / Backup Location:** None available (original folder was already missing prior to this task; no Git repository found).
- **Git & Deployment Status:** No Git repository and no cloud deployment found.
- **Automation Stopped:** None. Zero project-specific scheduled jobs, cron triggers, or monitoring found.
- **Verification Evidence:**
  - `Test-Path 'C:\Users\user\tiktokContent'` = `False`.
  - Supabase full-table query of `public.projects` confirmed 0 rows for `tiktokContent`.
- **Blocked / Data-Loss Risk:** **Already missing on disk** prior to archival — no local source or backup exists to copy. Recorded for completeness; no action taken to recreate it.

---

## Global Verification Summary

### 1. Hub `public.projects` Final State (All 9 Rows in `dpicdhjaabfjbvppmsxk`)

| Slug | Title | Status | `metadata.archived` | `metadata.lifecycle` | `updated_at` (UTC) | Scope |
|---|---|---|---|---|---|---|
| `pixelpop` | PixelPop: Mainan Refleks & Memori | `Documented` | **`true`** | **`discontinued`** | `2026-11-20 15:20:29` | **Archived (In Scope)** |
| `smart-rain-gauge` | Smart Rain Gauge | `Planning` | **`true`** | **`discontinued`** | `2026-11-20 15:20:32` | **Archived (In Scope)** |
| `3d-printing-prototyping` | 3D Printing & Prototyping | `Planning` | `false` | `null` | `2026-11-17 09:41:59` | Untouched (Out of Scope) |
| `air-fryer-dashboard` | Air Fryer Dada Ayam Chef | `Production` | `false` | `null` | `2026-11-17 09:41:59` | Untouched (Out of Scope) |
| `biztrack` | BizTrack: Sistem Pengurusan Operasi & Yuran | `Production` | `false` | `null` | `2026-11-17 09:41:59` | **Untouched (Protected)** |
| `hidroponik` | Hab Hidroponik: Pak Choy, Salad Framoc & Direktori Tanaman | `Active` | `false` | `null` | `2026-11-17 09:41:59` | Untouched (Out of Scope) |
| `kai-hermes-agent` | KAI — Khai AI | `In Development` | `false` | `null` | `2026-11-17 10:01:20` | Untouched (Out of Scope) |
| `khai-space-hub` | Khai Space Hub | `Production` | `false` | `null` | `2026-11-17 09:41:59` | Untouched (Out of Scope) |
| `memburu-jejak` | Memburu Jejak: Langkah Pertama | `Production` | `false` | `null` | `2026-11-17 09:41:59` | Untouched (Out of Scope) |

### 2. Automation & Monitoring Audit
- **Supabase (`dpicdhjaabfjbvppmsxk`):** `pg_cron` not installed (`plpgsql`, `pg_stat_statements`, `uuid-ossp`, `pgcrypto`, `supabase_vault` only); 0 custom triggers on `public.*`; 2 shared Edge Functions (`kai-tasks` locked to KAI project `7be5a4a6-88b3-4707-90d4-56f7eedf1102`, `token-usage` for shared AI telemetry) — left untouched.
- **Cloudflare (`80d79a9e144e8945a147a96ba6e1c9a7`):** 2 shared Workers (`kai-dashboard`, `khaispace`) both confirmed `schedules: []` (0 cron triggers); 3 shared Pages projects (`khai-space-hub`, `khaispace`, `kai-dashboard`) — none specific to the 5 discontinued projects, all left untouched.
- **Windows Scheduled Tasks:** 0 user/project tasks matching any of the 5 projects.
- **Repository (`E:\KhaiSpace`):** 0 GitHub Actions workflows, 0 Vercel/Wrangler cron configs, 0 references to the 5 projects in `kai_orchestration/` or `supabase/functions/`.
- **WSL2 Hermes Cron (`/home/user/.hermes/cron/`):** Outside `E:\KhaiSpace` workspace scope boundary; not inspected directly (assumed shared KAI runtime, left untouched).

### 3. Code, Tests & Git Diff Verification
- **Code Changes:** None. No Hub application code, schema, RLS, or shared infrastructure was modified.
- **Tests:** Not required (zero code files changed).
- **Git Diff (`E:\KhaiSpace`):** Confirmed zero modifications introduced by this task. Only pre-existing uncommitted working-tree edits from prior work (`kai_orchestration/{__init__,aer_monitor,agy_bridge}.py` and CRLF-touched `src/` files) remain untouched; the only new files created by this task are untracked `E:\KhaiSpace\archive\esp32-s3-casing\` and `E:\KhaiSpace\project-discontinuation-report.md`.
