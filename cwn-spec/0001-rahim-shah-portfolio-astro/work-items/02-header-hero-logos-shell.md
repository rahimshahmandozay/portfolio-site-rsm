---
type: Work Item
id: 0001-02
title: "Above-the-fold shell: Header, Hero, Client logos, accessible mobile menu"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: ui-above-the-fold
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
  - L9
  - L11
  - L14
target_files:
  - src/components/Header.astro
  - src/components/Hero.astro
  - src/components/ClientLogos.astro
  - src/pages/index.astro
  - public/images/hero-rahim.png
  - public/images/status-dot.svg
  - public/images/status-dot-mobile.svg
  - public/images/logo-talent-forge.png
  - public/images/logo-al-habib-habibi.png
cwn_schema: 1
---

## What to build
Build the above-the-fold UI as pure Astro components over `src/data/site.ts` and `src/data/clients.ts`, wired into `src/pages/index.astro`.

- **Header.astro**: `Available` status with green dot using local `/images/status-dot.svg` (desktop) and `/images/status-dot-mobile.svg` (mobile, <=768px) via `<picture>`, decorative with empty `alt` and `aria-hidden='true'`; desktop nav links in order Work `#work`, Testimonials `#testimonials`, Contact `#contact`, About `#about`; CTA `Let’s talk →` to `#contact`; hamburger `<button>` with `aria-controls='menu'`, `aria-expanded='false'`, an accessible name, hidden above 1024px and shown at <=1024px; menu container `id='menu'` holding the same four links plus CTA. Vanilla inline script: toggle click flips `aria-expanded` and the `.nav__menu--open` class; menu link click closes the menu; `Escape` closes it and returns focus to the toggle. Menu styling follows the reference PNGs and animates open/close without any library.
- **Hero.astro**: fading-edge tag strip (UI UX design, Product design, Design system, UX research); the page's only `<h1>` with `I’m Rahim Shah, I think before design.`; body text `Think, sketch, and me + AI = extradentary result. Logical right?`; `View resume` CTA rendered only when `site.hero.resumeUrl.trim()` is non-empty (with `target='_blank'` and `rel='noopener noreferrer'`), so it is absent at launch; accent CTA `Let’s talk on your project` to `#contact`; local portrait `/images/hero-rahim.png` with alt `Portrait of Rahim Shah in a black T-shirt, looking to the side`; at <=768px the photo stacks above the text and only the accent CTA shows while the resume URL is empty.
- **ClientLogos.astro**: label `Worked with →` and exactly 5 logo items from `clients.ts` in order, each `<img>` from `/images/logo-talent-forge.png` or `/images/logo-al-habib-habibi.png` with alt `Talent Forge logo` or `Al Habib Habibi logo`; overflow is clipped inside the strip container only.
- **Assets** (into `public/images/`): localize the Figma-hosted hero portrait and both logos from `index.html` as `hero-rahim.png`, `logo-talent-forge.png`, `logo-al-habib-habibi.png` (heavy photo may be optimized, keeping the `.png` path), and create the two status dot SVGs; no `figma.com` URL may remain in source or built output.
- **Styling**: match the reference PNGs at desktop and 390px mobile with the 1024px/768px tiers from `index.html`; hover and `:focus-visible` feedback on links, buttons, and the toggle; transitions respect `prefers-reduced-motion`.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Content Inventory (Header/Nav, Hero, Client logos), Requirements 1-3, 5-6, 9, 11, 14, Asset Manifest, Edge Cases, Testing Strategy (Playwright viewport expectations).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L1, L2, L3, L5, L9, L11, L14.
- `index.html` at repo root: header/hero/logos markup, CSS, and mobile menu script to port; never edit it.
- Reference PNGs: `C:/Users/rahim/Desktop/Portfolio/Portfolio website -desktop.png` and `C:/Users/rahim/Desktop/Portfolio/Mobile responsive.png`. Existing foundation from item 01 (`BaseLayout.astro`, Button, tokens/global CSS, data modules).

## Out of scope
- Work, Testimonials, Contact, About, Footer sections (items 03-06), SEO social tags/favicon/og-image (item 07), dist audit script (item 08), Playwright suite (item 09), README (item 10).
- Any contact form, remote font/asset, UI framework, or animation library.

## Acceptance criteria
- [ ] AC1: After `npm run build`, `dist/index.html` contains the `Available` status with local green-dot sources, the four desktop nav links in order with `href='#work'`, `#testimonials`, `#contact`, `#about`, and CTA `Let’s talk →` with `href='#contact'`.
- [ ] AC2: The hamburger toggle has `aria-controls='menu'`, `aria-expanded='false'`, and an accessible name; the `#menu` container holds the same four links; CSS hides the toggle above 1024px and shows it at <=1024px; the inline script wires toggle click (flip `aria-expanded` plus open class), menu-link click close, and `Escape` close with `focus()` returned to the toggle (source and `dist/` inspection, plus browser check at 1024px/390px).
- [ ] AC3: Hero renders exactly one `<h1>` with the text `I’m Rahim Shah, I think before design.`, the verbatim body text `Think, sketch, and me + AI = extradentary result. Logical right?`, the four tags in order, the accent CTA `Let’s talk on your project` with `href='#contact'`, and zero occurrences of `View resume` while `hero.resumeUrl` is empty.
- [ ] AC4: Hero portrait `/images/hero-rahim.png` exists locally with alt `Portrait of Rahim Shah in a black T-shirt, looking to the side`; the resume CTA is gated on `site.hero.resumeUrl.trim()` and emits `target='_blank'` with `rel='noopener noreferrer'` when populated (source inspection plus launch build).
- [ ] AC5: The client logo strip renders `Worked with →` and exactly 5 logo items in order Talent Forge, Al Habib Habibi, Talent Forge, Al Habib Habibi, Talent Forge with local `/images/logo-talent-forge.png` / `/images/logo-al-habib-habibi.png` and exact alts; `public/images/status-dot.svg` and `status-dot-mobile.svg` exist.
- [ ] AC6: `npm run check` exits 0 with zero errors and `npm run build` exits 0; `dist/` contains no `figma.com`, `fonts.googleapis.com`, or `fonts.gstatic.com` string; Header, Hero, and ClientLogos include hover and `:focus-visible` rules, the <=768px hero stack, and a clipped overflow logo strip.

## Covers
- **User Stories:** US1 Fast self-contained single-page portfolio, US2 Mobile menu open, section jump, Escape focus return, no horizontal scroll, US4 Edit typed data files without .astro changes
- **Requirements:** FR1 Single-page scope, FR2 Static component architecture, FR3 Local assets and fonts, FR5 Data-driven links, FR6 Copy fidelity, FR9 Interactions and motion, FR11 Reference precedence, FR14 Empty-link collapse
- **Testing Strategy:** Type checking (data contract seam), Visual review (human/fresh-review seam)
- **Interview Ledger:** L1, L2, L3, L5, L9, L11, L14

## Blocked by
- 01-astro-static-foundation.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build`
