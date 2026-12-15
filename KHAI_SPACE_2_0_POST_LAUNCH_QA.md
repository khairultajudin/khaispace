# KHAI SPACE 2.0 — POST-LAUNCH QA REPORT

**Date:** 2026-11-21 (GMT+8)
**Production URL:** https://khaispace.com
**Commit under test:** `844d7fb feat(web): Khai Space 2.0 — interactive digital studio redesign`
**Method:** HTTP status checks (curl), rendered-DOM inspection, and true in-browser interaction tests via Puppeteer (headless Chrome 157) on desktop (1440×900) and mobile (390×844) viewports. No production code was changed during this QA.

---

## 1. Executive Summary

| Area | Result |
|---|---|
| Static routes | **8/9 PASS** — 1 route broken |
| Project detail pages | **8/8 PASS** |
| WhatsApp handoff | **PASS** (verified number) |
| Brief Builder (P0) | **PASS** (full 4-step flow) |
| Scope Estimator (P0) | **PASS** (no fabricated RM) |
| Interactive Lab (P1) | **PASS** (4 demos render + interact) |
| Mobile responsiveness / nav | **PASS** (toggle + 6/6 links) |
| **Project Explorer (P0)** | **BLOCKED — critical routing defect** |

**One critical defect found:** the **Projects directory page (`/projects`) is unreachable in production** — it 301-redirects to the homepage. The Project Explorer (P0 search/filter) is therefore inaccessible to visitors, and the "Projects" link in the navigation is broken.

---

## 2. Route & Content Verification

All routes were fetched with redirect-following and status recorded.

| Route | Status | Title | Key marker | Result |
|---|---|---|---|---|
| `/` | 200 | Khai Space — Ideas into Digital Solutions. | ✓ | PASS |
| `/about` | 200 | About \| Khai Space | ✓ | PASS |
| `/services` | 200 | Services \| Khai Space | "AI & Automation" | PASS |
| `/projects` | **301 → `/`** | *(homepage)* | ✗ | **FAIL** |
| `/lab` | 200 | Interactive Lab \| Khai Space | ✓ | PASS |
| `/start-a-project` | 200 | Start a Project \| Khai Space | "Brief" | PASS |
| `/contact` | 200 | Contact \| Khai Space | "WhatsApp" | PASS |
| `/sitemap.xml` | 200 | — | ✓ | PASS |
| `/robots.txt` | 200 | — | ✓ | PASS |

All 8 project detail pages return 200 with technology/feature/problem/approach/outcome sections present:

`biztrack`, `memburu-jejak`, `hidroponik`, `air-fryer-dashboard`, `khai-space-studio`, `3d-printing-prototyping`, `ai-workflow-triage`, `iot-telemetry-console`.

---

## 3. CRITICAL DEFECT — `/projects` 301-redirects to homepage

### Symptom
```
$ curl -I https://khaispace.com/projects
HTTP/2 301
location: https://khaispace.com/
```
- `/projects` and `/projects/` both 301-redirect to `https://khaispace.com/` (the home page).
- `https://khaispace.com/projects.html` returns **308** (also redirects to `/`).
- The navigation "Projects" link (4 occurrences of `href="/projects"`) therefore sends visitors to the homepage instead of the projects directory.

### Root cause
The site uses `output: "export"` (Next.js static export) with the default `trailingSlash: false`. The build emits:
- `out/projects.html` — the projects **index** (flat file, confirmed to contain the full Project Explorer markup including `<input id="project-search">`, "Search by project name…", and "Has Demo").
- `out/projects/` — a **directory** created for the dynamic `[slug]` detail routes (contains `biztrack.html`, `hidroponik.html`, etc.).

Cloudflare Pages resolves `/projects` to the `projects/` directory (which has no `index.html`), and its fallback redirects to the site root. The detail pages are unaffected because each has a distinct flat `.html` file that Cloudflare serves correctly (`/projects/biztrack` → 200).

### Impact
- The **Project Explorer (P0)** — keyword search, category/status filters, demo toggle, sorting — is completely unreachable.
- The primary "Projects" entry point in the site navigation is broken.
- No other routes are affected (verified `/lab`, `/services`, `/about`, `/contact`, `/start-a-project` all 200 with no redirect).

### Recommended fix (NOT applied — requires your decision)
1. **Preferred:** set `trailingSlash: true` in `next.config.ts` so Next.js emits `out/projects/index.html` (directory index), which Cloudflare Pages serves at `/projects` correctly. Re-run `npm run build` and push `main`.
2. **Alternative:** add a Cloudflare Pages redirect rule mapping `/projects` → `/projects.html` (or serve `projects.html` for the clean URL).

### Evidence
- Local `out/projects.html` (97,947 bytes) contains `project-search`, `Search by project name`, `Has Demo` → the Explorer component is present and correct in the build.
- The defect is purely routing/configuration, not a code bug in the Explorer.

---

## 4. Interactive Feature Verification (in-browser, Puppeteer)

### 4.1 Project Brief Builder (P0) — **PASS**
Full end-to-end click-through on the live site:

| Step | Action | Result |
|---|---|---|
| 1 | Select "Web Applications" category | PASS |
| 2 | Heading "Tell us about your idea" shown; typed problem into `textarea#brief-problem` | PASS |
| 3 | Heading "Indicative scope & target timeline" shown | PASS |
| 4 | Filled `input#brief-name` ("Aiman") and `input#brief-contact` ("+60 12-345 6789") | PASS |
| — | "Brief Summary" rendered; WhatsApp handoff link enabled | PASS |

Generated WhatsApp URL (verified number + URL-encoded message, not auto-sent):
```
https://wa.me/60187604289?text=Hi%20Khai%20Space%2C%20I%20pr...
```
Progress indicator ("Step N of 4"), Previous/Continue navigation, validation, and editable review summary all present and functioning.

### 4.2 Project Estimator (P0) — **PASS**
- Tab "Scope Estimator" activates correctly.
- Controls present: 6 service categories, 3 readiness levels ("Early idea", "Rough notes/sketches", "Clear brief & content"), plus "Carry Into Brief" and "Copy Scope Text" actions.
- Produces a scope result. **No RM/pricing figures anywhere** (satisfies the "no fabricated pricing" constraint).
- "Carry Into Brief" pre-fills the Brief Builder (handoff wired).

### 4.3 Interactive Lab (P1) — **PASS**
All four demos render with simulated data and are clearly labelled as simulations:
- Mini Operations Dashboard
- Structured Intake & Triage Workflow
- Connected Environment Telemetry Monitor (simulated 28.6 °C reading)
- Live Batch Scaler & Countdown Timer

"Reset Mini Operations Dashboard demo" button executes successfully. The "Khai Space Project Advisor" (P2) panel renders as the documented placeholder interface (no live LLM, no frontend key).

### 4.4 WhatsApp Handoff — **PASS**
- Floating control + contextual CTAs use the **verified number**: `https://wa.me/message/5T5FYRRLKN57O1` (test digits `60187604289`).
- All `wa.me` links across the site reference the verified number (4 links on homepage; brief-builder handoff URL-encodes the composed message).
- No invented numbers detected.

### 4.5 Mobile Responsiveness — **PASS**
- `<meta name="viewport" content="width=device-width, initial-scale=1"/>` present.
- Mobile nav toggle (`aria-label="Open navigation menu"`) opens the panel (`aria-expanded="true"`).
- All 6 nav targets reachable on mobile: Home, Services, Projects, Lab, About, Start a Project.

---

## 5. Result Tally

**Automated interaction suite (26 checks):** 23 PASS / 1 FAIL / 2 PARTIAL.
**End-to-end Brief Builder + Estimator suite (9 checks):** 9 PASS / 0 FAIL.

The single FAIL and both PARTIALs in the first suite are explained by the `/projects` routing defect (search input / filter buttons are unreachable because the page redirects) — not by component bugs. The Brief Builder "name input" PARTIAL was an initial-step observation: step 1 intentionally contains only category buttons (the name field appears on step 4), confirmed correct by the full end-to-end run.

---

## 6. Screenshots (evidence)

Captured during the run (Windows temp, 1440×900 and 390×844):
- `brief-builder-step4.png` — completed brief with WhatsApp handoff
- `estimator.png` — scope estimator
- `lab.png` — interactive lab demos
- `mobile-home.png` / `mobile-menu-open.png` — mobile nav
- `start-a-project.png` — brief builder step 1
- `projects-initial.png` / `projects-search-iot.png` — **both resolve to the homepage**, confirming the `/projects` redirect defect

---

## 7. Recommendation

1. **Fix the `/projects` routing** (critical) — the Project Explorer and Projects directory are unreachable. Small config change (`trailingSlash: true`) + rebuild + push.
2. Everything else passes. No production code should be changed for any other reason.
