---
type: Work Item
id: 0001-11
title: "Playwright smoke suite: 1440/1280/1024/390 behavior, hover colors, pinned header, and screenshots"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: verification
depends_on:
  - 0001-10
gates:
  - unit-tests
  - cwn-review
optional_gates:
  - cwn-perf
required_agents:
  - testing-expert
  - dependency-review
  - frontend-architect
covers_ledger:
  - L3
  - L4
  - L5
  - L6
  - L8
  - L9
  - L12
  - L14
  - L15
  - L16
  - L17
  - L18
  - L19
  - L20
target_files:
  - playwright.config.ts
  - tests/e2e/smoke.spec.ts
cwn_schema: 1
---

## What to build
Rewrite `playwright.config.ts` and `tests/e2e/smoke.spec.ts` as the behavioral/responsive seam from the Spec Testing Strategy.

- `playwright.config.ts`: Chromium only; `testDir: './tests/e2e'`; `webServer` runs a fresh `npm run build && npm run preview` on `http://127.0.0.1:4321` with `reuseExistingServer: true`; no external services, host config or new dependency beyond the existing `@playwright/test`.
- `tests/e2e/smoke.spec.ts`: shared suite at viewports 1440x900, 1280x800, 1024x768 and 390x844. For every viewport assert: zero console errors; zero failed/>=400 requests or request failures; every font/image response same-origin; `document.documentElement.scrollWidth <= window.innerWidth`; visible hero h1 with exact text; `#work`, `#testimonials`, `#contact`, `#about` scroll into view; exactly 2 project cards and 3 testimonial cards.
- Project assertions: card 1 title "Agrimate AI - AI-powered mobile app to manage crops easier and specific." with `/images/work-agrimate-ai.svg` loaded; card 2 title "PJ Distributer - Website redesign for higher conversion to make more sales." with `/images/work-pj-distributer.svg` loaded; exactly one "Coming soon" inside card 2; card 1 has no "Coming soon"; both cards show "See live" and card 1 shows "Read case study →", and all three labels are non-anchor elements with no href (zero project link anchors).
- Link assertions: "View resume" anchor has the Google Drive href, `target="_blank"` and rel containing both `noopener` and `noreferrer`; both "Let’s talk on your project" anchors have the Calendly href with the same target/rel; email link is `mailto:rahimshah.mandozay@gmail.com`; LinkedIn anchor has `https://www.linkedin.com/in/rahimshahmandozay`; X(Twitter) anchor has `https://x.com/rsmandozay`, both with `target="_blank"` and rel containing `noopener`/`noreferrer`; no `a[href="#"]`; no `<form>`.
- Testimonial assertions: Shekiba Naseri card shows a visible `[data-avatar-placeholder]` 56x56 with computed `background-color: rgb(244, 247, 242)`, no text and no `<img>`; Muhammad Nabi and Rahim Dad Azimi cards each show an avatar `<img>` with non-empty alt.
- Copy assertions at every viewport: About subheading is exactly "2+ years of experience in the industry" (no trailing period) and bio ends with "it..".
- Header assertions: at scroll 0 header is not fixed and has dark background; scrolling so `#work` reaches the top zone makes the header fixed at top with white background and dark text; scrolling back near the top removes fixed positioning. Assert no document height change across pin/unpin.
- Reduced-motion context (`reducedMotion: 'reduce'`): marquee elements have no running animation and transitions are disabled.
- Viewport-specific:
  - 1440: nav links Work/Testimonials/Contact/About visible with correct hrefs; no hamburger; hero portrait visible; tag track running animation and four tag pills present; "Worked with →" label visible and not animated while logo track has running animation; project grid 2 columns (card 1 and card 2 same row); testimonials 3 columns; Contact box rounded with horizontal inset; About portrait box 148x148; clicking Work lands `#work` visibly below the pinned header; hover changes card image and About portrait transform scale; hovering a primary button yields transparent background, 2px solid `rgb(211, 255, 0)` border and `rgb(211, 255, 0)` label; hovering "View resume" yields transparent background, 2px solid `rgb(31, 31, 31)` border and white label; both hovers leave the button bounding box unchanged.
  - 1280 and 1024: desktop layout retained and scaled; no overflow; same pin/unpin rule.
  - 390: header contains "Available" + green dot and "Let’s talk →" only, no nav links/hamburger; hero visual order portrait -> h1 -> description -> primary button -> View resume with full-width buttons; tag strip hidden; "Worked with →" label hidden while logo track animates/clips; Work cards one column with card 1 above card 2; testimonial strip has `scrollWidth > clientWidth`, hidden scrollbar styling (`scrollbar-width: none` or computed equivalent), and scrolling it moves to the next card without page overflow; Contact box spans full viewport width with zero side inset and description hidden; About portrait box 74x74; back-to-top 48x48; Shekiba placeholder 56x56.
- Save full-page screenshots to `test-results/screenshots/desktop-1440.png`, `laptop-1280.png`, `tablet-1024.png`, `mobile-390.png`. No `.skip`, `.only` or `fixme`. If the suite exposes a real defect in items 02-09, fix it minimally in the owning component without weakening assertions.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Testing Strategy (Playwright config and scenarios); Acceptance Criteria AC5-AC9; Edge Cases; Design Tokens & Sizing; Link Map; Header Behavior.
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L3, L4, L5, L6, L8, L9, L12, L14, L15, L16, L17, L18, L19, L20.
- Built site from items 01-10; existing `@playwright/test`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `package.json`; latest reference PNGs for screenshot comparison.

## Out of scope
- README/evidence (item 12), visual redesign beyond fixing failures that contradict the Spec, adding dependencies, skips or host-specific CI/deploy configuration.
- Tests that call external hosts or mutate source data.

## Acceptance criteria
- [x] AC1: `playwright.config.ts` and `tests/e2e/smoke.spec.ts` exist; config is Chromium only with `webServer` running `npm run build && npm run preview` at `http://127.0.0.1:4321` and `reuseExistingServer: true`; `npm run test:e2e` exits 0; no `.skip`, `.only` or `fixme`; no new dependency beyond `@playwright/test`; tests make no external host requests.
- [x] AC2: All four viewports 1440x900, 1280x800, 1024x768 and 390x844 run the shared checks and pass: console/network health, same-origin fonts/images, no page overflow, visible hero h1, anchor targets, 2 project cards with exact titles/images and one "Coming soon" on card 2, zero project link anchors (labels plain non-anchor), Drive/Calendly/LinkedIn/X anchors with exact href/target/rel, mailto email link, no `href="#"`, no forms, Shekiba placeholder (56x56 `rgb(244, 247, 242)`, no img/text) plus two img avatars with alt, and desktop punctuation in About.
- [x] AC3: Header pin/unpin assertions pass at every viewport (in-flow dark at scroll 0, fixed white/dark after `#work` reaches the top zone, unpinned back near top, no document-height change).
- [x] AC4: 1440-specific assertions pass: nav links + hrefs, no hamburger, animated tag track, fixed Worked-with label + animated logo track, 2-column Work, 3-column Testimonials, inset rounded Contact box, 148x148 About box, Work anchor jump below pinned header, hover scale on card image and About portrait, hover computed colors for primary (`rgb(211, 255, 0)` border/label, transparent background) and View resume (`rgb(31, 31, 31)` border, white label, transparent background), unchanged button bounding boxes.
- [x] AC5: 1280/1024 assertions pass (desktop layout scaled, no overflow, same pin/unpin); 390 assertions pass (header items only, no nav links/hamburger, mobile hero order and full-width buttons, hidden tags, hidden Worked-with label with clipped animated logo track, 1-column Work in order, horizontally scrollable testimonial strip with hidden scrollbar and snap, full-bleed Contact box with hidden description, 74x74 About box, 48x48 back-to-top, 56x56 placeholder).
- [x] AC6: Reduced-motion context assertions pass (marquee animations not running, transitions disabled), and fresh screenshots exist at `test-results/screenshots/desktop-1440.png`, `laptop-1280.png`, `tablet-1024.png`, `mobile-390.png`.

## Covers
- **User Stories:** US1 Figma-faithful single-page portfolio, US3 Motion, pinned header, hover and testimonials strip, US6 Local verification and screenshots
- **Requirements:** FR6 Hero, FR7 Client logo strip, FR8 Work showcase, FR9 Testimonials, FR10 Contact box, FR11 About, FR12 Footer, FR13 Link policy, FR14 Hover, focus and motion, FR15 Copy fidelity, FR16 Responsive scaling, FR18 Verification scripts
- **Testing Strategy:** Playwright smoke (behavioral/responsive seam), Manual visual review
- **Interview Ledger:** L3, L4, L5, L6, L8, L9, L12, L14, L15, L16, L17, L18, L19, L20

## Blocked by
- 10-dist-audit-script.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run test:e2e`
- **Approval Gates:** Runtime Dependencies
