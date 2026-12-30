---
type: Work Item
id: 0001-03
title: "Hero: tag marquee, supplied CTAs, hover buttons, and exported with-shadow portraits"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: ui-hero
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
  - L4
  - L5
  - L6
  - L9
  - L12
  - L16
  - L17
  - L19
  - L20
target_files:
  - src/components/Hero.astro
  - public/images/hero-rahim-with-shadow.svg
  - public/images/hero-rahim-mobile.svg
  - public/images/hero-rahim.png
  - tests/unit/hero.test.mjs
  - tests/unit/above-the-fold.test.mjs
cwn_schema: 1
---

## What to build
Rewrite `src/components/Hero.astro` per Spec Content Inventory (Hero), Requirements FR6/FR14/FR16 and Assets.

- Tag strip (desktop only): 528px-wide `overflow: hidden` viewport with 100px fade masks at both edges, containing two identical tracks of the 4 tags ("UI UX design", "Product design", "Design system", "UX research"). Pills: 40px high, background `#1F1F1F`, 16px/350 text, radius 99px, padding 0 20px, gap 10px. Track animates `translateX(-50%)` linearly and infinitely via CSS keyframes; duplicate track is `aria-hidden="true"`; hidden with `display: none` at <=768px; animation stopped under `prefers-reduced-motion: reduce`.
- Copy: single `<h1>` "I’m Rahim Shah, I think before design."; description "Think, sketch, and me + AI = extradentary result. Logical right?".
- Actions: secondary anchor "View resume" -> `https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing`; primary anchor "Let’s talk on your project" -> `https://calendly.com/rahimshah-mandozay/15-minute-call`; both `target="_blank" rel="noopener noreferrer"` and no `href="#"`. Hover uses the shared button classes: primary -> transparent middle, 2px `#D3FF00` border and `#D3FF00` label; secondary -> transparent middle, 2px `#1F1F1F` border and `#FFFFFF` label; base 2px transparent border, no layout shift, gated to `@media (hover: hover)`; focus-visible outlines; reduced motion disables transitions.
- Portraits: convert the exported `C:\Users\rahim\Desktop\Assets for portfolio\Assets\Rahim Shah's pic - with shadow background.svg` (752x621) into `public/images/hero-rahim-with-shadow.svg` (optimized local file allowed if fidelity holds) and `Mobile responsive landing - Rahim Shah pic with shadow.svg` (342x227) into `public/images/hero-rahim-mobile.svg`. Remove old `public/images/hero-rahim.png`. Alt: "Portrait of Rahim Shah in a black T-shirt, looking to the side". Desktop: portrait positioned right/bottom inside the 728px-tall hero below the header (no extra CSS shade needed; the asset includes the shadow background). Mobile <=768px: single centered column with the mobile portrait first at up to 342px wide, then h1, description, then full-width buttons in order primary "Let’s talk on your project" followed by "View resume" with 20px gap; tags hidden.
- Desktop sizing per Spec: hero 728px tall below header, content padding 166px top / 64px left, width <=822px, h1 72px/80px weight 350 letter-spacing -2px, description 20px/350 `#8C8C8C` max-width 528px margin-top 21px, actions margin-top 35px gap 24px; responsive tiers from tokens (<=1024, <=768); images and text must not cause page overflow 360-1920px.
- Replace stale `tests/unit/above-the-fold.test.mjs` with `tests/unit/hero.test.mjs` and delete `tests/unit/above-the-fold.test.mjs`.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR6, FR13, FR14, FR15, FR16; Content Inventory (Hero); Design Tokens & Sizing; Asset Manifest (hero assets); Link Map; Edge Cases; Testing Strategy (dist audit item 9, Playwright 1440/390 expectations).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L4, L5, L6, L9, L12, L16, L17, L19, L20.
- Existing `src/components/Hero.astro`, `src/data/site.ts`, `src/styles/*`; exported hero SVGs in `C:\Users\rahim\Desktop\Assets for portfolio\Assets`.

## Out of scope
- Header (item 02), client logo marquee (item 04), Work/Testimonials/Contact/About/Footer (items 05-08), SEO (item 09), dist audit (item 10), Playwright suite (item 11), README (item 12).
- Using the legacy no-shadow export, screenshot crops, extra copy, or a mobile menu.

## Acceptance criteria
- [x] AC1: `dist/index.html` contains exactly one `<h1>` with "I’m Rahim Shah, I think before design." and the verbatim description; the hero renders the four tags in order in a track duplicated with the second copy `aria-hidden="true"`; CSS keyframes animate `translateX(-50%)` linearly/infinitely, pills are 40px high with `#1F1F1F` background, 16px/350 text, radius 99px, padding 0 20px, gap 10px, the viewport is 528px with 100px edge fade masks, and a `<=768px` rule hides the tags.
- [x] AC2: "View resume" is an anchor with exactly the Google Drive href, `target="_blank"` and `rel="noopener noreferrer"`; "Let’s talk on your project" is an anchor with exactly the Calendly href, `target="_blank"` and `rel="noopener noreferrer"`; no `href="#"` exists.
- [x] AC3: `public/images/hero-rahim-with-shadow.svg` and `public/images/hero-rahim-mobile.svg` exist, derive from the exported SVGs, preserve the 752x621 and 342x227 viewBox/aspect (or optimized raster with same aspect), are referenced with the exact alt text, and old `hero-rahim.png` is removed and unreferenced; no `figma.com` string exists in `src/` or `dist/`.
- [x] AC4: Button CSS makes primary hover transparent with a 2px `#D3FF00` border and `#D3FF00` label, and secondary hover transparent with a 2px `#1F1F1F` border and `#FFFFFF` label, inside `(hover: hover)`; base state reserves a 2px transparent border; focus-visible circles exist; reduced motion disables transitions.
- [x] AC5: At <=768px the hero CSS produces one centered column with the mobile portrait visually before the h1, description, the full-width primary button, then the full-width secondary button (DOM order or flex order gives image -> h1 -> description -> primary -> resume), with tags hidden; desktop 728px absolute-portrait layout rules remain intact.
- [x] AC6: No hard-coded width prevents shrinking at 360-1920px; hero image rules keep `max-width: 100%` and preserve aspect ratio; reduced-motion disables the tag marquee.
- [x] AC7: `npm run check`, `npm run build` and `node --test tests/unit/hero.test.mjs` exit 0; stale `tests/unit/above-the-fold.test.mjs` is deleted.

## Covers
- **User Stories:** US1 Figma-faithful single-page portfolio, US2 Calendly, Drive, email and social links, US3 Motion, pinned header, hover and testimonials strip
- **Requirements:** FR6 Hero, FR13 Link policy, FR14 Hover, focus and motion, FR15 Copy fidelity, FR16 Responsive scaling
- **Testing Strategy:** Type checking (data contract seam), Unit/content tests
- **Interview Ledger:** L4, L5, L6, L9, L12, L16, L17, L19, L20

## Blocked by
- 01-foundation-tokens-data.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `node --test tests/unit/hero.test.mjs`
