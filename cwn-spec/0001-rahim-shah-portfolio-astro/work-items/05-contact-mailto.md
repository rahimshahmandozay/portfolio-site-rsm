---
type: Work Item
id: 0001-05
title: "Contact section: mailto-only CTAs and decorative glow"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 3
test_scope: auto
area: ui-contact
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
  - L4
  - L11
target_files:
  - src/components/Contact.astro
  - src/pages/index.astro
  - public/images/contact-glow.svg
  - public/images/contact-glow-mobile.svg
cwn_schema: 1
---

## What to build
Build the Contact section as a single mailto-only panel and wire it into `src/pages/index.astro`.

- `src/components/Contact.astro` (`<section id='contact'>`): `<h2>Contact me</h2>`; card heading `A simple way is to book a call`; card text `In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A short 15 min call, big impact.`; CTA button `Let’s talk on your project` with `href='mailto:rahimshah.mandozay@gmail.com'`; email line `Or write me at` followed by link text `rahimshah.mandozay@gmail.com` with the same `mailto:` href. Exactly two `mailto:` links with that address; no `<form>`, input, textarea, select, or third-party booking/form script.
- Decorative background glow: local `/images/contact-glow.svg` (desktop) and `/images/contact-glow-mobile.svg` (mobile) selected with `<picture><source ...></picture>`, rendered with an empty `alt` and `aria-hidden='true'` and pointer-events none. Localize/derive both SVGs from the Figma-hosted glow images in `index.html`; no remote URL at runtime.
- **Styling**: match the reference PNGs (glow-backed panel, accent CTA); at <=768px hide the card text, make the panel full-bleed, and switch to the mobile glow source; hover and `:focus-visible` feedback on both mailto links; long email text wraps without overflow at 390px.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Content Inventory (Contact), Requirements 1-4, 11, Asset Manifest, Edge Cases, Security & Trust Boundaries, Testing Strategy (dist audit checks 6 and 11; Playwright mailto assertion).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L1, L2, L3, L4, L11.
- `index.html` at repo root for the Contact markup, glow sources, and 768px CSS; `C:/Users/rahim/Desktop/Portfolio/Mobile responsive.png` for the mobile treatment.

## Out of scope
- About and Footer (item 06), SEO metadata/assets (item 07), dist audit script (item 08), Playwright suite (item 09), README (item 10).
- Any contact form, backend endpoint, booking service, or additional contact channel.

## Acceptance criteria
- [ ] AC1: `Contact.astro`/`dist/index.html` contains `<section id='contact'>`, `<h2>Contact me</h2>`, the heading `A simple way is to book a call`, and the verbatim card text `In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A short 15 min call, big impact.`.
- [ ] AC2: Exactly two links in `dist/index.html` use `href='mailto:rahimshah.mandozay@gmail.com'`: the CTA `Let’s talk on your project` and the email line `Or write me at` + `rahimshah.mandozay@gmail.com`; the Contact section introduces no other `href` scheme.
- [ ] AC3: `dist/index.html` contains zero `<form>`, `<input>`, `<textarea>`, or `<select>` elements, and no Calendly, booking, or third-party script is referenced.
- [ ] AC4: `public/images/contact-glow.svg` and `/images/contact-glow-mobile.svg` exist locally and are referenced through `<picture>`/`<source>`; the glow `<img>` has an empty `alt` and `aria-hidden='true'`; no `figma.com` reference remains in `src/` or `dist/`.
- [ ] AC5: Emitted CSS hides the card text and makes the panel full-bleed at <=768px while switching to the mobile glow source; the CTA and email link have hover and `:focus-visible` styles.
- [ ] AC6: `npm run check` exits 0 with zero errors and `npm run build` exits 0.

## Covers
- **User Stories:** US1 Fast self-contained single-page portfolio, US3 Contact Rahim through the mailto CTA or the email address line
- **Requirements:** FR1 Single-page scope, FR2 Static component architecture, FR3 Local assets and fonts, FR4 Contact is mailto-only, FR11 Reference precedence
- **Testing Strategy:** Type checking (data contract seam), Visual review (human/fresh-review seam)
- **Interview Ledger:** L1, L2, L3, L4, L11

## Blocked by
- 01-astro-static-foundation.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build`
