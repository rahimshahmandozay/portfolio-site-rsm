---
type: Work Item
id: 0001-06
title: "About and Footer: bio, data-driven social block collapse, back-to-top"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: ui-about-footer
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
  - L9
  - L11
  - L14
target_files:
  - src/components/About.astro
  - src/components/Footer.astro
  - src/layouts/BaseLayout.astro
  - src/pages/index.astro
  - public/images/about-rahim.png
  - public/images/arrow-up.svg
  - public/images/arrow-up-mobile.svg
cwn_schema: 1
---

## What to build
Build About and Footer, add the `#top` anchor, and wire both into `src/pages/index.astro`.

- `src/components/About.astro` (`<section id='about'>`): `<h2>More about me</h2>`; subheading `2+ years of experience in the industry`; local portrait `/images/about-rahim.png` with alt `Rahim Shah in a white T-shirt`; name line `A 22 years old designer`; and the verbatim bio `UI/UX designer since 2024. During my university time, I believed in myself and wanted to be a designer instead of developer. Before becoming designer, I was building mobile apps. Design is a problem-solving skill that’s why I like it..` (keep the double period). Localize the Figma-hosted about portrait into `public/images/about-rahim.png`, and localize the footer arrow icons as `public/images/arrow-up.svg` and `public/images/arrow-up-mobile.svg`.
- `src/components/Footer.astro`: render the `Follow me on` block (label plus `LinkedIn` and `X(Twitter)` links from `site.socials`) only for entries whose `url.trim()` is non-empty; links open with `target='_blank'` and `rel='noopener noreferrer'`; when no social URL is set, omit the entire block (label and list) so nothing dead or empty renders. Back-to-top anchor `<a href='#top' aria-label='Back to top'>` renders the local arrow icon via `<picture>` (`/images/arrow-up.svg` desktop, `/images/arrow-up-mobile.svg` mobile) and stays right-aligned when the social block is hidden.
- `src/layouts/BaseLayout.astro`: put `id='top'` on `<body>` so `#top` resolves.
- **Styling**: match the reference PNGs for About (portrait, heading, subheading, name, bio) and the Footer; add hover/`:focus-visible` feedback; stack About at <=768px and keep the footer within 390px without overflow.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Content Inventory (About, Footer), Requirements 1-3, 5-6, 9, 11, 14, Asset Manifest, Data Contracts (`site.socials`, `site.about`), Edge Cases, Testing Strategy (dist audit check 7 back-to-top and check 12 social hiding).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L1, L2, L3, L5, L6, L9, L11, L14.
- `index.html` at repo root for verbatim About/Footer copy, markup, arrow sources, and responsive CSS; `src/data/site.ts` from item 01.

## Out of scope
- SEO metadata/assets (item 07), dist audit script (item 08), Playwright suite (item 09), README (item 10), and any real social URLs (launch state keeps them empty).
- Adding invented social labels or placeholders when URLs are empty; scroll-reveal or animation libraries.

## Acceptance criteria
- [ ] AC1: `dist/index.html` contains `<section id='about'>`, `<h2>More about me</h2>`, `2+ years of experience in the industry`, `A 22 years old designer`, the exact bio ending in `it..` (double period), and an `<img>` with src `/images/about-rahim.png` and alt `Rahim Shah in a white T-shirt`.
- [ ] AC2: Footer social links are built from `site.socials` entries whose trimmed URL is non-empty with `target='_blank'` and `rel='noopener noreferrer'`; launch-state `dist/index.html` contains none of `Follow me on`, `LinkedIn`, or `X(Twitter)` and emits no orphan label or empty list container.
- [ ] AC3: The back-to-top anchor has `href='#top'` and accessible name `Back to top`; `dist/index.html` contains `id='top'`; local `/images/arrow-up.svg` and `/images/arrow-up-mobile.svg` exist and are selected via desktop/mobile `<picture>` sources.
- [ ] AC4: Emitted CSS right-aligns the back-to-top control when the social block is absent, stacks About at <=768px, and provides hover/`:focus-visible` styles for About/Footer links and the back-to-top control.
- [ ] AC5: `public/images/about-rahim.png`, `arrow-up.svg`, and `arrow-up-mobile.svg` exist locally; `dist/` contains no `figma.com` reference; `npm run check` exits 0 with zero errors and `npm run build` exits 0.

## Covers
- **User Stories:** US1 Fast self-contained single-page portfolio, US2 Mobile menu and no horizontal scroll, US4 Edit typed data files without .astro changes
- **Requirements:** FR1 Single-page scope, FR2 Static component architecture, FR3 Local assets and fonts, FR5 Data-driven links, FR6 Copy fidelity, FR9 Interactions and motion, FR11 Reference precedence, FR14 Empty-link collapse
- **Testing Strategy:** Type checking (data contract seam), Visual review (human/fresh-review seam)
- **Interview Ledger:** L1, L2, L3, L5, L6, L9, L11, L14

## Blocked by
- 01-astro-static-foundation.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build`
