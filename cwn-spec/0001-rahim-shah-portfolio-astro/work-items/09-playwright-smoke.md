---
type: Work Item
id: 0001-09
title: Playwright smoke suite and reference screenshots at 1440/1024/390
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: verification
depends_on:
  - 0001-08
gates:
  - unit-tests
  - cwn-review
optional_gates:
  - cwn-perf
required_agents:
  - testing-expert
covers_ledger:
  - L3
  - L4
  - L5
  - L6
  - L8
  - L9
  - L11
  - L14
target_files:
  - playwright.config.ts
  - tests/e2e/smoke.spec.ts
cwn_schema: 1
---

## What to build
Add the Playwright behavioral seam.

- **`playwright.config.ts`**: Chromium project only; `testDir: './tests/e2e'`; `webServer` running a fresh `npm run build && npm run preview` serving `http://127.0.0.1:4321` with `reuseExistingServer: true`; deterministic local-friendly settings; no external services or host config. Run `npx playwright install chromium` locally first if the browser is missing (do not add browser binaries or new dependencies to `package.json`).
- **`tests/e2e/smoke.spec.ts`**: shared smoke scenario at viewports 1440x900, 1024x768, and 390x844. For each viewport: page loads with zero console errors and zero failed/>=400 requests or request failures; every font and image response is same-origin (`http://127.0.0.1:4321`); `document.documentElement.scrollWidth <= window.innerWidth` (no horizontal page overflow); hero `h1` visible with `I’m Rahim Shah, I think before design.`; anchors `#work`, `#testimonials`, `#contact`, `#about` exist and each scrolls into view when activated; 4 project cards (`[data-project-card]`) and 3 testimonial cards (`[data-testimonial]`); `Coming soon` appears on exactly 2 cards; card 1 (and card 4) has no live/case-study links; none of `View resume`, `See live`, `Read case study →`, `Follow me on`, `LinkedIn`, `X(Twitter)` is visible or attached; exactly two `mailto:` links exist with `href='mailto:rahimshah.mandozay@gmail.com'`; save a full-page screenshot to `test-results/screenshots/desktop-1440.png`, `tablet-1024.png`, and `mobile-390.png`.
- **Viewport-specific assertions**: 1440 — nav links Work/Testimonials/Contact/About visible with correct `href`s, hamburger toggle hidden, clicking `Work` puts `#work` in the viewport. 1024 and 390 — hamburger toggle visible with `aria-expanded='false'` and `aria-controls='menu'`, menu links not visible initially; clicking the toggle sets `aria-expanded='true'` and shows the links; clicking a menu link closes the menu (`aria-expanded='false'`) and reaches its section target; reopening and pressing `Escape` closes the menu and returns keyboard focus to the toggle. 390 — accent CTA `Let’s talk on your project` visible, `View resume` absent, Work cards stack in one column, testimonials form a horizontally scrollable snap strip showing one card per snap width without page-level overflow.
- No `.skip`, `.only`, or empty tests. If the suite exposes a real defect in items 02-07, fix it minimally in the owning component without altering approved copy or weakening assertions.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Testing Strategy (Playwright config and scenarios), Acceptance Criteria AC5/AC8/AC10, Edge Cases (reduced motion, 390px overflow, JS disabled), Technical Decisions (Architecture & File Layout, Styling/Layout/Motion).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L3, L4, L5, L6, L8, L9, L11, L14.
- Built site from items 01-08; `@playwright/test` devDependency and `test:e2e` script from item 01; `scripts/verify-dist.mjs` from item 08; `package.json`.

## Out of scope
- README documentation (item 10), visual redesign beyond fixing failures that contradict the Spec, adding new dependencies, or host-specific CI/deploy configuration.
- Tests that call external hosts, skip assertions, or mutate source data.

## Acceptance criteria
- [ ] AC1: `playwright.config.ts` and `tests/e2e/smoke.spec.ts` exist; the config uses Chromium only with a `webServer` running `npm run build && npm run preview` at `http://127.0.0.1:4321` and `reuseExistingServer: true`; `npm run test:e2e` exits 0.
- [ ] AC2: The suite runs the shared checks at all three viewports 1440x900, 1024x768, and 390x844: zero console errors; zero failed/>=400 requests or request failures; fonts/images same-origin; no page-level horizontal overflow; visible hero `h1`; `#work`, `#testimonials`, `#contact`, `#about` scroll into view from their anchors; 4 project cards, 3 testimonial cards, exactly 2 `Coming soon` cards; no launch-hidden strings attached or visible; two `mailto:` links with the exact address.
- [ ] AC3: Viewport-specific assertions pass: at 1440 nav links visible, toggle hidden, Work click scrolls to `#work`; at 1024 and 390 the toggle `aria-controls='menu'`/`aria-expanded` flow, menu open, link-click close plus section reach, Escape close plus focus returned to the toggle; at 390 accent CTA visible, `View resume` absent, Work cards in one column, testimonials as a horizontal snap strip with one card per snap width and no page overflow.
- [ ] AC4: After `npm run test:e2e`, fresh full-page screenshots exist at `test-results/screenshots/desktop-1440.png`, `test-results/screenshots/tablet-1024.png`, and `test-results/screenshots/mobile-390.png`.
- [ ] AC5: The spec file contains no `.skip`, `.only`, or `fixme` modifiers; tests request no external hosts; `package.json` adds no new dependency beyond the already-declared `@playwright/test`.

## Covers
- **User Stories:** US1 Fast self-contained single-page portfolio, US2 Mobile menu open, section jump, Escape focus return, no horizontal scroll, US6 Run local scripts that prove the build is clean and inspect saved screenshots
- **Requirements:** FR3 Local assets and fonts, FR4 Contact is mailto-only, FR5 Data-driven links, FR6 Copy fidelity, FR8 Verification scripts, FR9 Interactions and motion, FR11 Reference precedence, FR14 Empty-link collapse
- **Testing Strategy:** Playwright smoke (behavioral seam), Visual review (saved screenshots)
- **Interview Ledger:** L3, L4, L5, L6, L8, L9, L11, L14

## Blocked by
- 08-dist-audit-script.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run test:e2e`
