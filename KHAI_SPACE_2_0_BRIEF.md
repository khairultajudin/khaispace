# KHAI SPACE 2.0 — AER ENGINEERING BRIEF

> AER mode: high autonomy, accept-edits, auto-approve. This file is the authoritative spec.
> Repository root (SCOPE BOUNDARY): `E:\KhaiSpace`
> Production domain: https://khaispace.com
> Deployment: existing Cloudflare Pages production setup.
> Private Hub (`apps/hub`), BizTrack, Supabase, Vercel, Hermes, KAI Gateway, AER, Obsidian are OUT OF SCOPE and must remain untouched.

## 1. MISSION
Transform the existing Khai Space public website into **KHAI SPACE 2.0 — Interactive Digital Studio**.
Brand message: "Ideas into Digital Solutions."
The website must evolve beyond a static project portfolio into an engaging, interactive, professional client-acquisition platform.

- Primary audience: individuals who have ideas, problems or requirements solvable through technology.
- Secondary audience: freelancers, creators, entrepreneurs, small business owners.
- Primary business objective: generate qualified project inquiries through WhatsApp.

Deliver a working website — do not stop at a proposal or mockup.

## 2. AUTONOMY
Antigravity is authorized to inspect, create, edit, refactor and delete files within the approved scope; install suitable dependencies; design/implement pages, components and interactive functionality; run terminal commands, type checks, linting, builds and tests; create branches and commits. Merge to main, push to origin, and deploy to the existing Cloudflare Pages production environment when release criteria are met. Do not ask for routine approvals; escalate only when genuinely blocked or an exceptional risk cannot be mitigated. Use existing credentials and integrations; never ask for secrets.

## 3. STRICT BOUNDARIES
- Scope = public Khai Space website only. Repo root `E:\KhaiSpace`. Domain khaispace.com.
- Private Khai Space Hub is a SEPARATE app — do NOT redesign it. Do NOT change Hub auth, RLS, DB schema or private data.
- Do NOT touch BizTrack (source, production data, Supabase, Vercel).
- Do NOT modify Hermes, KAI Gateway, AER, Obsidian or unrelated projects.
- Do NOT publish personal/company/client-confidential info.
- Do NOT move unrelated projects or restructure the monorepo.
- Inspect repository ownership and application boundaries before editing.

## 4. DESIGN SYSTEM
Direction: Modern Startup Showcase / Interactive Digital Studio.

Brand: Khai Space — Interactive Digital Studio. Personality: creative, capable, approachable, modern, trustworthy. Main CTA: "Start a Project". Main contact: WhatsApp.

Palette:
- Deep Navy #0C2340 · Electric Blue #2563EB · Violet #7C3AED · Cyan #22C3EE
- Warm Off-white #FAF8F4 · White #FFFFFF · Light Grey #F1F5F9 · Dark Text #172033

Typography: Inter (body/interface), Manrope (display headings). Reuse existing self-hosted fonts if suitable.

Visual language: Bento Grid layouts, bold readable headlines, controlled gradient accents, abstract geometric visuals + subtle motion, rounded cards with restrained shadows, authentic product mockups/project screenshots, consistent Lucide iconography, generous spacing, strong hierarchy. AVOID generic AI-template look, excessive gradients/animations, unnecessary glassmorphism, visual clutter. Respect `prefers-reduced-motion`.

## 5. INFORMATION ARCHITECTURE
Navigation (simple, responsive): Home / Services / Projects / Lab / About / Start a Project.

Pages:
- **Home** — Hero, studio intro, services overview, featured projects, Interactive Lab preview, How We Work, Why Khai Space, strong final CTA.
- **Services** — six categories, each with problems-solved / capabilities / deliverables / related projects / WhatsApp CTA:
  AI & Automation · Web Applications · IoT & Engineering · Custom Digital Solutions · Website Design · Technical Consulting
- **Projects** — searchable + filterable directory (filter by category & status), cards with authentic visuals, detail pages (technologies, features, problem, approach, outcome where verified), demo links only when working and safe.
- **Interactive Lab** — dedicated space for visitors to try selected interactive demos.
- **About** — studio intro, capabilities, technology areas, working approach, verified experience.
- **Start a Project** — Project Brief Builder, clear WhatsApp conversion flow, fallback contact from existing verified public details.

Do NOT create unnecessary pages to inflate page count.

## 6. INTERACTIVE FEATURES (priority order)
**P0 — Project Explorer**: search, filter by category, interactive cards, details, responsive, clear demo/status labels.
**P0 — Project Brief Builder**: guided multi-step form. Collect: name/preferred contact, project category, problem/idea, desired functionality, budget range (optional), target timeline (optional). Requirements: progress indicator, prev/next nav, validation, review summary before generating, allow editing answers, generate structured WhatsApp message (do NOT auto-send).
**P0 — Project Estimator**: transparent indicative estimator — project type, complexity, required features → indicative scope/complexity estimate. Clearly state it is preliminary, not a binding quote. Do NOT invent market pricing or present unapproved prices as official rates; if no reliable pricing, provide a scope summary instead of fabricated RM amounts. Offer WhatsApp follow-up.
**P1 — Interactive Lab**: safe self-contained demos (mini dashboard interaction, workflow automation demo, IoT sensor visualization with simulated data, small web-app feature demo). ALL demo data must be synthetic. NEVER connect demos to production DBs or client accounts. Clearly label simulations.
**P2 — AI Project Assistant**: prepare an EXTENSIBLE interface for a future AI assistant. No insecure API key in frontend. No non-functional placeholder chatbot. If no approved AI backend exists, implement a clear placeholder OR defer + document required backend architecture.

## 7. WHATSAPP CONVERSION
WhatsApp = primary contact. Implement: floating WhatsApp control, contextual CTAs on service/project pages, Project Brief Builder handoff, preformatted messages, URL encoding + mobile/desktop compat, clear user action before opening WhatsApp.
Use ONLY the verified number already present in the public repo/config: `+60 18-760 4289` → `https://wa.me/message/5T5FYRRLKN57O1`. NEVER invent a phone number. If the number is missing/invalid, report it as a deployment config requirement — do not fabricate.

## 8. CONTENT & DATA GOVERNANCE
Reuse authentic public project assets. Do NOT invent client names, testimonials, performance metrics, commercial prices, or unverified achievements. Do NOT expose private repos, credentials, internal dashboards or customer records, or sensitive documents. Label prototypes/concepts/demos accordingly. Use neutral wording or omit claims where evidence is missing.

## 9. TECHNICAL IMPLEMENTATION
Reuse existing stack: Next.js App Router, React, TypeScript strict, Tailwind CSS 4, self-hosted Inter + Manrope, Cloudflare Pages. Do NOT upgrade major deps without clear reason.
Requirements: reusable components, maintainable pages, type-safe data models, accessible controls, form validation, secure server-side handling where needed, no secrets in client bundles, no unnecessary DB dependency, optimized images, responsive layouts, proper error/empty states. Keep public site independent from private Hub routes/data.

## 10. SEO / ACCESSIBILITY / PERFORMANCE
SEO: unique title+meta per page, semantic headings, Open Graph, canonical URLs, sitemap + robots, factual structured data only, descriptive alt text, search-friendly project pages.
A11y: keyboard nav, visible focus, accessible forms/labels, sufficient contrast, reduced-motion support, semantic HTML.
Perf: optimize images/fonts, avoid unnecessary client JS, lazy-load below-fold media, avoid layout shift, lightweight animations, review Core Web Vitals.

## 11. IMPLEMENTATION PHASES
- **Phase 0 — Audit**: inspect repo + live site, routes/components, design/SEO/analytics/deploy config, project content + assets, produce plan, verify public/Hub boundary.
- **Phase 1 — Design System + Core Redesign**: visual tokens, nav/footer, responsive layout, hero, services, featured projects, about + CTA sections.
- **Phase 2 — Pages & Project Experience**: services, projects directory, project detail, about, start-a-project.
- **Phase 3 — Interactive Features**: project explorer, brief builder, estimator, WhatsApp handoff, interactive lab.
- **Phase 4 — Advanced Experience**: AI assistant architecture (implement only if secure + functional; document deferred features).
- **Phase 5 — QA & Production**: typecheck, lint, build, tests, responsive/a11y/SEO/link/form verification, deploy, post-deploy health checks.
Do not skip audit, QA or deploy verification.

## 12. TESTING
Verify desktop/tablet/mobile, navigation/routes, project search+filter, details, brief-builder validation, estimator calcs, WhatsApp message generation, all primary CTAs, keyboard nav, reduced motion, broken links/images, SEO metadata, production build. Run existing tests + add regression tests. Do NOT report a test as passed unless actually executed.

## 13. DEPLOYMENT & RELEASE
Before deploy: verify git tree, confirm only intended public-site files changed, review diff, confirm no secrets/private data, confirm domain + Cloudflare config. Then commit (meaningful messages), merge to main, push, deploy via existing process, verify https://khaispace.com, check pages/assets/nav/contact flow, monitor errors, preserve rollback via git history. Do NOT change unrelated Cloudflare projects or DNS.

## 14. COMPLETION REPORT
Create `E:\KhaiSpace\KHAI_SPACE_2_0_REDESIGN_REPORT.md` with: audit findings, final design system, pages implemented, interactive features completed, deferred features + reasons, technical changes + deps, test results, SEO/a11y/perf review, git commit/merge details, deployment URL + verification, remaining config requirements, recommended next improvements. Use accurate statuses: COMPLETED / PARTIAL / DEFERRED / BLOCKED.

## 15. SUCCESS CRITERIA
Coherent modern Interactive Digital Studio identity; all six service categories understood; genuine projects explorable; functional tools; project brief preparable; WhatsApp inquiry initiable; mobile + desktop; SEO/a11y/perf checked; production deploy verified; Hub/BizTrack/unrelated systems untouched.

## AER EXECUTION NOTE
Own the complete engineering delivery. Make sensible design/implementation decisions independently. Report genuine blockers only. The private Hub lives in `apps/hub` — verify you never modify files under it, and never touch BizTrack/Supabase/Vercel paths.
