---
type: Work Item
id: 0001-06
title: "Testimonials: reusable card component, default avatar placeholder, and hidden-scrollbar mobile strip"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: ui-testimonials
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
  - L6
  - L12
  - L18
  - L19
  - L20
target_files:
  - src/components/Testimonials.astro
  - src/components/TestimonialCard.astro
  - src/data/testimonials.ts
  - public/images/avatar-muhammad-nabi.svg
  - public/images/avatar-rahim-dad-azimi.svg
  - public/images/avatar-shekiba-naseri.png
  - tests/unit/testimonials.test.mjs
cwn_schema: 1
---

## What to build
Build the Testimonials section with a reusable card component per Spec Requirements FR9/FR14/FR16 and Content Inventory (Testimonials).

- New `src/components/TestimonialCard.astro` receiving the Spec fields `{ title, description, image, imageAlt, flag, name, position }` and rendering `<figure class="quote" data-testimonial>`: blockquote with `<h3>` title and `<p>` description; figcaption with avatar, name line (single flag emoji + name) and position.
- Avatar logic: if `image.trim().length > 0` render `<img class="quote__avatar" src={image} alt={imageAlt} width="56" height="56">` (56px circle, object-fit cover); otherwise render `<span class="quote__avatar quote__avatar--placeholder" data-avatar-placeholder aria-hidden="true"></span>` — 56px circle, background `#F4F7F2`, no text/initials and no `<img>`. Shekiba Naseri has `image: ""` and uses this default.
- `src/components/Testimonials.astro`: `<section id="testimonials" class="container">` with `<h2 class="title">People interested in my work</h2>`, then all entries via `TestimonialCard`.
- Desktop: 3 equal columns, gap 32px, margin-top 36px; cards min-height 425px, padding 30px, `border: 2px solid #F4F7F2`, radius 8px; title 24px/400, body margin-top 22px 20px/350, avatar margin-bottom 10px, name/role 16px.
- Mobile <=768px: single horizontal flex strip with `overflow-x: auto`, gap 16px, margin-top 26px, each card `flex: 0 0 342px` (at 390px viewport) with the next card peeking, `scroll-snap-type: x mandatory`, `.quote { scroll-snap-align: start }`, and the scrollbar hidden via `scrollbar-width: none` plus `.quotes::-webkit-scrollbar { display: none }`. Make the strip keyboard-scrollable (e.g. `tabindex="0"` with `role="region"` and an aria-label) so hiding the scrollbar does not remove keyboard access. No page-level horizontal overflow.
- Assets: create `public/images/avatar-muhammad-nabi.svg` from `Comment - M. Nabi Rahmani.svg` (56x56) and `public/images/avatar-rahim-dad-azimi.svg` from `Comment - Rahim Dad Azimi.svg` (56x56). Remove unused `public/images/avatar-shekiba-naseri.png` and old raster avatars if unreferenced.
- Rewrite `tests/unit/testimonials.test.mjs` for this contract.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR9, FR14, FR15, FR16; Content Inventory (Testimonials); Data Contracts (`testimonials.ts`); Asset Manifest; Design Tokens & Sizing; Testing Strategy (dist audit item 11, Playwright testimonial assertions).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L1, L6, L12, L18, L19, L20.
- Existing `src/components/Testimonials.astro`, `src/data/testimonials.ts`, `src/styles/*`; exported `Comment - M. Nabi Rahmani.svg` and `Comment - Rahim Dad Azimi.svg`; updated reference PNG showing the plain `#F4F7F2` circle avatar for Shekiba.

## Out of scope
- Other sections (items 02-05, 07-08), SEO (item 09), dist audit (item 10), Playwright suite (item 11), README (item 12).
- Adding a real photo for Shekiba, initials/icon in the placeholder, a visible scrollbar, JS carousel library, or vertical stacking on mobile.

## Acceptance criteria
- [x] AC1: `src/components/TestimonialCard.astro` exists and `Testimonials.astro` renders all 3 entries through it; `dist/index.html` contains `<section id="testimonials">`, `<h2>People interested in my work</h2>` and exactly 3 `[data-testimonial]` cards with the exact titles, descriptions, names, positions and flags from the Spec (one 🇹🇷, two 🇦🇫).
- [x] AC2: Exactly 2 avatar `<img>` elements exist (Muhammad Nabi, Rahim Dad Azimi) using local exported SVG avatars with exact alt text; exactly 1 `[data-avatar-placeholder]` exists in Shekiba's card with no `<img>` inside, empty text content, `aria-hidden="true"`, and CSS making it a 56x56 circle with background `#F4F7F2`; old Shekiba avatar PNG is removed and unreferenced.
- [x] AC3: Desktop CSS defines a 3-column grid with gap 32px and margin-top 36px, card min-height 425px, padding 30px, `2px solid #F4F7F2` border, 8px radius; typography matches the Spec sizes.
- [x] AC4: At <=768px the testimonial container is a horizontal strip with `overflow-x: auto`, `scroll-snap-type: x mandatory`, card `flex: 0 0 342px` with `scroll-snap-align: start`, gap 16px, `scrollbar-width: none` and `::-webkit-scrollbar` display none, plus a keyboard-focusable region wrapper; no page-level overflow rule is introduced.
- [x] AC5: `npm run check`, `npm run build` and `node --test tests/unit/testimonials.test.mjs` exit 0; no `figma.com` reference remains in `src/` or `dist/`.

## Covers
- **User Stories:** US1 Figma-faithful single-page portfolio, US3 Motion, pinned header, hover and testimonials strip, US4 Data-driven content editing and project stacking
- **Requirements:** FR9 Testimonials, FR4 Local assets and fonts, FR14 Hover, focus and motion, FR15 Copy fidelity, FR16 Responsive scaling
- **Testing Strategy:** Type checking (data contract seam), Unit/content tests
- **Interview Ledger:** L1, L6, L12, L18, L19, L20

## Blocked by
- 01-foundation-tokens-data.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `node --test tests/unit/testimonials.test.mjs`
