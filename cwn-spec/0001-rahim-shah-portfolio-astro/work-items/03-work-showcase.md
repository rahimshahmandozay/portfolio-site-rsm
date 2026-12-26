---
type: Work Item
id: 0001-03
title: "Work showcase: 4 data-driven project cards and localized project images"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: ui-work
depends_on:
  - 0001-01
gates:
  - unit-tests
  - cwn-review
optional_gates:
  - cwn-perf
required_agents:
  - testing-expert
  - frontend-architect
covers_ledger:
  - L1
  - L2
  - L3
  - L5
  - L6
  - L11
  - L12
  - L14
target_files:
  - src/components/Work.astro
  - src/components/ProjectCard.astro
  - src/pages/index.astro
  - public/images/agrimate-field.png
  - public/images/agrimate-phone.png
cwn_schema: 1
---

## What to build
Build the Work showcase over `src/data/projects.ts` and add the localized project images.

- `src/components/Work.astro` (`<section id='work'>`): `<h2>My recent showcase</h2>` and the 4 `ProjectCard` entries in data order inside a grid with 2 columns on desktop and 1 column at <=768px.
- `src/components/ProjectCard.astro`: renders one element carrying `data-project-card` per project with: local `<img>` from `project.image` and exact `project.imageAlt`; `project.title`; and a link row gated on trimmed URLs only: `project.liveUrl.trim()` non-empty renders `See live`, `project.caseStudyUrl.trim()` non-empty renders `Read case study →`, both external links with `target='_blank'` and `rel='noopener noreferrer'`; `project.comingSoon === true` renders the grey `Coming soon` note carrying `data-coming-soon`; when no URL is set and `comingSoon` is false, no link row or note is emitted. Never emit empty `href`, `href='#'`, or invented labels.
- **Images**: crop the 640x640 Agrimate field photo from `C:/Users/rahim/Desktop/Portfolio/Portfolio website -desktop.png` into `public/images/agrimate-field.png` (used by cards 1 and 4), and write the byte-identical temporary stand-in `public/images/agrimate-phone.png` (used by cards 2 and 3). Both paths stay data-driven in `projects.ts` so originals can replace them with no code changes.
- **Styling**: follow the reference PNG card treatment (image, title typography, spacing, grey note); add hover/`:focus-visible` feedback on cards and links; images and titles must fit within 390px without forcing page overflow.
- Wire `Work` into `src/pages/index.astro` between ClientLogos and Testimonials.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Content Inventory (Work table), Requirements 1-3, 5-6, 11-12, 14, Asset Manifest, Data Contracts (`projects.ts`), Edge Cases, Testing Strategy (dist audit checks 8 and 12).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L1, L2, L3, L5, L6, L11, L12, L14.
- `index.html` at repo root for verbatim card markup/copy/CSS; `src/data/projects.ts` from item 01; `C:/Users/rahim/Desktop/Portfolio/Portfolio website -desktop.png` for the 640x640 crop.

## Out of scope
- Testimonials, Contact, About, Footer (items 04-06), SEO metadata/assets (item 07), dist audit script (item 08), Playwright suite (item 09), README (item 10).
- Sourcing original phone-only Agrimate art beyond the temporary stand-in; editing the reference PNG files; adding scroll-reveal or animation libraries.

## Acceptance criteria
- [ ] AC1: `Work.astro` renders `<section id='work'>` with `<h2>My recent showcase</h2>` and exactly 4 elements carrying `data-project-card` in `projects.ts` order; emitted CSS defines a 2-column desktop grid and a 1-column grid at <=768px.
- [ ] AC2: `public/images/agrimate-field.png` and `public/images/agrimate-phone.png` exist, are square 640x640 PNGs (PNG header check), and are byte-identical (matching SHA-256); cards 1 and 4 reference `/images/agrimate-field.png`, cards 2 and 3 reference `/images/agrimate-phone.png`.
- [ ] AC3: Each card `<img>` uses the exact data alt (`Farmer using the Agrimate AI app in a crop field` for cards 1/4; `Agrimate AI home screen on a phone` for cards 2/3), and the exact title `Agrimate AI - AI-powered mobile app to manage crops easier and specific.` appears 4 times in `dist/index.html`.
- [ ] AC4: In the launch build, exactly 2 cards carry `data-coming-soon` with text `Coming soon` (cards 2 and 3 only); cards 1 and 4 contain no note and no link row; `dist/index.html` contains no `See live`, `Read case study`, or `href='#'` string.
- [ ] AC5: `ProjectCard.astro` gates live and case-study links on `.trim().length > 0`, renders them independently as `See live` / `Read case study →` with `target='_blank'` and `rel='noopener noreferrer'`; a temporary build with sample `liveUrl`/`caseStudyUrl` in `projects.ts` shows the matching links and a build with them restored to `""` hides them again, with zero `.astro` edits.
- [ ] AC6: `npm run check` exits 0 with zero errors and `npm run build` exits 0; cards include hover/`:focus-visible` styles, and `dist/` contains no `figma.com` or other remote image URL.

## Covers
- **User Stories:** US1 Fast self-contained single-page portfolio, US4 Edit typed data files without .astro changes
- **Requirements:** FR1 Single-page scope, FR2 Static component architecture, FR3 Local assets and fonts, FR5 Data-driven links, FR6 Copy fidelity, FR11 Reference precedence, FR12 Project images, FR14 Empty-link collapse
- **Testing Strategy:** Type checking (data contract seam), Visual review (human/fresh-review seam)
- **Interview Ledger:** L1, L2, L3, L5, L6, L11, L12, L14

## Blocked by
- 01-astro-static-foundation.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build`
