---
type: Work Item
id: 0001-02
title: "Header: desktop/mobile navigation and pinned white state from My recent showcase"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: ui-header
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
  - L2
  - L9
  - L12
  - L15
target_files:
  - src/components/Header.astro
  - public/images/green-dot.svg
  - public/images/status-dot.svg
  - public/images/status-dot-mobile.svg
  - tests/unit/header.test.mjs
cwn_schema: 1
---

## What to build
Rewrite `src/components/Header.astro` for the Spec 'Header Behavior' and Content Inventory (Header / Nav) over `src/data/site.ts`.

- Markup: `<header class="header">` with `<nav aria-label="Main">`. Left status: local `/images/green-dot.svg` (10x10, `alt=""`, `aria-hidden="true"`) + "Available". Center: desktop-only list of links Work `#work`, Testimonials `#testimonials`, Contact `#contact`, About `#about`. Right CTA: "Let’s talk →" -> `#contact`, visible on desktop and mobile. No hamburger button, no toggle, no `aria-controls`/`aria-expanded`, no menu container or menu script.
- Mobile (<=768px): CSS hides only the nav link list; the header shows "Available" + dot on the left and "Let’s talk →" on the right, nothing else.
- Pinned state: a small vanilla inline script (no library) finds `#work` and the header, computes pinned = `work.getBoundingClientRect().top <= header.offsetHeight`, toggles `data-pinned="true"` on the header, and evaluates on initial load, rAF-throttled scroll and resize; the attribute is removed when scrolling back above `#work`. CSS in-flow state: background `#141414`, white text, in normal flow at the top of the hero, scrolls away. Pinned state: `position: fixed; top: 0; left: 0; right: 0; z-index: 50; background: #FFFFFF; color: #141414` with dark links/CTA and the same items for the current breakpoint; pinning/unpinning causes no layout shift.
- Anchor offset: `#work`, `#testimonials`, `#contact`, `#about` use `scroll-margin-top` equal to the current header height (72px desktop, 83px at <=768px).
- Styling: header height 72px desktop / 83px mobile; nav max-width 1440px, side padding 64px desktop / 24px mobile; status 20px desktop / 16px mobile; links and CTA 16px; hover and `:focus-visible` styles in both dark and pinned-light states; transitions disabled under reduced motion.
- Assets: create `public/images/green-dot.svg` from the exported `C:\Users\rahim\Desktop\Assets for portfolio\Assets\green dot.svg` (10x10, `#00FF26` circle). Remove now-unused `public/images/status-dot.svg` and `public/images/status-dot-mobile.svg`.
- Add `tests/unit/header.test.mjs` (Node built-ins only) asserting the header contract from built `dist/index.html`/source.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR3, FR5, FR14; Header Behavior table; Content Inventory (Header / Nav); Asset Manifest (green dot); Edge Cases; Testing Strategy (Playwright header scenarios).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L2, L9, L12, L15.
- Existing `src/components/Header.astro`, `src/data/site.ts`, `src/styles/*` from item 01; exported `Assets/green dot.svg`.

## Out of scope
- Hero, logo marquee, Work, Testimonials, Contact, About, Footer (items 03-08), SEO (item 09), dist audit (item 10), Playwright suite (item 11), README (item 12).
- Any mobile menu/hamburger, always-pinned header over the hero, or new navigation links.

## Acceptance criteria
- [x] AC1: `dist/index.html` header contains the `Available` status with local `/images/green-dot.svg` (empty alt, aria-hidden), the desktop nav links Work `#work`, Testimonials `#testimonials`, Contact `#contact`, About `#about` in order, and CTA `Let’s talk →` with `href="#contact"`; no hamburger/toggle/menu markup or script exists (no `aria-controls="menu"`, `aria-expanded`, toggle button or menu container).
- [x] AC2: Emitted CSS at <=768px hides the nav link list while keeping the status and CTA visible, sets the header min-height to 83px (72px desktop), and uses 64px/24px side padding; `public/images/green-dot.svg` exists with a 10x10 viewBox and matches the exported dot, and the old status-dot assets are removed and unreferenced.
- [x] AC3: `Header.astro` contains a vanilla pinned-state script that evaluates on initial load, rAF-throttled scroll and resize, sets `data-pinned="true"` when `#work` top is within the header height, and removes it above `#work`; CSS for `[data-pinned="true"]` uses `position: fixed; top: 0; left: 0; right: 0`, white `#FFFFFF` background and `#141414` text; the in-flow `.header` uses `#141414` background and white text and does not change document height when pinning.
- [x] AC4: `#work`, `#testimonials`, `#contact`, `#about` carry `scroll-margin-top` equal to the header height (72px desktop, 83px at <=768px).
- [x] AC5: Hover and `:focus-visible` styles exist for nav links and CTA in both dark and pinned-light states, with transitions disabled under `prefers-reduced-motion: reduce`.
- [x] AC6: `npm run check`, `npm run build` and `node --test tests/unit/header.test.mjs` exit 0.

## Covers
- **User Stories:** US1 Figma-faithful single-page portfolio, US3 Motion, pinned header, hover and testimonials strip
- **Requirements:** FR3 Static Astro architecture, FR5 Header and navigation, FR14 Hover, focus and motion
- **Testing Strategy:** Type checking (data contract seam), Unit/content tests
- **Interview Ledger:** L2, L9, L12, L15

## Blocked by
- 01-foundation-tokens-data.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `node --test tests/unit/header.test.mjs`
