---
type: Work Item
id: 0001-12
title: "README, SITE_URL/deploy guide, corrected extensibility evidence, and legacy index check"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 1
test_scope: auto
area: docs
depends_on:
  - 0001-11
gates:
  - unit-tests
optional_gates:
  - cwn-review
  - cwn-perf
required_agents: []
covers_ledger:
  - L5
  - L6
  - L7
  - L8
  - L12
  - L13
  - L14
target_files:
  - README.md
  - .env.example
  - .cwn/evidence/ac11-data-driven-extensibility.md
  - .cwn/evidence/ac7-data-driven-extensibility.md
cwn_schema: 1
---

## What to build
Update docs and capture AC11 evidence for the corrected Spec.

- `README.md`: rewrite to match the corrected Spec — overview (static single-page Astro portfolio, no UI framework, host-agnostic `dist/`); requirements (Node >= 20.3, verified on Node 24); install and commands (`npm install`, `npm run dev`, `npm run build`, `npm run preview`, `npm run check`, `npm run verify`, `npm run test:e2e`; note `npx playwright install chromium` on a fresh machine); repo map; content editing for `src/data/site.ts`, `projects.ts`, `testimonials.ts`, `clients.ts` including all supplied URLs (Calendly primary CTAs, Google Drive resume, `mailto:` email line, LinkedIn `https://www.linkedin.com/in/rahimshahmandozay`, X(Twitter) `https://x.com/rsmandozay`); explicitly state there are no project links for either project, the `See live` (both cards) and `Read case study →` (card 1) labels are plain text, and filling `projects[].liveUrl` / `caseStudyUrl` turns them into anchors with no `.astro` edits; appending a project object adds a new row; Shekiba/testimonial default avatar placeholder (`image: ""` → 56px `#F4F7F2` circle); image mapping from the Figma exports (hero with-shadow desktop/mobile, work-agrimate-ai, work-pj-distributer, avatar-muhammad-nabi, avatar-rahim-dad-azimi, logo-talent-forge, logo-al-habib-habibi, green-dot, contact-glow, about-rahim, arrow-up, favicon, og-image); variable Inter 350/400/500; `SITE_URL` configuration (`.env.example`, `.env`, default `https://rahimshah.example`, canonical/social URLs update on rebuild); host-agnostic deploy note; legacy `index.html` untouched and excluded from the build; static-only boundary (no backend/forms/third-party runtime requests; only outbound links are Calendly, Google Drive, LinkedIn, X and mailto).
- `.env.example`: keep `SITE_URL=https://your-domain.example` with a short comment explaining the default fallback.
- Extensibility evidence in `.cwn/evidence/ac11-data-driven-extensibility.md`: temporarily set one project `liveUrl`, card 1 `caseStudyUrl`, and append a third project object in `src/data/projects.ts` only; run `npm run build`; confirm in `dist/index.html` that the matching labels become anchors with `target="_blank" rel="noopener noreferrer"` and a third `[data-project-card]` renders, with zero `.astro` edits; restore launch data exactly (no project URLs, 2 projects), rebuild, and run `npm run verify` to exit 0. Record commands, before/after snippets and results. Archive or remove the stale `.cwn/evidence/ac7-data-driven-extensibility.md` so no contradictory old evidence remains.
- Confirm legacy `index.html` at repo root is unchanged (SHA-256 `364a67c2fa272c5fe33aca255880e3a9f9a8be3978fa79ff55de22b6f7fec163`, 21,671 bytes) and is not referenced by the Astro build or `dist/`.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR13, FR15, FR18; Acceptance Criteria AC11/AC12; Technical Decisions (Git, Environment & Deploy); Future Inputs; Asset Manifest; Link Map.
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L5, L6, L7, L8, L12, L13, L14.
- Repository state after items 01-11: `package.json` scripts, `src/data/*.ts`, `public/images/`, `scripts/verify-dist.mjs`, `playwright.config.ts`, `tests/`, `.env.example`, `.gitignore`, `index.html`.

## Out of scope
- Changing site behavior, components, copy or approved data beyond the temporary evidence edit (which must be restored); adding real project URLs or a production domain.
- Documenting any host-specific adapter, CI pipeline, or new dependency.

## Acceptance criteria
- [x] AC1: `README.md` documents the overview, Node >= 20.3 requirement, install/dev/build/preview/check/verify/test:e2e commands (with first-run Chromium install note), data editing in all four `src/data/*.ts` files, all supplied URLs (Calendly, Drive, mailto, LinkedIn, X), that project links are intentionally absent and how to add them later, project stacking, image mapping from exports, the default testimonial avatar placeholder, variable Inter 350/400/500, `SITE_URL` setup with default `https://rahimshah.example`, host-agnostic `dist/` deployment, the untouched legacy `index.html`, and the static-only boundary; every command it lists exists in `package.json` or is `npm install` / `npx playwright install chromium`.
- [x] AC2: `.env.example` contains `SITE_URL=https://your-domain.example` with a comment; no `.env` file is tracked (`git check-ignore .env` succeeds); `.gitignore` still excludes `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`, `.env` and `.env.local`.
- [x] AC3: `.cwn/evidence/ac11-data-driven-extensibility.md` records the data-driven seam: with only `src/data/projects.ts` changed, `npm run build` emits the matching project labels as anchors with `target="_blank"` and `rel="noopener noreferrer"` and renders a third `[data-project-card]`, with zero `.astro` file changes; launch data is then restored exactly (no project URLs, 2 projects) and the recorded `npm run verify` exits 0.
- [x] AC4: Legacy `index.html` at repo root still matches SHA-256 `364a67c2fa272c5fe33aca255880e3a9f9a8be3978fa79ff55de22b6f7fec163` (21,671 bytes) and is not referenced by the Astro build or present in `dist/`; `npm run check`, `npm run build` and `npm run verify` exit 0 on the restored tree.
- [x] AC5: The stale `.cwn/evidence/ac7-data-driven-extensibility.md` is archived or removed so no old 4-card/hidden-link evidence contradicts the corrected spec.

## Covers
- **User Stories:** US4 Data-driven content editing and project stacking, US5 Host-agnostic deploy with SITE_URL, US6 Local verification and screenshots
- **Requirements:** FR13 Link policy, FR15 Copy fidelity, FR18 Verification scripts
- **Testing Strategy:** Unit/content tests, Manual visual review
- **Interview Ledger:** L5, L6, L7, L8, L12, L13, L14

## Blocked by
- 11-playwright-smoke-responsive.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-review`, `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `npm run verify`
