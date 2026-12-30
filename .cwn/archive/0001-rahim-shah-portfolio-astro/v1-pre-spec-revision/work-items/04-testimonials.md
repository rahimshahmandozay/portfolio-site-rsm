---
type: Work Item
id: 0001-04
title: "Testimonials: 3 data-driven quote cards with localized avatars and fixed flag line"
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
  - L2
  - L3
  - L6
  - L11
target_files:
  - src/components/Testimonials.astro
  - src/pages/index.astro
  - public/images/avatar-muhammad-nabi.png
  - public/images/avatar-shekiba-naseri.png
  - public/images/avatar-rahim-dad-azimi.png
cwn_schema: 1
---

## What to build
Build the Testimonials section over `src/data/testimonials.ts` and wire it into `src/pages/index.astro`.

- `src/components/Testimonials.astro` (`<section id='testimonials'>`): `<h2>People interested in my work</h2>` and 3 quote cards, each carrying `data-testimonial`, in data order Muhammad Nabi, Shekiba Naseri, Rahim Dad Azimi.
- Each card renders: local avatar `<img>` (`/images/avatar-muhammad-nabi.png`, `/images/avatar-shekiba-naseri.png`, `/images/avatar-rahim-dad-azimi.png`) with exact alts `Portrait of Muhammad Nabi`, `Portrait of Shekiba Naseri`, `Portrait of Rahim Dad Azimi`; quote title (`quoteTitle`); quote body (`quote`); one name line with a single flag plus name (`flag` + space + `name`): `🇹🇷 Muhammad Nabi`, `🇦🇫 Shekiba Naseri`, `🇦🇫 Rahim Dad Azimi`; and role (`role`). Keep the verbatim copy from the Spec Content Inventory (including `Content creater at Hoshaan` and the curly-quoted quote titles).
- Localize the three Figma-hosted avatar images from `index.html` into `public/images/` at implementation time; no `figma.com` reference may remain in source or built output.
- **Styling**: 3-column grid above 1024px, 2 columns at <=1024px, and a horizontal scroll-snap strip at <=768px (`overflow-x: auto`, `scroll-snap-type: x mandatory`, each card `scroll-snap-align: start` and sized to roughly one card per snap width) confined to the strip so the page itself never overflows; hover/`:focus-visible` feedback on cards/links; no scroll-reveal or animation library.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Content Inventory (Testimonials table), Requirements 1-3, 6, 11, Asset Manifest, Data Contracts (`testimonials.ts`), Edge Cases, Testing Strategy (dist audit checks 8 and 10; Playwright mobile strip check).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L1, L2, L3, L6, L11.
- `index.html` at repo root for the quotes markup, `.quotes`/`.quote` CSS at 1024px and 768px, and the Figma avatar URLs to localize (download only, never keep the URLs); `src/data/testimonials.ts` from item 01.

## Out of scope
- Contact, About, Footer (items 05-06), SEO metadata/assets (item 07), dist audit script (item 08), Playwright suite (item 09), README (item 10).
- Rewriting quotes, roles, or headings beyond the single duplicated flag fix; adding scroll-reveal, carousels, or animation libraries.

## Acceptance criteria
- [x] AC1: `Testimonials.astro`/`dist/index.html` contains `<section id='testimonials'>`, `<h2>People interested in my work</h2>`, and exactly 3 elements carrying `data-testimonial` in order Muhammad Nabi, Shekiba Naseri, Rahim Dad Azimi.
- [x] AC2: The built cards preserve verbatim quote titles “Impressed by his work!”, “Easy to work with!”, “My honest thought”, the three exact quote bodies from the Spec, the three roles (including `Content creater at Hoshaan`), and the exact heading.
- [x] AC3: Each name is rendered once on a single name line with one flag; `dist/index.html` contains `🇹🇷` exactly once and `🇦🇫` exactly twice, and whitespace-normalized matching finds `🇹🇷 Muhammad Nabi`, `🇦🇫 Shekiba Naseri`, and `🇦🇫 Rahim Dad Azimi` each once.
- [x] AC4: `public/images/avatar-muhammad-nabi.png`, `avatar-shekiba-naseri.png`, and `avatar-rahim-dad-azimi.png` exist locally as localized avatars with the exact alts `Portrait of Muhammad Nabi`, `Portrait of Shekiba Naseri`, `Portrait of Rahim Dad Azimi`; no `figma.com` reference remains in `src/` or `dist/`.
- [x] AC5: Emitted CSS implements 3 columns above 1024px, 2 columns at <=1024px, and at <=768px a horizontally scrollable snap strip (`scroll-snap-type: x mandatory`, `scroll-snap-align: start`, `overflow-x: auto` on the strip only); cards have hover/`:focus-visible` styles.
- [x] AC6: `npm run check` exits 0 with zero errors and `npm run build` exits 0.

## Covers
- **User Stories:** US1 Fast self-contained single-page portfolio, US4 Edit typed data files without .astro changes
- **Requirements:** FR1 Single-page scope, FR2 Static component architecture, FR3 Local assets and fonts, FR6 Copy fidelity, FR11 Reference precedence
- **Testing Strategy:** Type checking (data contract seam), Visual review (human/fresh-review seam)
- **Interview Ledger:** L1, L2, L3, L6, L11

## Blocked by
- 01-astro-static-foundation.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build`
