---
type: Work Item
id: 0001-04
title: "Client logo strip: fixed Worked with label and seamless moving logo track"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: ui-logos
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
  - L9
  - L12
  - L17
target_files:
  - src/components/ClientLogos.astro
  - public/images/logo-talent-forge.svg
  - public/images/logo-al-habib-habibi.svg
  - public/images/logo-talent-forge.png
  - public/images/logo-al-habib-habibi.png
  - tests/unit/client-logos.test.mjs
cwn_schema: 1
---

## What to build
Rewrite `src/components/ClientLogos.astro` over `src/data/clients.ts` (Talent Forge, Al Habib Habibi) per Spec Requirements FR7/FR14 and Content Inventory (Client logo strip).

- Structure: non-section landmark (e.g. `<section class="logos" aria-label="Worked with">`) with a fixed `<p>Worked with →</p>` label on the left (outside the animated element; 20px, `#8C8C8C`, weight 400). A clipped viewport (`overflow: hidden`) holds two identical logo tracks side by side; each track renders the 2 clients as logo items with `<img src={client.logo} alt={client.alt} width height>` and visible name text (Talent Forge, Al Habib Habibi). The duplicate track is `aria-hidden="true"` and contains no focusable elements. Tracks animate `translateX(-50%)` linearly and infinitely via CSS keyframes.
- Sizing: strip height 100px desktop with logos 40px high and gap 120px; label fixed at the content's left padding; at <=768px the label is `display: none`, the logo track runs full-bleed with gap 40px and logo height 40px; strip is clipped inside its container only (no page-level horizontal overflow).
- Reduced motion: `prefers-reduced-motion: reduce` stops the animation.
- Assets: create `public/images/logo-talent-forge.svg` from `Company logo - talentforgehub.svg` (116x40) and `public/images/logo-al-habib-habibi.svg` from `Company logo - alhabibhabibi.svg` (161x40). Remove old `public/images/logo-talent-forge.png` and `logo-al-habib-habibi.png` if unreferenced.
- Add `tests/unit/client-logos.test.mjs` (Node built-ins only).

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR7, FR14; Content Inventory (Client logo strip); Design Tokens & Sizing; Asset Manifest (client logos); Testing Strategy (dist audit item 8, Playwright logo assertions).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L9, L12, L17.
- Existing `src/components/ClientLogos.astro`, `src/data/clients.ts`, `src/styles/*`; exported logo SVGs in `C:\Users\rahim\Desktop\Assets for portfolio\Assets`.

## Out of scope
- Hero (item 03), other sections (items 05-08), SEO (item 09), dist audit (item 10), Playwright suite (item 11), README (item 12).
- Any JS marquee/carousel library or pausing on hover.

## Acceptance criteria
- [x] AC1: `dist/index.html` contains the "Worked with →" label and, for each of the two clients (Talent Forge, Al Habib Habibi), logo `<img>` elements with local `/images/logo-talent-forge.svg` or `/images/logo-al-habib-habibi.svg`, exact alt text and 40px rendered height; two identical tracks exist with the duplicate marked `aria-hidden="true"` and no focusable elements; `public/images/logo-talent-forge.svg` has viewBox 116x40 and `public/images/logo-al-habib-habibi.svg` has viewBox 161x40; old logo PNGs are removed and unreferenced.
- [x] AC2: CSS defines the infinite linear `translateX(-50%)` keyframe animation on the logo track, keeps the label outside the animated element, gives the viewport `overflow: hidden`, and uses height 100px / gap 120px / logo height 40px on desktop.
- [x] AC3: At <=768px the label is hidden, the logo track is full-bleed with gap 40px, and the strip is clipped inside its container without causing page-level horizontal overflow.
- [x] AC4: A `prefers-reduced-motion: reduce` rule stops the marquee animation; the component contains no JavaScript and no third-party carousel/marquee dependency.
- [x] AC5: `npm run check`, `npm run build` and `node --test tests/unit/client-logos.test.mjs` exit 0.

## Covers
- **User Stories:** US1 Figma-faithful single-page portfolio, US3 Motion, pinned header, hover and testimonials strip
- **Requirements:** FR7 Client logo strip, FR4 Local assets and fonts, FR14 Hover, focus and motion
- **Testing Strategy:** Type checking (data contract seam), Unit/content tests
- **Interview Ledger:** L9, L12, L17

## Blocked by
- 01-foundation-tokens-data.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `node --test tests/unit/client-logos.test.mjs`
