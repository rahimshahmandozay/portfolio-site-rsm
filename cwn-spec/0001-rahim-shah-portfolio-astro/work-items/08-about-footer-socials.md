---
type: Work Item
id: 0001-08
title: "About and Footer: exported portrait with hover scale, LinkedIn and X links, and back-to-top"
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
  - L5
  - L6
  - L9
  - L12
  - L16
  - L19
  - L20
target_files:
  - src/components/About.astro
  - src/components/Footer.astro
  - public/images/about-rahim.svg
  - public/images/about-rahim.png
  - public/images/arrow-up.svg
  - tests/unit/about-footer.test.mjs
cwn_schema: 1
---

## What to build
Rewrite `src/components/About.astro` and `src/components/Footer.astro` per Spec Requirements FR11/FR12/FR14/FR15/FR16 and Content Inventory (About, Footer).

- About: `<section id="about" class="container">` with `<h2 class="title">More about me</h2>`; subheading "2+ years of experience in the industry" (no trailing period at every viewport); profile row with exported portrait box `/images/about-rahim.svg` (`Footer pic - Rahim Shah.svg`, 148x148 soft `#F4F7F2` rounded-16 box, alt "Rahim Shah in a white T-shirt") inside an `overflow: hidden` rounded frame; `<h3>A 22 years old designer</h3>`; bio verbatim ending "it.." (double period) at every viewport — no mobile punctuation variants.
- About sizing: desktop content max-width 640px; experience margin-top 4px, 32px/350 `#8C8C8C`; profile margin-top 40px gap 16px; name 24px/500; bio margin-top 6px 20px/350 `#8C8C8C`. Mobile <=768px: experience margin-top 9px, 20px/350; profile margin-top 27px; media box 74x74; name 20px/350; bio margin-top 8px, 16px/350. Hover: inside `@media (hover: hover)` the portrait scales slightly (e.g. `scale(1.03)`) within its overflow-hidden frame; disabled under `prefers-reduced-motion: reduce`. Remove old `public/images/about-rahim.png` if unreferenced.
- Footer: `<footer class="footer">` with `<div class="footer__inner container">`; left block `<p>Follow me on</p>` (24px desktop/20px <=1024/16px mobile, weight 350, `#8C8C8C`) and links line "LinkedIn, X(Twitter)" (48px/40px/24px, weight 350, black underlined; underline stays visible): `<a href="https://www.linkedin.com/in/rahimshahmandozay" target="_blank" rel="noopener noreferrer">LinkedIn</a>, <a href="https://x.com/rsmandozay" target="_blank" rel="noopener noreferrer">X(Twitter)</a>`. Right: back-to-top anchor `<a href="#top" aria-label="Back to top">` with local `/images/arrow-up.svg` (decorative, alt empty) inside a `#F4F7F2` box radius 6px, 100x100 desktop / 48x48 mobile, arrow ~38px desktop / ~18px mobile.
- Footer spacing: margin-top 108px desktop / 58px mobile (same as sections), padding-bottom 124px desktop / 58px mobile; hover/focus-visible styles on footer links and back-to-top; transitions disabled under reduced motion.
- Rewrite `tests/unit/about-footer.test.mjs` for the new contract.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR11, FR12, FR13, FR14, FR15, FR16; Content Inventory (About, Footer); Link Map; Asset Manifest (about portrait); Design Tokens & Sizing; Testing Strategy (dist audit items 9-11, Playwright about/footer assertions).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L5, L6, L9, L12, L16, L19, L20.
- Existing `src/components/About.astro`, `src/components/Footer.astro`, `src/data/site.ts`, `src/styles/*`; exported `Footer pic - Rahim Shah.svg`; existing `public/images/arrow-up.svg`.

## Out of scope
- Other sections (items 02-07), SEO (item 09), dist audit (item 10), Playwright suite (item 11), README (item 12).
- Changing the supplied social URLs or copy, adding a photo, or styling the footer as a section.

## Acceptance criteria
- [x] AC1: `dist/index.html` About section contains "More about me", the exact subheading "2+ years of experience in the industry" not followed by a period, "A 22 years old designer" and the verbatim bio ending "it.."; `/images/about-rahim.svg` exists with 148x148 viewBox matching the exported `Footer pic - Rahim Shah.svg` and alt "Rahim Shah in a white T-shirt"; old `about-rahim.png` is removed and unreferenced.
- [x] AC2: About CSS sets desktop content max-width 640px, portrait box 148x148 with 16px radius and overflow hidden, and a `@media (hover: hover)` portrait hover scale disabled under reduced motion; at <=768px the media box is 74x74 and bio/experience/name sizes match the Spec.
- [x] AC3: Footer contains "Follow me on", LinkedIn anchor with `href="https://www.linkedin.com/in/rahimshahmandozay"`, X(Twitter) anchor with `href="https://x.com/rsmandozay"` (both `target="_blank"`, `rel="noopener noreferrer"`), visible underline styling, and a back-to-top anchor with `href="#top"`, `aria-label="Back to top"`, local arrow asset and accessible target.
- [x] AC4: Footer CSS defines desktop/<=1024/<=768 type sizes (24/20/16 label; 48/40/24 links), margin-top 108px/58px and padding-bottom 124px/58px, back-to-top 100x100 desktop radius 6px `#F4F7F2` / 48x48 mobile; hover and `:focus-visible` styles exist and transitions are disabled under reduced motion.
- [x] AC5: No `href="#"` exists; `npm run check`, `npm run build` and `node --test tests/unit/about-footer.test.mjs` exit 0.

## Covers
- **User Stories:** US1 Figma-faithful single-page portfolio, US2 Calendly, Drive, email and social links, US3 Motion, pinned header, hover and testimonials strip
- **Requirements:** FR11 About, FR12 Footer, FR13 Link policy, FR14 Hover, focus and motion, FR15 Copy fidelity, FR16 Responsive scaling
- **Testing Strategy:** Type checking (data contract seam), Unit/content tests
- **Interview Ledger:** L5, L6, L9, L12, L16, L19, L20

## Blocked by
- 01-foundation-tokens-data.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `node --test tests/unit/about-footer.test.mjs`
