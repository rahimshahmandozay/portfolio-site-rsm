---
type: Work Item
id: 0001-05
title: "Work showcase: Agrimate AI case-study card and PJ Distributer coming-soon card"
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
  - L5
  - L6
  - L11
  - L12
  - L14
  - L16
  - L19
  - L20
target_files:
  - src/components/Work.astro
  - src/components/ProjectCard.astro
  - src/data/projects.ts
  - public/images/work-agrimate-ai.svg
  - public/images/work-pj-distributer.svg
  - public/images/agrimate-field.png
  - public/images/agrimate-phone.png
  - tests/unit/work-showcase.test.mjs
cwn_schema: 1
---

## What to build
Rewrite `src/components/Work.astro` and `src/components/ProjectCard.astro` over `src/data/projects.ts` (2 launch entries from item 01; ensure exact values).

- Work: `<section id="work" class="container">` with `<h2 class="title">My recent showcase</h2>` and a grid mapping `projects` in order; desktop 2 columns, gap 32px, margin-top 36px; <=768px 1 column, gap 28px, margin-top 26px. Appending project objects renders additional rows with no component edits.
- ProjectCard: root `<article data-project-card>` (plus a type class). Square image frame (`aspect-ratio: 1`, `overflow: hidden`) with `<img>` from `project.image` (width/height 640, alt `project.imageAlt`). `<h3>` title 32px/400 (24px <=1024, 20px <=768). Link row 24px (16px <=768), margin-top 19px desktop / 12px <=768, gap 24px:
  - "See live" is always rendered. When `project.liveUrl.trim()` is empty it is a plain `<span>` with no href; when non-empty it is an `<a href target="_blank" rel="noopener noreferrer">See live</a>`.
  - type `case-study`: "Read case study →" — plain `<span>` when `caseStudyUrl.trim()` is empty (launch), `<a target="_blank" rel="noopener noreferrer">` when filled later.
  - type `coming-soon`: static `<p>Coming soon</p>` in `#8C8C8C`, never a link or anchor.
  - Launch state therefore has zero project link anchors and zero `href="#"`.
- Hover: inside `@media (hover: hover)` the card image scales slightly (`transform: scale(1.03)`) inside its overflow-hidden frame with a short transition; no hover scale on other elements; disabled under `prefers-reduced-motion: reduce`; `:focus-visible` on any anchors (when URLs exist).
- Assets: create `public/images/work-agrimate-ai.svg` from `Casestudy - agrimateai.svg` (640x640) and `public/images/work-pj-distributer.svg` from `Casestudy - pjdistributer.svg` (640x640), preserving visual fidelity. Remove old screenshot crops `public/images/agrimate-field.png` and `public/images/agrimate-phone.png`.
- Rewrite `tests/unit/work-showcase.test.mjs` for the new contract.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR1, FR8, FR13, FR14, FR16; Content Inventory (Work); Data Contracts (`projects.ts`); Asset Manifest; Link Map; Edge Cases; Testing Strategy (dist audit items 8-10, Playwright project assertions).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L1, L5, L6, L11, L12, L14, L16, L19, L20.
- Latest reference PNGs in `C:\Users\rahim\Desktop\Assets for portfolio\Assets\Portfolio website -desktop.png` and `Portfolio website -mobile.png`; exported case-study SVGs; existing Work/ProjectCard files and items data.

## Out of scope
- Testimonials, Contact, About, Footer (items 06-08), SEO (item 09), dist audit (item 10), Playwright suite (item 11), README/evidence (item 12).
- Inventing project URLs, rendering project link anchors at launch, or using screenshot-derived crops.

## Acceptance criteria
- [x] AC1: `dist/index.html` has `<section id="work">` with `<h2>My recent showcase</h2>` and exactly 2 `[data-project-card]` elements in order; card 1 title is "Agrimate AI - AI-powered mobile app to manage crops easier and specific." with `/images/work-agrimate-ai.svg`; card 2 title is "PJ Distributer - Website redesign for higher conversion to make more sales." with `/images/work-pj-distributer.svg`; both local SVG assets exist with 640x640 viewBox/source fidelity; old `agrimate-field.png` and `agrimate-phone.png` are removed and unreferenced.
- [x] AC2: Card 1 renders "See live" and "Read case study →"; card 2 renders "See live" and exactly one static grey "Coming soon"; zero `<a>` elements are rendered inside either card's link row/note, so no project link anchors and no `href="#"` exist; card 1 has no "Coming soon".
- [x] AC3: CSS defines a 2-column grid (gap 32px, margin-top 36px) on desktop and 1 column (gap 28px, margin-top 26px) at <=768px; image frames use `aspect-ratio: 1` and `overflow: hidden`; card image hover uses `transform: scale(1.03)` inside `@media (hover: hover)` with a transition and is disabled under reduced motion.
- [x] AC4: `ProjectCard` gates each anchor on `url.trim().length > 0` and emits `target="_blank" rel="noopener noreferrer"`; a unit check with sample `liveUrl`/`caseStudyUrl` values (restored afterwards) confirms those labels become anchors and adding a third project adds a third `[data-project-card]` with no `.astro` edits.
- [x] AC5: `npm run check`, `npm run build` and `node --test tests/unit/work-showcase.test.mjs` exit 0; no `figma.com` reference remains in `src/` or `dist/`.

## Covers
- **User Stories:** US1 Figma-faithful single-page portfolio, US4 Data-driven content editing and project stacking
- **Requirements:** FR1 Single-page scope, FR8 Work showcase, FR13 Link policy, FR14 Hover, focus and motion, FR16 Responsive scaling
- **Testing Strategy:** Type checking (data contract seam), Unit/content tests
- **Interview Ledger:** L1, L5, L6, L11, L12, L14, L16, L19, L20

## Blocked by
- 01-foundation-tokens-data.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `node --test tests/unit/work-showcase.test.mjs`
