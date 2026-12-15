# Khai Space — Centralized Project Workspace Inventory Audit

**Audit Date:** 2026-11-20  
**Audit Mode:** STRICT READ-ONLY (Zero existing files, folders, Git states, or databases modified)  
**Proposed Central Root:** `E:\KhaiSpace` (WSL: `/mnt/e/KhaiSpace`)  
**Audited Sources:**
1. **Antigravity Conversation & Workspace History:** `C:\Users\user\.gemini\antigravity\conversation_summaries.db` (190 conversations), `C:\Users\user\.gemini\antigravity-cli\conversation_summaries.db` (85 conversations), `C:\Users\user\.gemini\antigravity-ide\` (`brain/` 65 entries, `scratch/`), `AppData\Roaming\Antigravity\User\workspaceStorage`, `AppData\Roaming\Antigravity IDE\User\workspaceStorage`, `AppData\Roaming\Code\User\workspaceStorage`, `AppData\Roaming\Cursor\User\workspaceStorage`, and `C:\Users\user\.claude\projects`.
2. **Local & Synced Filesystems:** `E:\` (including `E:\KhaiSpace`, `E:\KAI AI`, `E:\PERSONAL`, `E:\SIGMA`, `E:\Backup`), `C:\Users\user\` (including `Desktop`, `Documents`, `Downloads`, `OneDrive`), `G:\` (`My Drive`, `Shared drives\Cytron Content Hub`), and WSL2 Ubuntu (`/home/user/`).
3. **Git Repositories:** All 15 local Windows `.git` repositories and 1 WSL `.git` repository audited via read-only `git remote -v`, `git rev-parse`, `git branch -a`, `git log -1`, and `git status --porcelain`.

> [!CAUTION]
> **Security Hygiene Alerts Discovered During Read-Only Audit (Action Required Before Migration)**
> 1. **Plaintext GitHub PAT in Git Remote (`E:\makeresp32-video`):** `.git/config` embeds a GitHub Personal Access Token (`ghp_...`) directly in the `origin` remote URL. The token has been **redacted** throughout this report. Revoke the token on GitHub immediately and strip it from the remote URL before any relocation or registry ingestion.
> 2. **Sensitive Personal Financial Data (`E:\KAI AI\Personal\Pengurusan_Kewangan\data\`):** Contains raw CIMB Clicks transaction CSV exports (`CIMBClicks_Trx_History.csv`, `cimb_transactions_jun_okt_2026.csv`). Must **never** enter any public web folder, Git repository, or unauthorized Hub view.
> 3. **Uncommitted Local `.env` / `.secrets` Files:** Present in `BizTrack`, `kai-ai`, `DailyTask-Worker`, `KhaiSpace/apps/hub`, `Cytron-Article-Agent`, and `Cytron-Build-Tutorial` (`.git/github-token.txt`). None were inspected or copied; none may ever be stored in the Project Registry.

---

## 1. Complete Project Inventory

Summary counts verified on disk as of 2026-11-20:
- **47 tracked projects & workspaces** inventoried across active, archived, missing, and cloud-linked states.
- **16 Git repositories** verified (14 active/personal/Cytron repos + 1 upstream WSL agent repo + 1 third-party Fritzing library clone).
- **7 projects** already managed inside `E:\KhaiSpace` (monorepo root, Hub app, `kai_orchestration`, and migrated private Hub portfolio assets).

### 1.1 Core & Active Software / AI / Engineering Projects (Verified on Disk)

| # | Project Name | Actual Path (Verified) | Git Repo & Remote URL | Branch / Latest Commit / Date | Working Tree | Domain / Purpose | Ownership & Storage Restrictions | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | **Khai Space Public Website** | `E:\KhaiSpace` (root `src/`) — **EXISTS** | Yes — `https://github.com/khairultajudin/khaispace.git` | `main` (`79b9d04`, 2026-11-19, 110 commits; 9 local feature branches) | **Dirty** (7 tracked edits, 6 untracked) | Public brand & capabilities website (`https://khaispace.com`), Next.js 16 static export. Private portfolio routes removed 2026-11-17. | Personal (Khai). Public web assets only — **zero private docs or portfolios**. | **Active** (Production) |
| 2 | **Khai Space Hub** | `E:\KhaiSpace\apps\hub` — **EXISTS** | Monorepo (`E:\KhaiSpace` — `khairultajudin/khaispace.git`) | `main` (`79b9d04`, 2026-11-19) | **Dirty** (`apps/hub/AGENTS.md`, `CLAUDE.md` untracked; parent repo dirty) | Private internal command center (`https://hub.khaispace.com`), Next.js 16 + Supabase (`dpicdhjaabfjbvppmsxk`) + Cloudflare Pages + Access + RLS + Token Monitoring Dashboard. | Personal (Khai). Private behind Cloudflare Access + Supabase RLS. Single source of truth for Hub registry. | **Active** (Production) |
| 3 | **kai_orchestration (AER Relay)** | `E:\KhaiSpace\kai_orchestration` — **EXISTS** | Monorepo (`E:\KhaiSpace` — `khairultajudin/khaispace.git`) | `main` (`79b9d04`, 2026-11-19) | **Dirty** (`__init__.py`, `aer_monitor.py`, `agy_bridge.py` modified; `token_reporter.py` untracked) | KAI Phase 3 Python orchestration package: Antigravity Execution Relay (AER), `agy_bridge.py`, lifecycle FSM, approval gates, brief generator, token telemetry reporter. | Personal (Khai). Tightly coupled with WSL Hermes runtime & `kai-tasks`/`token-usage` Supabase Edge Functions. | **Active** |
| 4 | **KAI Bridge Runtime Spool** | `C:\Users\user\kai-bridge` — **EXISTS** | No | N/A | N/A (runtime dirs: `inbox`, `processing`, `completed`, `failed`, `cancelled`, `logs`, `status`, `tmp`) | File-based IPC spool/queue directory bridging WSL Hermes Agent and Windows `agy.exe` relay processes. | Personal (Khai). Runtime spool — **keep on fast local C: path or update Hermes/bridge env paths atomically**. | **Active** |
| 5 | **KAI — Hermes Agent Runtime (WSL)** | `\\wsl$\Ubuntu\home\user\.hermes\hermes-agent` (`/home/user/.hermes/hermes-agent`) — **EXISTS** | Yes — upstream Hermes Agent clone (`0a374d167`, 2026-10-02) | Upstream branch (`0a374d167`, 2026-10-02) | Upstream runtime + `/home/user/.hermes/SOUL.md` & `kanban.db` | Core autonomous KAI AI runtime on WSL2 Ubuntu 24.04 (DeepSeek API + Telegram Gateway + Kanban + Obsidian Vault integration). | Personal (Khai). **Must remain in WSL Linux filesystem** (ext4 performance & POSIX runtime requirements). | **Active** |
| 6 | **KAI AI Web App (Legacy Prototype)** | `C:\Users\user\kai-ai` — **EXISTS** | Yes — `https://github.com/KhairulTajudin13/kai-ai.git` | `main` (`d438998`, 2026-09-13, 4 commits) | **Very Dirty** (29 tracked edits, 80 untracked files) | Earlier local Next.js AI chat & memory workspace prototype built prior to pivoting KAI to Hermes Agent + Telegram + Hub. | Personal (Khai). Contains `.env.local` & `.env.production` (do not expose). Superseded by Hermes + Hub. | **Archived / Stale** (needs commit snapshot before archive) |
| 7 | **KAI Token Sync Scripts** | `E:\KAI AI\kai_token_*.py` — **EXISTS** | No | N/A (modified 2026-11-19..2026-11-20) | N/A (unversioned scripts + `token-baseline.json`, `token-usage.jsonl`) | Local Python telemetry collectors (`kai_token_capture.py`, `kai_token_log.py`, `kai_token_sync.py`) syncing AI usage to Khai Space Hub `token-usage` edge function. | Personal (Khai). Active operational dependency of Hub Token Dashboard. | **Active** |
| 8 | **BizTrack** | `C:\Users\user\BizTrack` — **EXISTS** (plus WSL `/home/user/BizTrack-backups`) | Yes — `https://github.com/khairultajudin/BizTrack.git` | `main` (`56c2cf4`, 2026-11-15, 22 commits; also `feat/task-3-salary-privacy`) | **Dirty** (0 tracked edits, 18 untracked audit/phase reports) | Production operations, student/teacher management, salary privacy, and fee/invoice SaaS (Vite + React + own Supabase project + Vercel). | Personal / Business Production. **STRICT ISOLATION BOUNDARY:** Keep own repo, own Supabase DB, credentials, and Vercel deployment untouched. | **Active** (Production — DO NOT TOUCH) |
| 9 | **Invoice & Receipt System (`khai-invoice`)** | `C:\Users\user\Invoice-System` — **EXISTS** (outputs also in `E:\KAI AI\Invoice`) | **No** (no `.git` repo!) | N/A (last modified 2026-10-16) | Unversioned Next.js app + generated client PDFs (`MK-Venture`) | Next.js + Supabase (`@supabase/ssr`, `jspdf`, `resvg`) invoicing & receipt PDF generator for freelance/business billing. | Personal / Business. Contains `.env.example` & client PDFs — keep financial PDFs private; initialize Git repo urgently. | **Active / Dormant** (high data-loss risk — no Git!) |
| 10 | **DailyTask Dashboard** | `E:\KAI AI\Tasks` — **EXISTS** | Yes — `https://github.com/khairultajudin/DailyTask.git` | `main` (`2ff5f7a`, 2026-10-27, 30 commits) | **Clean** | Static HTML task dashboard auto-generated from Markdown (`build_dashboard.py`) for personal + Cytron tasks. Live: `https://khairultajudin.github.io/DailyTask/` & `https://dashboard.khaispace.com`. | Personal (Khai). Mixed personal & Cytron task markdown — keep private or ensure no confidential Cytron data is public. | **Active** |
| 11 | **DailyTask Worker (Cloudflare Proxy)** | `E:\KAI AI\DailyTask-Worker` — **EXISTS** | **No** (no `.git` repo!) | N/A (last modified 2026-10-27) | Unversioned Cloudflare Worker (`wrangler.jsonc`, `worker.js`) | Cloudflare Worker (`kai-dashboard`) providing an authenticated write/auto-save API proxy for `https://dashboard.khaispace.com`. | Personal (Khai). Contains local `.env` & `.env.local` — never commit secrets. | **Active** |
| 12 | **TaskPulse (`Personal-Task-Management`)** | `E:\Personal-Task-Management` — **EXISTS** | **No** (no `.git` repo!) | N/A (last modified 2026-09-17) | Unversioned Vite + React + Supabase + Vercel app | Kanban personal task dashboard (To Do / On Progress / Done) built 2026-09-17; functionally superseded by DailyTask & Khai Space Hub Tasks. | Personal (Khai). Suitable for archiving. | **Archived / Superseded** |
| 13 | **Nano33BLE_AMOLED (AmOLED Firmware)** | `E:\Nano33BLE_AMOLED` — **EXISTS** | Yes — `https://github.com/khairultajudin/Nano33BLE_AMOLED.git` | `main` (`8ba9550`, 2026-10-06, 1 commit) | **Clean** | Arduino Nano 33 BLE rain-sound transmitter + Waveshare ESP32-S3 Touch AMOLED 1.75 BLE receiver firmware (`AMOLED_Rain_Receiver`, `Nano33BLE_Rain_Transmitter`). | Personal (Khai). Hardware/IoT R&D. | **Active / Completed Prototype** |
| 14 | **ESP32-S3 Touch AMOLED 1.75 Casing Suite** | `C:\Users\user\.gemini\antigravity-ide\scratch\esp32_s3_touch_amoled_175_casing` — **EXISTS** (companion CAD: `...\scratch\waveshare_3d`) | **No** (trapped in IDE `scratch/`!) | N/A (last modified 2026-10-02) | Unversioned 3D models, docs, and web CAD showcase | Custom 3D-printable enclosure/casing variants, documentation, and interactive HTML showcase for Waveshare ESP32-S3-Touch-AMOLED-1.75. | Personal (Khai). High risk of accidental loss while inside `.gemini/antigravity-ide/scratch/`. | **Active / Completed Prototype** |
| 15 | **AI Desk Buddy (Maker ESP32)** | `E:\KAI AI\AI Desk Buddy` — **EXISTS** | No | N/A (last modified 2026-10-09) | Single `README.md` bench-notes file | Concept & hardware bench notes for Telegram-controlled Maker ESP32 AI Desk Buddy (14 LEDs, buzzer, timer). | Personal (Khai) / Maker Hardware R&D. | **Planning** |
| 16 | **Hab Hidroponik (Pak Choy & Salad)** | `E:\KhaiSpace\apps\hub\public\portfolio\hidroponik` — **EXISTS** | Monorepo (`E:\KhaiSpace` — `khairultajudin/khaispace.git`) | `main` (`79b9d04`, 2026-11-19) | Clean (migrated 2026-11-17) | Personal hydroponics growth log, EC tracker, Pak Choy & Salad Framoc static web journal (`index.html`, `salad.html`, `tanaman.html`, 40+ photos). | Personal (Khai). Already migrated inside Hub private portfolio behind Cloudflare Access. | **Active** |
| 17 | **PixelPop (Reflex & Memory Toy)** | `E:\KhaiSpace\apps\hub\public\portfolio\pixelpop` — **EXISTS** | Monorepo (`E:\KhaiSpace`) | `main` (`79b9d04`, 2026-11-19) | Clean (migrated 2026-11-17) | Hardware product concept & CAD visual renders for PixelPop reflex/memory game pod. | Personal (Khai). Already inside Hub private portfolio. | **In Development** |
| 18 | **Air Fryer Dada Ayam Chef** | `E:\KhaiSpace\apps\hub\public\portfolio\air-fryer-dashboard` — **EXISTS** | Monorepo (`E:\KhaiSpace`) | `main` (`79b9d04`, 2026-11-19) | Clean (migrated 2026-11-17) | Single-page personal recipe & cooking timer dashboard (`index.html`). | Personal (Khai). Already inside Hub private portfolio. | **Active** (Production) |
| 19 | **Penang Job Dashboard** | `C:\Users\user\.gemini\antigravity-ide\scratch\penang-job-dashboard` — **EXISTS** | No (trapped in IDE `scratch/`) | N/A (last modified 2026-09-21) | Unversioned static HTML/CSS/JS | Static career/job-search & resume analysis dashboard for Penang opportunities. | Personal (Khai — **private/sensitive** career data; keep out of public assets). | **Archived / Dormant** |
| 20 | **WiFi-Fix Utility** | `E:\WiFi-Fix` — **EXISTS** (duplicate `.bat` on Desktop) | No | N/A (last modified 2026-11-12) | 2 files (`Fix-WiFi.bat`, `WiFi-Recap.md`) | Local Windows Wi-Fi recovery batch script and troubleshooting recap. | Personal (Khai). System utility, not a managed app. | **Archived / Utility** |

### 1.2 Cytron Work Projects (Company-Owned / Approved Locations)

| # | Project Name | Actual Path (Verified) | Git Repo & Remote URL | Branch / Latest Commit / Date | Working Tree | Domain / Purpose | Ownership & Storage Restrictions | Status |
|---|---|---|---|---|---|---|---|---|
| 21 | **Cytron Studio** | `C:\Users\user\cytron-studio` — **EXISTS** | Yes — `https://github.com/MarketingCytron/cytron-studio.git` | `main` (`36ddf58`, 2026-10-29, 102 commits) | **Clean** | Browser-based electronics circuit designer & simulator (Fritzing-like breadboard canvas + Vite 8 + React 19 + TS 6 + future avr8js/rp2040js simulators). | **Cytron Technologies (Company-Owned).** Must stay in approved company workspace (`MarketingCytron` org). Hub stores metadata + external reference only. | **Active** |
| 22 | **Cytron Wiki** | `C:\Users\user\Documents\cytron-wiki` — **EXISTS** | Yes — `https://github.com/KhairulTajudin13/cytron-wiki` | `main` (`5aef4a1`, 2026-11-20, 41 commits) | **Clean** | Docusaurus technical documentation portal for Cytron IRIV industrial controllers (`PiControl`, `IO Controller`, `SmartHub`, `EdgeAI`). Live: `https://cytron-wiki.pages.dev`. | **Cytron Technologies (Company-Owned).** Keep at company-approved location; metadata-only reference in Hub. | **Active** (Production) |
| 23 | **Cytron Build Tutorial (Central Hub)** | `C:\Users\user\Documents\Cytron-Build-Tutorial` — **EXISTS** | Yes — `https://github.com/MarketingCytron/Cytron-Build-Tutorial.git` (private) | `feature/kai-telegram-posting` (`17e7f41`, 2026-11-20, 222 commits; also `main`) | **Dirty** (0 tracked edits, 22 untracked staging/reference PDFs) | Cytron's official central tutorial hub: tutorial page restructure, Q4 2026 quick scan (1,399 pages), writing guide, Maker ESP32 tutorials, and Telegram posting workflow. | **Cytron Technologies (Company-Owned, Private).** Explicitly pinned to `C:\Users\user\Documents\Cytron-Build-Tutorial` in README. Do **not** relocate. | **Active** |
| 24 | **Cytron Article Agent** | `E:\Cytron-Article-Agent` — **EXISTS** (also `G:\My Drive\Cytron Article Agent`) | Yes — `https://github.com/MarketingCytron/Cytron-Article-Agent.git` | `main` (`00040b0`, 2026-08-27, 2 commits) | **Dirty** (24 tracked edits, 8 untracked — significant uncommitted work on `.claude/agents/*`, schemas, requirements!) | Python + faster-whisper + Claude sub-agent pipeline (V1 Video Analysis Agent + evolving planner/writer/QA agents) converting technical videos into Cytron articles. | **Cytron Technologies (Company-Owned).** Contains `.secrets/`. Commit pending work to company repo; keep under Cytron boundary; metadata-only in Hub. | **Active** |
| 25 | **Maker ESP32 Landing Page** | `E:\maker-esp32-landing-page` — **EXISTS** | Yes — `https://github.com/MarketingCytron/maker-esp32-landing-page.git` | `main` (`bf2a1f3`, 2026-09-17, 12 commits) | **Clean** | Static HTML product launch landing page & comparison assets for Cytron Maker ESP32. | **Cytron Technologies (Company-Owned).** Keep under Cytron boundary; metadata-only in Hub. | **Active / Launch Complete** |
| 26 | **Maker ESP32 Video Production Planner** | `E:\makeresp32-video` — **EXISTS** | Yes — `https://<REDACTED_PAT>@github.com/KhairulTajudin13/maker-esp32-video-planner.git` | `main` (`c36641a`, 2026-09-08, 1 commit) | **Clean** (SECURITY: plaintext PAT in remote URL!) | Interactive shooting plan & storyboard web app for Maker ESP32 intro video. Live: `https://KhairulTajudin13.github.io/maker-esp32-video-planner/`. | **Cytron Technologies (Work Project).** Strip/revoke PAT immediately; metadata-only in Hub. | **Completed / Archived** |
| 27 | **Maker ESP32 Launch & Teaser Assets** | `E:\MakerESP32 Launch` & `E:\TeaserVideo_MakerESP32` — **EXISTS** (also `G:\My Drive\Video Teaser Maker ESP32`) | No | N/A (2026-07-23 & 2026-09-14) | Unversioned HTML persona/marketing plans & MP4/WAV video renders | Marketing persona dashboards, launch plans, and teaser video edit/audio analysis pipeline for Maker ESP32. | **Cytron Technologies (Work Project).** Company marketing assets; do not move into personal workspace. | **Completed / Archived** |
| 28 | **Cytron Tutorial Validation Dashboard** | `E:\cytron-tutorial-dashboard` — **EXISTS** | Yes — `https://github.com/MarketingCytron/cytron-tutorial-dashboard.git` | `main` (`66988db`, 2026-09-28, 70 commits) | **Dirty** (0 tracked edits, 2 untracked: `references/`, `tmp/`) | Static web dashboard grading technical validity (A–E) and tracking revamp decisions across Cytron tutorials + automated Antigravity revamp job runner (`service/jobs/`). | **Cytron Technologies (Company-Owned).** Also referenced from `Cytron-Build-Tutorial`; keep under Cytron boundary. | **Active** |
| 29 | **Restructure Cytron Tutorial Page** | `C:\Users\user\Documents\Restructure-Cytron-Tutorial-Page` — **EXISTS** | Yes — `https://github.com/MarketingCytron/Restructure-Cytron-Tutorial-Page.git` | `main` (`afd6e80`, 2026-10-06, 35 commits) | **Dirty** (2 untracked files in `Claude outputs/`) | Static prototype redesigning `https://my.cytron.io/tutorial` (`/current` vs `/new-c` across 933 tutorials, Education vs Industry views). | **Cytron Technologies (Company-Owned).** Keep in `Documents` / Cytron company location. | **Active** (awaiting IT handoff) |
| 30 | **Cytron AI Coding Pack** | `E:\Cytron-AI-Coding-Pack` — **EXISTS** *(canonical; 3 duplicates exist!)* | Yes — `https://github.com/KhairulTajudin13/Cytron-AI-Coding-Pack.git` | `main` (`e6faf42`, 2026-09-28, 14 commits) | **Clean** | Official AI coding packs for Antigravity/AI assistants targeting Cytron hardware (`cytron-ai-coding-pack-maker-esp32`, `cytron-ai-coding-pack-urc10`). | **Cytron Technologies (Work Project).** Keep canonical repo in Cytron area; retire 3 duplicates + 2 zips. | **Active** |
| 31 | **Cytron Tutorial Writing Rules** | `C:\Users\user\Documents\Cytron-Tutorial-Writing-Rules` — **EXISTS** | No (canonical copy tracked inside `Cytron-Build-Tutorial/projects/tutorial-writing-guide`) | N/A (2026-10-12) | 2 items (`index.html`, `videos/`) | Published writing guide & instructional videos for Cytron staff/trainees. | **Cytron Technologies (Work Project).** Consolidate with `Cytron-Build-Tutorial`. | **Active** |
| 32 | **Cytron YouTube Master Audit** | `E:\Cytron_YouTube_Audit` — **EXISTS** (companion Google Sheet in `G:\My Drive`) | No | N/A (2026-08-22) | 41 Python audit scripts & CSV/JSON datasets | Multi-phase Python audit pipeline auditing Cytron Technologies' YouTube channel catalog & metadata (Phases 1–5). | **Cytron Technologies (Work Project).** Keep under Cytron boundary. | **Completed / Archived** |
| 33 | **Cytron Tutorial Strategy 2026 & Evidence Portal** | `E:\Tutorial Strategy 2026` — **EXISTS** *(plus predecessors `E:\TutorialWorkspace`, `E:\cytron-tutorial-content-strategy-main`, `E:\0b6df5a8-3554-49e6-9c2f-b51e5a1bfcb8`, `E:\--`)* | No | N/A (2026-01-20..2026-04-13) | Static HTML portals, PPTX decks, CSV/XLSX strategy data | Q1–Q2 2026 Cytron tutorial strategy presentations, Arduino/RPi/Industrial mastery roadmaps, and evidence portals. | **Cytron Technologies (Work Project).** Historical work deliverables; archive under Cytron archive folder. | **Archived** |
| 34 | **Cytron Q2 Recap & Q3 Planning Dashboard** | `E:\Q2 Recap` — **EXISTS** | No | N/A (2026-07-16) | Static HTML dashboards + Excel trackers | Q2 2026 tutorial recap, Add-to-Cart analysis, and Q3 weekly content planning dashboard. | **Cytron Technologies (Work Project).** Archive under Cytron archive folder. | **Archived** |
| 35 | **Industrial Learning Path Dashboard** | `E:\Industrial Learning Path` — **EXISTS** | No | N/A (2026-01-02) | 6 files (`index.html`, `app.js`, `styles.css`, `tutorial_data.json`, Excel) | Interactive web viewer for Cytron's Industrial Learning Path tutorials. | **Cytron Technologies (Work Project).** Superseded by Cytron Wiki / Tutorial Strategy; archive. | **Archived** |
| 36 | **Cytron Insights & Appraisal / Q4 Plan** | `E:\KAI AI\Cytron Insights`, `E:\KAI AI\Appraisal`, `E:\KAI AI\Q4-Plan` — **EXISTS** | No | N/A (2026-10-08..2026-10-27) | Unversioned Markdown/HTML/XLSX/PDF reports | Customer insights, monthly summaries, personal Cytron performance appraisals (2024–2026), and Q4 2026 plan. | **Mixed:** `Cytron Insights` = Cytron work; `Appraisal` & `Q4-Plan` = **Sensitive Personal HR/Career Docs** (strictly private). | **Active / Reference** |
| 37 | **Cytron Content Hub (Google Drive)** | `G:\Shared drives\Cytron Content Hub` & `G:\My Drive\*` — **EXISTS** (cloud-mounted) | No (Google Workspace Drive) | N/A (synced continuously) | Cloud-managed company docs, sheets, slides, certificates | Cytron company shared drive and Khai's Google Drive work assets (`KHAIRUL MASTERLIST.gsheet`, `Cytron-Source-Conflicts-Tracker`, `Maker_ESP32_Launch_Checklist`). | **Cytron Technologies (Cloud-Only).** Do **not** mirror locally into KhaiSpace; store external Drive URL references only if needed. | **Active (Cloud-Only)** |

### 1.3 Personal Documents, Creative Content & Legacy Archives (Verified on Disk)

| # | Project Name | Actual Path (Verified) | Git Repo? | Last Activity | Domain / Purpose | Ownership & Storage Restrictions | Status |
|---|---|---|---|---|---|---|---|
| 38 | **KAI Obsidian Vault** | `E:\KAI AI\Obsidian Vault` — **EXISTS** (backup: `E:\KAI AI\Backups\Obsidian-Vault`) | No | 2026-11-18 | Personal second brain & KAI knowledge base (`00 - KAI`, `01 - Projects`, `02 - Knowledge Base`, `03 - Tasks & Decisions`, `04 - Cytron`, `05 - Personal`, `99 - Archive`). | Personal (Khai). Private knowledge store; heavily referenced by Hermes Agent (`KAI`). | **Active** |
| 39 | **Memburu Jejak (Novel & Komik)** | `E:\KAI AI\Novel` (working source) + `E:\KhaiSpace\apps\hub\public\portfolio\memburu-jejak` (Hub web reader) + `E:\PERSONAL\NOVEL` (legacy drafts) — **EXISTS** | Hub copy in `E:\KhaiSpace` git; working folder non-git | 2026-11-17 | Original Malay novel (*Memburu Jejak: Langkah Pertama*), EPUB/A5 print PDFs, character bible, publisher proposals, and companion comic strip (`Komik/`). | Personal Creative IP (Khai). Keep unpublished manuscripts & publishing proposals private. | **Active** (Production / Publishing) |
| 40 | **Panduan Lengkap Ibu Mengandung (`Khas`)** | `E:\KAI AI\Khas` — **EXISTS** | No | 2026-11-07 | Private personal pregnancy guide (`PANDUAN_LENGKAP_IBU_MENGANDUNG_A-Z.md`, `index.html`). | Personal / Family (**Strictly Private**). Must never be exposed in public web assets or shared Hub views. | **Active / Reference** |
| 41 | **Personal Finance, CV & UiTM CIMA Sharing** | `E:\KAI AI\Personal` (`Pengurusan_Kewangan`, `CV_Khairul_Tajudin`, `Slide_Sharing_UiTM_CIMA`) — **EXISTS** | No | 2026-11-04 | Personal expense analytics dashboard (CIMB CSVs), updated CV/resume, and UiTM CIMA industry sharing slides. | Personal (**Highly Sensitive** financial CSVs + personal CV). Keep out of Git and out of public/multi-user Hub views. | **Active** |
| 42 | **3D Models Library & Bambu Lab Workshop** | `E:\3D_Models` (1,076 files) + `E:\KhaiSpace\apps\hub\public\portfolio\3d-printing-prototyping` + `Desktop\Bambu_Lab_A1_Combo_Workshop.pptx` — **EXISTS** | Hub deck in `E:\KhaiSpace`; `E:\3D_Models` non-git | 2026-10-17 | STL/3MF CAD repository (1,000+ models) and Bambu Lab A1 Combo workshop materials. | Personal (Khai). Large binary media — keep outside Git repos. | **Active / Library** |
| 43 | **E:\PERSONAL Archive** | `E:\PERSONAL` (31 subdirectories) — **EXISTS** | Contains 1 third-party clone (`FRITZING\...\fritzing-parts`, 2018) | 2026-10-30 | Long-term personal archive: personal records (`HUTANG`, `Sewa Rumah`, `TABUNG`, `Yuran Master`, `RESUME`, `JOB HUNTING`, `KhaiPERSONAL`), legacy electronics (`ARDUINO`, `FRITZING`, `SOCCER ROBOT`, `TurnTable`), old novel drafts, media. | Personal (**Highly Sensitive** personal/financial documents). Keep strictly offline/private; never ingest into Hub web assets. | **Archived / Private Vault** |
| 44 | **SIGMA (Legacy 3D Printing Venture)** | `E:\SIGMA` (14 subdirectories) — **EXISTS** | No | 2026-09-15 (contents 2024) | Historical 3D printing side-business files (`SIGMA CUSTOMER`, `BELANJAWAN`, `Website`, `PROJECT FACESHIELD`, `OpenScad`, STLs). | Personal / Legacy Business (**Contains customer & budget data**). Keep archived & private. | **Archived** |
| 45 | **E:\Backup (2023 Legacy PC Backup)** | `E:\Backup` — **EXISTS** | No | 2023-10-23 | Old Windows `Users` profile backup from October 2023. | Personal. Cold archive only. | **Archived** |

### 1.4 Missing, Empty, Ephemeral, or Concept-Only Projects

| # | Project Name | Recorded Path / Origin | Exists on Disk? | Evidence Source | Notes | Status |
|---|---|---|---|---|---|---|
| 46 | **TikTok Content Analysis (`tiktokContent`)** | `C:\Users\user\tiktokContent` | **NO (Missing)** | Antigravity IDE `workspaceStorage` & DB (`a19cb236`, 2026-09-26, 259 steps) | Folder no longer exists on disk; no Git repo found on `C:\` or `E:\`. | **Missing / Deleted** |
| 47 | **Smart Rain Gauge** | Hub Supabase DB slug `smart-rain-gauge` (no local folder) | **NO (Concept Only)** | `E:\KhaiSpace\apps\hub\docs\PORTFOLIO-MIGRATION-RECORD.md` | Tracked in Hub DB as `Planning` (IoT & Electronics); zero local source files yet. | **Planning (Concept Only)** |
| — | **Panduan Hidroponik Pak Choy (Scratch)** | `C:\Users\user\.gemini\antigravity-ide\scratch\panduan-hidroponik-pakchoy` | **NO (Relocated)** | Antigravity DB (7 chats, 2026-10-01..12) | Migrated → `E:\KhaiSpace\public\projects\hidroponik` → `E:\KhaiSpace\apps\hub\public\portfolio\hidroponik`. | **Relocated (Active)** |
| — | **Restructure Cytron Homepage** | `C:\Users\user\Documents\Restructure-Cytron-Homepage` | **YES (Empty — 0 files)** | Filesystem (`2026-10-06`) | Empty placeholder folder; actual restructure assets exist in `Documents\Claude outputs\Cytron Website Restructure`. | **Abandoned / Empty** |
| — | **AER-Test & `kai-*-test` Sandboxes** | `E:\KAI AI\AER-Test`, `%TEMP%\kai-bridge-fix-test`, `%TEMP%\kai-agy-audit-test`, `%TEMP%\kai-p3-accept-test` | **NO (Cleaned Up)** | Antigravity CLI DB (2026-11-18..19) | Ephemeral Phase 3 AER / scope-boundary test harnesses; properly cleaned up after tests. | **Ephemeral (Deleted)** |

---

## 2. Project Classification

Every discovered project is classified into the 7 canonical categories, with explicit governance flags for whether physical relocation under `E:\KhaiSpace\workspaces` is allowed.

### Summary by Category

| Category | Projects Included | Move to `E:\KhaiSpace\workspaces`? | Governance Rule Applied |
|---|---|---|---|
| **1. AI Systems** | `kai_orchestration` (already in `E:\KhaiSpace`), `KAI — Hermes Agent (WSL)`, `kai-bridge`, `KAI Token Sync Scripts`, `KAI AI Web App (legacy)`, `AI Desk Buddy` *(concept)* | **Selective:** `kai_orchestration` stays in `E:\KhaiSpace`; `kai_token_*.py` → move/integrate under `E:\KhaiSpace\kai_orchestration\scripts` (or `workspaces/kai-telemetry`); **keep** Hermes in WSL & `kai-bridge` in local spool; archive `kai-ai` | Runtime/OS boundaries (WSL2 ext4 + Windows IPC spool) must remain intact. |
| **2. Business Applications** | `BizTrack`, `Invoice & Receipt System (khai-invoice)` | **BizTrack: NO (Strict Isolation).** `Invoice-System`: **YES** → `E:\KhaiSpace\workspaces\business\invoice-system` (after Git init & excluding generated client PDFs from public assets) | **BizTrack boundary rule:** Keep own repo (`C:\Users\user\BizTrack`), own Supabase DB, credentials, and Vercel production untouched. Hub holds metadata link only. |
| **3. Personal Applications** | `Khai Space Public Website` (root), `Khai Space Hub` (`apps/hub`), `DailyTask Dashboard`, `DailyTask-Worker`, `Hab Hidroponik` (in Hub portfolio), `Air Fryer Dada Ayam Chef` (in Hub portfolio), `Penang Job Dashboard` | **YES:** `Khai Space` & `Hub` already in `E:\KhaiSpace`; move `DailyTask` (`E:\KAI AI\Tasks`) & `DailyTask-Worker` → `E:\KhaiSpace\workspaces\personal\`; rescue `penang-job-dashboard` from scratch → private archive/workspace | Keep Cloudflare Worker secrets out of Git; keep personal job/career dashboards private. |
| **4. Hardware & IoT** | `Nano33BLE_AMOLED`, `ESP32-S3 Touch AMOLED 1.75 Casing Suite` (+ `waveshare_3d`), `PixelPop` (in Hub portfolio), `Smart Rain Gauge` (concept), `AI Desk Buddy` (Maker ESP32) | **YES:** Move `Nano33BLE_AMOLED`, `esp32_s3_touch_amoled_175_casing` (+ `waveshare_3d`), and `AI Desk Buddy` → `E:\KhaiSpace\workspaces\hardware\` | Rescues AmOLED casing CAD & docs out of volatile IDE `scratch/` folder into Git-backed workspace. |
| **5. Cytron Work Projects** | `Cytron Studio`, `Cytron Wiki`, `Cytron Build Tutorial`, `Cytron Article Agent`, `Maker ESP32 Landing Page`, `Maker ESP32 Video Planner`, `Maker ESP32 Launch & Teaser`, `Cytron Tutorial Validation Dashboard`, `Restructure Cytron Tutorial Page`, `Cytron AI Coding Pack`, `Cytron Tutorial Writing Rules`, `Cytron YouTube Audit`, `Cytron Insights`, `Cytron Content Hub (G: Drive)` | **NO — Do NOT move into `E:\KhaiSpace\workspaces`.** Store **metadata + external repo/path references ONLY** in Khai Space Hub Registry. | **Company asset rule:** Cytron projects remain at approved company locations (`C:\Users\user\Documents\Cytron-*`, `C:\Users\user\cytron-studio`, or a dedicated company root `E:\Cytron\` only if approved by Khai/Cytron). |
| **6. Personal Documents & Content** | `KAI Obsidian Vault`, `Memburu Jejak (Novel & Komik)`, `Panduan Lengkap Ibu Mengandung (Khas)`, `E:\KAI AI\Personal` (`Pengurusan_Kewangan`, `CV`, `UiTM CIMA`), `E:\KAI AI\Appraisal`, `E:\KAI AI\Q4-Plan`, `E:\3D_Models`, `E:\PERSONAL` | **NO (Code Workspace).** Keep in dedicated **private non-web data zone** (`E:\KAI AI\` / private vault). Never place under `public/` or expose to non-Owner Hub users. | **Privacy rule:** Personal/financial/HR/family docs must never enter public web assets or unauthorized Hub views. |
| **7. Archived Projects** | `TaskPulse (Personal-Task-Management)`, `KAI AI Web App (C:\Users\user\kai-ai)`, `Tutorial Strategy 2026`, `TutorialWorkspace`, `cytron-tutorial-content-strategy-main`, `0b6df5a8-3554-49e6-9c2f-b51e5a1bfcb8`, `E:\--`, `Q2 Recap`, `Industrial Learning Path`, `SIGMA`, `E:\Backup`, `WiFi-Fix`, `tiktokContent` *(missing)* | **Personal archives:** optionally move to `E:\KhaiSpace\archive\` (outside Git). **Cytron archives:** keep in Cytron archive folder, separate from KhaiSpace. | Separate personal cold archives from Cytron historical deliverables. |

---

## 3. Duplicate & Missing Projects Report

### 3.1 Duplicate Folders & Archives Detected (7 Duplicate Clusters)

| Cluster | Canonical Source (Keep) | Duplicates / Redundant Copies Found | Recommended Disposition (Future Phase — Read-Only Now) |
|---|---|---|---|
| **1. Cytron AI Coding Pack** *(4 folders + 2 zips!)* | `E:\Cytron-AI-Coding-Pack` (Git repo, 14 commits, latest 2026-09-28, includes both `urc10` and `maker-esp32`) | 1. `E:\AI Coding Pack` (pilot copy, `urc10` only)<br>2. `C:\Users\user\.gemini\antigravity-ide\scratch\Cytron-AI-Coding-Pack-main`<br>3. `C:\Users\user\Downloads\Cytron-AI-Coding-Pack-main`<br>4. `E:\Cytron AI Coding Pack.zip`<br>5. `C:\Users\user\.gemini\antigravity-ide\scratch\Cytron-AI-Coding-Pack.zip` | Verify no unique files remain in the 3 non-git copies, then archive/remove duplicates and keep `E:\Cytron-AI-Coding-Pack` as single source. |
| **2. Cytron Tutorial Strategy / Evidence Portal** *(6 copies + 2 zips!)* | `E:\Tutorial Strategy 2026` (latest 2026-04-13) | 1. `E:\TutorialWorkspace` (Jan 2026 precursor)<br>2. `E:\cytron-tutorial-content-strategy-main` (Feb 2026 GitHub zip extract)<br>3. `E:\cytron-tutorial-content-strategy-main.zip`<br>4. `E:\0b6df5a8-3554-49e6-9c2f-b51e5a1bfcb8` (exported Antigravity brain folder)<br>5. `E:\--` (contains `cytron_tutorial_evidence_portal_v2` + `.zip`)<br>6. `C:\Users\user\Downloads\cytron_tutorial_evidence_portal_bundle`<br>7. `E:\Content Tutorial Planning 2026.zip` | Consolidate into a single Cytron historical archive (`Cytron-Archive/2026-Tutorial-Strategy/`) and remove stray `E:\--` and UUID folder after verification. |
| **3. Memburu Jejak (Novel & Komik)** *(3 locations + 1 zip)* | Working manuscript: `E:\KAI AI\Novel`<br>Published web reader: `E:\KhaiSpace\apps\hub\public\portfolio\memburu-jejak` | 1. `E:\PERSONAL\NOVEL` (legacy 2024–2025 drafts)<br>2. `E:\KAI AI\Novel.zip` (Nov 2026 archive snapshot) | Keep `E:\KAI AI\Novel` as canonical authoring folder & Hub `portfolio/memburu-jejak` as reader build; clearly mark `E:\PERSONAL\NOVEL` as legacy archive. |
| **4. Cytron Tutorial Writing Rules / Guide** *(3 locations)* | `C:\Users\user\Documents\Cytron-Build-Tutorial\projects\tutorial-writing-guide` | 1. `C:\Users\user\Documents\Cytron-Tutorial-Writing-Rules`<br>2. `C:\Users\user\Downloads\cytron-tutorial-guide-github` | Verify sync with `Cytron-Build-Tutorial`, then retire standalone duplicates. |
| **5. Maker ESP32 Project Spread** *(5 locations)* | `E:\maker-esp32-landing-page` (landing page), `E:\makeresp32-video` (video planner) | `E:\MakerESP32 Launch`, `E:\TeaserVideo_MakerESP32`, `E:\PERSONAL\Maker ESP32 Tutorial` (tutorial screenshots mixed into `E:\PERSONAL`) | Keep landing page & video planner repos distinct; move `E:\PERSONAL\Maker ESP32 Tutorial` out of `E:\PERSONAL` into Cytron work storage. |
| **6. Personal Task Dashboards** *(3 overlapping tools)* | Active: `E:\KAI AI\Tasks` (`DailyTask`) + `Khai Space Hub` Tasks module | Superseded: `E:\Personal-Task-Management` (TaskPulse, Sep 2026) | Archive `E:\Personal-Task-Management`; unify future task tracking into Khai Space Hub. |
| **7. Miscellaneous File Duplicates** | `E:\KhaiSpace\apps\hub\public\portfolio\3d-printing-prototyping\Bambu_Lab_A1_Combo_Workshop.pptx` & `E:\WiFi-Fix\Fix-WiFi.bat` | `C:\Users\user\Bambu_Lab_A1_Combo_Workshop.pptx`, `scratch\Bambu_Lab_A1_Combo_Workshop.pptx`, `Desktop\Fix-WiFi.bat`, `E:\Fix-WiFi.bat`, `E:\WiFi-Recap.md`, `E:\KAI AI\KhaiSpace\` (old draft briefs), `E:\KAI AI\Invoice\` (duplicate PDFs vs `C:\Users\user\Invoice-System\`) | Clean up root-level stray copies after confirming canonical copies are intact. |

### 3.2 Projects Already Under `E:\KhaiSpace`

1. `E:\KhaiSpace` (Root) — Khai Space Public Website (`khaispace.com`)
2. `E:\KhaiSpace\apps\hub` — Khai Space Hub (`hub.khaispace.com`)
3. `E:\KhaiSpace\kai_orchestration` — KAI Phase 3 AER Orchestration Package
4. `E:\KhaiSpace\supabase\functions` — Edge Functions (`kai-tasks`, `token-usage`)
5. `E:\KhaiSpace\apps\hub\public\portfolio\` — 6 migrated private Hub portfolio sites (`biztrack`, `hidroponik`, `memburu-jejak`, `pixelpop`, `air-fryer-dashboard`, `3d-printing-prototyping`)

### 3.3 Missing, Empty, or Relocated Projects

- **Missing (Deleted):** `C:\Users\user\tiktokContent` — referenced in Antigravity IDE history (`2026-09-26`, 259 steps), not found anywhere on `C:\`, `E:\`, or `G:\`.
- **Relocated (Verified):** `C:\Users\user\.gemini\antigravity-ide\scratch\panduan-hidroponik-pakchoy` → `E:\KhaiSpace\public\projects\hidroponik` → `E:\KhaiSpace\apps\hub\public\portfolio\hidroponik` (all 40+ assets preserved).
- **Empty Directory:** `C:\Users\user\Documents\Restructure-Cytron-Homepage` (0 files; related work sits in `Documents\Claude outputs\Cytron Website Restructure`).
- **Concept-Only (No Code on Disk):** `smart-rain-gauge` (exists as a row in Khai Space Hub's `public.projects` table only).
- **Ephemeral Test Workspaces (Properly Removed):** `E:\KAI AI\AER-Test`, `%TEMP%\kai-bridge-fix-test`, `%TEMP%\kai-agy-audit-test`, `%TEMP%\kai-p3-accept-test`.

---

## 4. Proposed Central Folder Architecture

Rather than forcing every unrelated company, production, and private-document folder into one monolithic Git repository, the architecture establishes **`E:\KhaiSpace` as the central personal engineering root** while explicitly respecting **4 hard storage boundaries**:

1. **Khai Space Monorepo (`E:\KhaiSpace`)** — Public site, Khai Space Hub, orchestration (`kai_orchestration`), Supabase edge functions, and architecture docs.
2. **Managed Personal Workspaces (`E:\KhaiSpace\workspaces\`)** — Independent child Git repositories (ignored by root `.git` via `.gitignore` entry `/workspaces/`!) for Khai's personal software, business utilities (excluding BizTrack), AI tooling, and hardware/IoT projects.
3. **External Protected Boundaries (Metadata-Only in Hub Registry)** —
   - **BizTrack Production:** Remains isolated at `C:\Users\user\BizTrack` (own repo, own Supabase, own Vercel, own backup at WSL `/home/user/BizTrack-backups`).
   - **Cytron Work Projects:** Remain at approved company locations (`C:\Users\user\Documents\Cytron-Build-Tutorial`, `C:\Users\user\Documents\cytron-wiki`, `C:\Users\user\cytron-studio`, and Cytron repos on `E:\`).
   - **WSL2 AI Runtime:** Remains in `/home/user/.hermes/` (Linux ext4) + `C:\Users\user\kai-bridge` spool.
4. **Private Personal Documents & Media Vault (`E:\KAI AI\` & `E:\PERSONAL\`)** — Non-Git, non-web personal vault for Obsidian, Novel manuscripts, CIMB financial data, HR appraisals, family guides (`Khas`), and 3D STL libraries.

### Target Directory Tree

```text
E:\KhaiSpace\                              # Root Git Repo: khairultajudin/khaispace.git
├── src\                                   # Public website (khaispace.com) — ZERO private assets
├── public\                                # Public static assets only
├── apps\
│   └── hub\                               # Khai Space Hub (hub.khaispace.com) — Private Command Center
│       ├── public\portfolio\              # Access-gated static portfolio viewers (hidroponik, pixelpop, etc.)
│       └── supabase\migrations\           # Hub PostgreSQL 17 schema + RLS migrations
├── kai_orchestration\                     # KAI Phase 3 AER relay, lifecycle, token telemetry
│   └── scripts\                           # (Phase 2) Migrated kai_token_*.py telemetry scripts
├── supabase\
│   └── functions\                         # Edge Functions (kai-tasks, token-usage, project-registry sync)
├── docs\
│   ├── architecture\                      # Workspace governance & audit reports
│   └── project-inventory-audit.md         # (This audit report)
├── workspaces\                            # GIT-IGNORED by root repo; each child folder is its own Git repo
│   ├── ai\                                # Personal AI tools & experiments (future)
│   ├── business\
│   │   └── invoice-system\                # Migrated from C:\Users\user\Invoice-System (new private Git repo)
│   ├── personal\
│   │   ├── daily-task\                    # Migrated from E:\KAI AI\Tasks (khairultajudin/DailyTask.git)
│   │   ├── daily-task-worker\             # Migrated from E:\KAI AI\DailyTask-Worker (new private Git repo)
│   │   └── penang-job-dashboard\          # Rescued from IDE scratch (private, non-public)
│   └── hardware\
│       ├── nano33ble-amoled\              # Migrated from E:\Nano33BLE_AMOLED
│       ├── esp32-s3-amoled-casing\        # Rescued from IDE scratch (+ waveshare_3d CAD)
│       └── ai-desk-buddy\                 # Migrated from E:\KAI AI\AI Desk Buddy
└── archive\                               # GIT-IGNORED cold archive for retired personal codebases
    ├── personal-task-management\          # Superseded TaskPulse
    └── kai-ai-legacy\                     # Superseded Next.js KAI prototype (after committing snapshot)

--- EXTERNAL BOUNDARIES (NOT physically inside E:\KhaiSpace; registered via metadata in Hub) ---
C:\Users\user\BizTrack\                    # ISOLATED PRODUCTION (own repo, Supabase, Vercel)
C:\Users\user\kai-bridge\                  # Local AER IPC spool
/home/user/.hermes/                        # WSL2 Hermes Agent runtime (KAI)
C:\Users\user\cytron-studio\               # Cytron Work (MarketingCytron)
C:\Users\user\Documents\cytron-wiki\       # Cytron Work (Docusaurus)
C:\Users\user\Documents\Cytron-Build-Tutorial\       # Cytron Central Tutorial Hub (pinned)
C:\Users\user\Documents\Restructure-Cytron-Tutorial-Page\ # Cytron Work
E:\Cytron-Article-Agent\                   # Cytron Work (keep or consolidate into approved E:\Cytron\)
E:\cytron-tutorial-dashboard\              # Cytron Work
E:\Cytron-AI-Coding-Pack\                  # Cytron Work
E:\maker-esp32-landing-page\               # Cytron Work
E:\makeresp32-video\                       # Cytron Work (after PAT revocation)
E:\KAI AI\Obsidian Vault\                  # Private Knowledge Vault (non-web, non-public)
E:\KAI AI\Novel\ & Personal\ & Khas\       # Private Creative/Financial/Family Docs (strictly private)
E:\PERSONAL\ & E:\3D_Models\ & E:\SIGMA\   # Offline Personal Vault & Binary Media
G:\Shared drives\Cytron Content Hub\       # Cloud-only Company Drive
```

> [!IMPORTANT]
> **Critical Root `.gitignore` Requirement:** Before placing any child Git repository under `E:\KhaiSpace\workspaces\` or `E:\KhaiSpace\archive\`, add `/workspaces/` and `/archive/` to `E:\KhaiSpace\.gitignore` so root `git status` and Cloudflare Pages builds never accidentally track nested repos, personal binaries, or secrets.

---

## 5. Project Registry Schema (Khai Space Hub)

Khai Space Hub already runs PostgreSQL 17.11 on Supabase (`dpicdhjaabfjbvppmsxk`) with a `public.projects` table (`id`, `workspace_id`, `slug`, `title`, `category`, `status`, `location`, `description`, `full_description`, `tags`, `metadata jsonb`, `created_at`, `updated_at`, `created_by`) protected by strict workspace RBAC & RLS.

To make **Projects Directory** display **ALL** projects (including external Cytron repos, isolated BizTrack, WSL runtimes, and local `workspaces/` repos) without breaking existing Hub queries or leaking private records, extend `public.projects` with typed first-class registry columns (additive, backward-compatible migration).

### 5.1 Field Mapping Against Required Registry Contract

| Required Registry Field | SQL Column (`public.projects`) | Type & Constraints | Purpose / Example |
|---|---|---|---|
| **Project ID** | `id` (UUID) + `project_code` (or `slug`) | `uuid PK`, `varchar(64) UNIQUE (workspace_id, slug)` | Stable immutable UUID + human slug (e.g., `cytron-studio`, `biztrack`, `khai-space-hub`) |
| **Project name** | `title` | `varchar(150) NOT NULL` | Display name in Projects Directory |
| **Category** | `category` | `varchar(100) NOT NULL` (constrained to the 7 canonical categories) | `AI Systems`, `Business Applications`, `Personal Applications`, `Hardware & IoT`, `Cytron Work Projects`, `Personal Documents & Content`, `Archived Projects` |
| **Description** | `description` (+ `full_description`) | `text NOT NULL` | Concise summary + optional full markdown notes |
| **Owner** | `owner_name` (+ `owner_org`) | `varchar(100) NOT NULL DEFAULT 'Khairul Tajudin'`, `varchar(100)` | Distinguishes personal (`Khairul Tajudin`) vs company (`Cytron Technologies`) vs business (`BizTrack`) |
| **Workspace path** | `workspace_path` (replaces/augments `location`) | `varchar(500)` | Exact local or WSL path (e.g., `E:\KhaiSpace\apps\hub`, `C:\Users\user\cytron-studio`, `cloud-only://G:/Shared drives/...`) |
| **Repository URL** | `repository_url` | `varchar(500)` (CHECK forbids embedded credentials like `@github.com`!) | Clean HTTPS URL (`https://github.com/MarketingCytron/cytron-studio.git`) or `NULL` for non-Git |
| **Default branch** | `default_branch` | `varchar(100) DEFAULT 'main'` | `main`, `master`, or `NULL` for non-Git |
| **Project status** | `status` | `public.project_status` ENUM (extended with `'Archived'`, `'Missing'`) | `Active`, `Production`, `In Development`, `Planning`, `Documented`, `Archived`, `Missing` |
| **Project type** | `project_type` | `public.project_type` ENUM | `monorepo_app`, `managed_workspace`, `external_repo`, `company_external`, `isolated_production`, `wsl_runtime`, `cloud_only`, `document_vault`, `concept_only` |
| **Deployment URL** | `deployment_url` | `varchar(500)` | Live production URL (e.g., `https://hub.khaispace.com`, `https://cytron-wiki.pages.dev`, `https://dashboard.khaispace.com`) |
| **Last activity** | `last_activity_at` | `timestamptz` | Timestamp of latest Git commit or verified filesystem/session activity |
| *(Governance Guardrail)* | `storage_policy` & `visibility_scope` | `varchar(40)` & `varchar(30)` | `storage_policy`: `central_allowed` / `external_fixed` / `strict_isolation` / `private_offline`; `visibility_scope`: `workspace_members` / `owner_only` |

### 5.2 Proposed Backward-Compatible SQL Migration (Design Spec — Not Executed)

```sql
-- Future Migration: extend public.projects for Centralized Project Directory
-- Target: khai-space-hub (dpicdhjaabfjbvppmsxk)

ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'Archived';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'Missing';

DO $$ BEGIN
  CREATE TYPE public.project_registry_type AS ENUM (
    'monorepo_app',
    'managed_workspace',
    'external_repo',
    'company_external',
    'isolated_production',
    'wsl_runtime',
    'cloud_only',
    'document_vault',
    'concept_only'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.project_visibility_scope AS ENUM (
    'workspace_members',
    'owner_only'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS owner_name       varchar(100) NOT NULL DEFAULT 'Khairul Tajudin',
  ADD COLUMN IF NOT EXISTS owner_org        varchar(100) NOT NULL DEFAULT 'Personal',
  ADD COLUMN IF NOT EXISTS workspace_path   varchar(500),
  ADD COLUMN IF NOT EXISTS repository_url   varchar(500),
  ADD COLUMN IF NOT EXISTS default_branch   varchar(100),
  ADD COLUMN IF NOT EXISTS project_type     public.project_registry_type NOT NULL DEFAULT 'managed_workspace',
  ADD COLUMN IF NOT EXISTS deployment_url   varchar(500),
  ADD COLUMN IF NOT EXISTS last_activity_at timestamptz,
  ADD COLUMN IF NOT EXISTS storage_policy   varchar(40) NOT NULL DEFAULT 'central_allowed',
  ADD COLUMN IF NOT EXISTS visibility_scope public.project_visibility_scope NOT NULL DEFAULT 'workspace_members',
  ADD CONSTRAINT chk_repo_url_no_embedded_creds
    CHECK (repository_url IS NULL OR repository_url !~ '^https?://[^/]+@'),
  ADD CONSTRAINT chk_storage_policy
    CHECK (storage_policy IN ('central_allowed', 'external_fixed', 'strict_isolation', 'private_offline'));

CREATE INDEX IF NOT EXISTS idx_projects_ws_category ON public.projects (workspace_id, category);
CREATE INDEX IF NOT EXISTS idx_projects_ws_type ON public.projects (workspace_id, project_type);
CREATE INDEX IF NOT EXISTS idx_projects_ws_last_activity ON public.projects (workspace_id, last_activity_at DESC NULLS LAST);
```

### 5.3 Privacy & RLS Guardrail for Personal/Sensitive Records

To satisfy the strict privacy requirement ("Personal/sensitive documents must NOT go into public web assets or be shown to unauthorized Hub users"):
- Add an RLS filter on `public.projects` `SELECT` policy so rows with `visibility_scope = 'owner_only'` (such as `Pengurusan_Kewangan`, `Appraisal`, `Khas`, `Penang Job Dashboard`, `E:\PERSONAL`) are **only readable when the authenticated user has `role = 'Owner'`** in `workspace_members`.
- Enforce the `chk_repo_url_no_embedded_creds` constraint at the database layer so no token-embedded Git URL can ever be inserted.
- Store **zero** `.env` values, API keys, bank CSVs, or raw personal documents in `projects.metadata` or `apps/hub/public/`.

### 5.4 TypeScript Registry Interface (`apps/hub/src/types/dashboard.ts`)

```ts
export type ProjectCategory =
  | "AI Systems"
  | "Business Applications"
  | "Personal Applications"
  | "Hardware & IoT"
  | "Cytron Work Projects"
  | "Personal Documents & Content"
  | "Archived Projects";

export type ProjectRegistryType =
  | "monorepo_app"
  | "managed_workspace"
  | "external_repo"
  | "company_external"
  | "isolated_production"
  | "wsl_runtime"
  | "cloud_only"
  | "document_vault"
  | "concept_only";

export interface ProjectRegistryRecord {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  description: string;
  ownerName: string;
  ownerOrg: "Personal" | "Cytron Technologies" | "BizTrack" | "Freelance";
  workspacePath: string | null;
  repositoryUrl: string | null;
  defaultBranch: string | null;
  status: ProjectStatus | "Archived" | "Missing";
  projectType: ProjectRegistryType;
  deploymentUrl: string | null;
  lastActivityAt: string | null; // ISO-8601
  storagePolicy: "central_allowed" | "external_fixed" | "strict_isolation" | "private_offline";
  visibilityScope: "workspace_members" | "owner_only";
}
```

---

## 6. Migration Roadmap & Risk Assessment

### 6.1 Phased Execution Plan

| Phase | Objective | Scope | Risk Level | Gate / Exit Criteria |
|---|---|---|---|---|
| **Phase 0: Security & Dirty-Tree Stabilization** | Eliminate secret leaks & prevent data loss before touching any folder | 1. Revoke GitHub PAT in `E:\makeresp32-video` and clean `.git/config`.<br>2. Commit/stash dirty trees in `E:\KhaiSpace`, `E:\Cytron-Article-Agent` (24 edits), `C:\Users\user\kai-ai` (29 edits), `Cytron-Build-Tutorial`, `cytron-tutorial-dashboard`, `Restructure-Cytron-Tutorial-Page`.<br>3. Initialize Git (private) for unversioned `Invoice-System` & `DailyTask-Worker` (with strict `.gitignore` for `.env*` & client PDFs).<br>4. Run manual `pg_dump` backup of Hub Supabase DB (`dpicdhjaabfjbvppmsxk`). | **High** (data loss / secret exposure if skipped) | Zero exposed PATs; zero unintended dirty trees; verified DB dump; new private repos pushed. |
| **Phase 1: Hub Registry Schema & Seed (Zero Physical Moves)** | Make ALL 45+ projects visible in Khai Space Hub Projects Directory immediately | 1. Apply additive SQL migration from §5.2 to Hub Supabase.<br>2. Update `ProjectsView` & `ProjectDetail` UI in `apps/hub` to display Category, Owner, Project Type badge, Workspace Path, Repo link, Deployment URL, and Last Activity.<br>3. Seed all personal, external Cytron, isolated BizTrack, and archived projects as metadata records (with `owner_only` RLS on sensitive entries). | **Low** | Projects Directory displays internal & external repos; Viewer/Member RLS test confirms `owner_only` rows are hidden. |
| **Phase 2: Root Scaffolding & Low-Risk Personal Rescues** | Establish `E:\KhaiSpace\workspaces\` and rescue volatile `scratch/` projects | 1. Add `/workspaces/` and `/archive/` to `E:\KhaiSpace\.gitignore`.<br>2. Rescue `esp32_s3_touch_amoled_175_casing` (+ `waveshare_3d`) and `penang-job-dashboard` from `.gemini/antigravity-ide/scratch/` into `E:\KhaiSpace\workspaces\hardware\` and `workspaces\personal\`.<br>3. Move `Nano33BLE_AMOLED` and `AI Desk Buddy` into `E:\KhaiSpace\workspaces\hardware\`.<br>4. Consolidate `E:\KAI AI\kai_token_*.py` into `E:\KhaiSpace\kai_orchestration\scripts\` (update cron/task scheduler paths). | **Low–Medium** | Root `git status` stays clean; rescued projects have Git history & build/open cleanly; token sync verified end-to-end. |
| **Phase 3: Active Personal & Business App Relocation** | Consolidate Khai's movable web apps under `E:\KhaiSpace\workspaces\` | 1. Move `E:\KAI AI\Tasks` (`DailyTask`) → `E:\KhaiSpace\workspaces\personal\daily-task`.<br>2. Move `E:\KAI AI\DailyTask-Worker` → `E:\KhaiSpace\workspaces\personal\daily-task-worker`.<br>3. Move `C:\Users\user\Invoice-System` → `E:\KhaiSpace\workspaces\business\invoice-system`.<br>4. Update any scheduled scripts/shortcuts/IDE bookmarks & Hub `workspace_path` records. | **Medium** (hardcoded paths / Wrangler / Next.js env) | `build_dashboard.py`, `wrangler dev`, and `next build` succeed; live `dashboard.khaispace.com` unaffected. |
| **Phase 4: Duplicate Cleanup & Archival** | Reclaim disk space & remove ambiguity across 7 duplicate clusters | 1. Move retired personal code (`Personal-Task-Management`, `C:\Users\user\kai-ai`) to `E:\KhaiSpace\archive\` (after verifying Git remotes).<br>2. Remove verified duplicates of `Cytron-AI-Coding-Pack` (3 copies + 2 zips) and stray `E:\--` / `E:\0b6df5a8-...` after diff verification.<br>3. Remove empty `Documents\Restructure-Cytron-Homepage`. | **Low–Medium** | Diff verification completed before any deletion; zero broken references in Antigravity or Cytron workflows. |
| **Phase 5: External Boundary Governance (No-Move Policy)** | Lock in permanent external boundaries for BizTrack, Cytron, WSL, and Personal Vault | 1. Confirm **BizTrack** stays permanently at `C:\Users\user\BizTrack` (metadata-only in Hub).<br>2. Confirm **Cytron Work Projects** remain in approved company locations (optionally group `E:\Cytron-*` under `E:\Cytron\` **only** after explicit Cytron/Khai confirmation).<br>3. Keep **WSL Hermes**, **`kai-bridge`**, **Obsidian Vault**, **Novel**, and **`E:\PERSONAL`** in place; keep Hub registry `last_activity_at` synced via periodic read-only metadata script. | **Low** | Governance policy documented in `E:\KhaiSpace\docs\architecture\`; periodic metadata sync running cleanly. |

### 6.2 Per-Project Migration Matrix

| Project | Current Location | Proposed Location | Repo Handling | Dependencies | Config Requirements | Backup Requirement | Risk | Verification Procedure |
|---|---|---|---|---|---|---|---|---|
| **Khai Space Public Site** | `E:\KhaiSpace` | **Keep** (`E:\KhaiSpace`) | Existing root Git (`khaispace.git`); add `/workspaces/` & `/archive/` to `.gitignore` | Node/Next.js 16, Cloudflare Pages | None | Git commit/push dirty tree first | **Low** | `npm run build` + `git status` ignores `workspaces/` |
| **Khai Space Hub** | `E:\KhaiSpace\apps\hub` | **Keep** (`E:\KhaiSpace\apps\hub`) | Existing monorepo | Next.js 16, Supabase `dpicdhjaabfjbvppmsxk`, Cloudflare Pages | Apply §5.2 migration; update Hub UI | `pg_dump` before schema migration | **Low** | `npm run build`, `typecheck`, RLS tests `01..03` pass |
| **kai_orchestration (AER)** | `E:\KhaiSpace\kai_orchestration` | **Keep** (+ absorb `kai_token_*.py` into `scripts/`) | Existing monorepo | Python 3, `agy.exe`, WSL Hermes, Supabase edge functions | Update path references in WSL Hermes / scheduled token sync | Commit dirty files + copy `E:\KAI AI\Backups\Phase3` | **Medium** | `pytest kai_orchestration/tests`, run dry-run token sync |
| **KAI Hermes Runtime** | WSL `/home/user/.hermes/hermes-agent` | **Keep in WSL** (external) | Keep upstream clone untouched | WSL2 Ubuntu, DeepSeek API, Telegram Gateway, Obsidian mount | Update workspace registry paths if moved projects are referenced in Hermes skills | Snapshot `/home/user/.hermes` config (excl. secrets) | **Low** | Hermes CLI status & Telegram ping |
| **kai-bridge Spool** | `C:\Users\user\kai-bridge` | **Keep** (external runtime spool) | Non-Git (runtime queue) | Shared between WSL Hermes & Windows AER | None (do not relocate unless updating both sides) | None (ephemeral queue) | **Low** | Send canary relay task |
| **BizTrack** | `C:\Users\user\BizTrack` | **KEEP UNTOUCHED** (strict isolation; Hub metadata link only) | Keep `khairultajudin/BizTrack.git` untouched | Own Supabase DB, own Vercel deployment, WSL backups | **Zero changes.** Register clean metadata row in Hub only | Existing WSL `/home/user/BizTrack-backups` | **Zero** (no-touch policy) | Verify Hub card links to BizTrack without touching repo/DB |
| **Invoice System (`khai-invoice`)** | `C:\Users\user\Invoice-System` | `E:\KhaiSpace\workspaces\business\invoice-system` | **Init new private Git repo** first; `.gitignore` `.env*`, `.next`, `*.pdf` | Next.js, Supabase, `@resvg/resvg-js`, `jspdf` | Move `.env.local` safely (not in Git); keep client PDFs in `E:\KAI AI\Invoice` | Full folder zip backup before Git init & move | **Medium** | `npm run build` + generate test invoice PDF locally |
| **DailyTask Dashboard** | `E:\KAI AI\Tasks` | `E:\KhaiSpace\workspaces\personal\daily-task` | Keep `khairultajudin/DailyTask.git` (move repo intact) | Python 3 (`build_dashboard.py`), GitHub Pages | Update any script/Obsidian link pointing to `E:\KAI AI\Tasks` | Already pushed to GitHub (`clean`) | **Low** | Run `python build_dashboard.py`, verify `git status` & Pages deploy |
| **DailyTask-Worker** | `E:\KAI AI\DailyTask-Worker` | `E:\KhaiSpace\workspaces\personal\daily-task-worker` | **Init new private Git repo**; ensure `.env*` ignored | Cloudflare Wrangler (`kai-dashboard` worker) | Preserve `.env`/`.env.local` locally; verify Cloudflare secrets unchanged | Copy folder backup before move | **Medium** | `npx wrangler whoami` & dry-run check against `dashboard.khaispace.com` |
| **Nano33BLE_AMOLED** | `E:\Nano33BLE_AMOLED` | `E:\KhaiSpace\workspaces\hardware\nano33ble-amoled` | Keep `khairultajudin/Nano33BLE_AMOLED.git` | Arduino IDE / ESP32 & Nano 33 BLE toolchains | None | Already pushed (`clean`) | **Low** | Verify `git status` & sketch folder opens in Arduino IDE |
| **ESP32-S3 AMOLED Casing** | `...\.gemini\antigravity-ide\scratch\esp32_s3_touch_amoled_175_casing` (+ `waveshare_3d`) | `E:\KhaiSpace\workspaces\hardware\esp32-s3-amoled-casing` | **Init new private Git repo** (Git LFS or ignore huge `.zip`s) | Static HTML + STL/STEP CAD files | Merge `waveshare_3d` into `cad-reference/` | Zip backup before moving out of `scratch/` | **Low** | Open `index.html` locally; verify all STL/STEP files intact |
| **AI Desk Buddy** | `E:\KAI AI\AI Desk Buddy` | `E:\KhaiSpace\workspaces\hardware\ai-desk-buddy` | Init Git when firmware begins | Maker ESP32 + Telegram | Update Obsidian link in `Project Index.md` | Copy `README.md` | **Low** | Verify file readable & linked in Hub |
| **Penang Job Dashboard** | `...\.gemini\antigravity-ide\scratch\penang-job-dashboard` | `E:\KhaiSpace\workspaces\personal\penang-job-dashboard` *(or `archive/`)* | Optional private Git (never public) | Static HTML/CSS/JS | Mark `visibility_scope = 'owner_only'` in Hub | Copy before move | **Low** | Open `index.html` locally; verify hidden from non-Owner Hub roles |
| **TaskPulse (`Personal-Task-Management`)** | `E:\Personal-Task-Management` | `E:\KhaiSpace\archive\personal-task-management` | Snapshot/archive as-is (exclude `node_modules` if zipping) | Vite + Supabase (retired) | Mark status = `Archived` in Hub | Optional zip to backup drive | **Low** | Confirm no active deployment depends on local folder |
| **KAI AI Web App (Legacy)** | `C:\Users\user\kai-ai` | `E:\KhaiSpace\archive\kai-ai-legacy` | Commit dirty branch (`archive/2026-10-snapshot`) to `KhairulTajudin13/kai-ai.git` before moving | Next.js (superseded by Hermes + Hub) | Remove active localhost shortcuts; keep `.env*` out of Git | Push archive branch to GitHub | **Medium** (80 untracked files) | Verify `git log` & remote branch before moving folder |
| **Cytron Studio** | `C:\Users\user\cytron-studio` | **Keep** (company approved; Hub metadata-only) | Keep `MarketingCytron/cytron-studio.git` | Vite 8 + React 19 | Register metadata row (`company_external`) in Hub | Already clean & pushed | **Zero** | Verify Hub directory entry & external link |
| **Cytron Wiki** | `C:\Users\user\Documents\cytron-wiki` | **Keep** (company approved; Hub metadata-only) | Keep `KhairulTajudin13/cytron-wiki` | Docusaurus + Cloudflare Pages | Register metadata row (`https://cytron-wiki.pages.dev`) | Already clean & pushed | **Zero** | Verify Hub directory entry & live URL |
| **Cytron Build Tutorial** | `C:\Users\user\Documents\Cytron-Build-Tutorial` | **Keep** (explicitly pinned in README; Hub metadata-only) | Keep `MarketingCytron/Cytron-Build-Tutorial.git` | Claude Cowork + GitHub Pages | **Do NOT move** (breaks Claude project & `HUB.md` path references) | Commit/review 22 untracked staging files | **Zero** | Verify Hub metadata link; verify open credential tickets resolved |
| **Cytron Article Agent** | `E:\Cytron-Article-Agent` | **Keep** (or approved `E:\Cytron\` only if company-approved; Hub metadata-only) | Commit 24 modified + 8 untracked files to `MarketingCytron/Cytron-Article-Agent.git` | Python `.venv`, faster-whisper, Claude agents, `.secrets/` | **Do NOT move** without confirming Cytron path & recreating `.venv` | Backup `.secrets/` locally + push code changes | **Medium** (dirty tree + `.venv`) | `git status` clean; verify `.venv` intact |
| **Maker ESP32 Landing Page, Video Planner, Tutorial Dashboard, AI Coding Pack, Restructure Tutorial Page** | Current Cytron locations (`E:\` & `Documents\`) | **Keep** (company locations; Hub metadata-only) | Keep existing `MarketingCytron` / `KhairulTajudin13` remotes; **revoke PAT in `E:\makeresp32-video`** | Static HTML / Python / GitHub Pages | Strip PAT from `makeresp32-video` remote; register metadata in Hub | Commit dirty files in `cytron-tutorial-dashboard` & `Restructure-Cytron-Tutorial-Page` | **Low** (PAT revoke = **High priority**) | Verify clean remotes (no `ghp_`), verify Hub directory cards |
| **Obsidian Vault, Novel, Khas, Personal, Appraisal, 3D_Models, PERSONAL, SIGMA** | `E:\KAI AI\*`, `E:\PERSONAL`, `E:\3D_Models`, `E:\SIGMA` | **Keep in Private Non-Web Vault** (do NOT put in `E:\KhaiSpace\public` or root Git) | Non-Git (periodic encrypted/offline backups) | Obsidian, Hermes Agent mount (`/mnt/e/KAI AI/Obsidian Vault`) | Register high-level `document_vault` entries in Hub with `visibility_scope = 'owner_only'` | Periodic snapshot to `E:\KAI AI\Backups` & external drive | **Low** (High privacy impact if mishandled) | Confirm zero sensitive files under `E:\KhaiSpace\public\` and `owner_only` RLS enforced |
