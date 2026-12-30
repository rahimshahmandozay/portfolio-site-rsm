---
type: Work Item
id: 0001-07
title: "Contact box: Calendly CTA, mailto email line, exported glow, and full-bleed mobile treatment"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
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
  - L4
  - L5
  - L6
  - L12
  - L19
  - L20
target_files:
  - src/components/Contact.astro
  - public/images/contact-glow.svg
  - public/images/contact-glow-mobile.svg
  - tests/unit/contact.test.mjs
  - tests/unit/contact-mailto.test.mjs
cwn_schema: 1
---

## What to build
Rewrite `src/components/Contact.astro` per Spec Requirements FR10/FR14/FR16 and Content Inventory (Contact).

- Markup: `<section id="contact" class="contact-section container">` with `<h2 class="title">Contact me</h2>`; dark box containing the centered glow image as the first child (`<img class="contact__glow" src="/images/contact-glow.svg" alt="" aria-hidden="true" width="800" height="800">`), then content with `<h3>A simple way is to book a call</h3>`, `<p>` description "In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A short 15 min call, big impact.", primary CTA anchor "Let’s talk on your project" -> `site.bookingUrl` (`https://calendly.com/rahimshah-mandozay/15-minute-call`) with `target="_blank" rel="noopener noreferrer"`, and `<address>` "Or write me at " + `<a href="mailto:rahimshah.mandozay@gmail.com">rahimshah.mandozay@gmail.com</a>`. No form/input/embedded Calendly widget/script.
- Asset: replace `public/images/contact-glow.svg` with the exported `Contact me box center shadow.svg` (800x800, centered white radial glow); remove obsolete `public/images/contact-glow-mobile.svg` and the old `<picture>` source switching.
- Desktop: box inside the 64px-padded container, margin-top 36px, min-height 558px, radius 32px, padding 64px 24px, gap 45px, background `#141414`, centered text; heading 56px/500 letter-spacing -2px; description max-width 960px, margin 13px auto 58px, 24px/350 `#8C8C8C`; glow absolute centered, 800px, pointer-events none; email 16px `#8C8C8C` with white link, `overflow-wrap: anywhere`.
- Mobile <=768px: box full-bleed edge-to-edge (cancel container side padding, zero left/right inset, radius 0), padding 48px 24px, gap 35px; heading 32px/400 letter-spacing 0; description `display: none`; CTA full-width 57px; email 12px/350; glow centered.
- Buttons/links: primary CTA uses shared primary button hover (transparent middle + 2px `#D3FF00` border + `#D3FF00` label, no layout shift); hover/focus-visible on email link and CTA; transitions disabled under reduced motion.
- Replace stale `tests/unit/contact-mailto.test.mjs` with `tests/unit/contact.test.mjs` and delete the old file.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR10, FR13, FR14, FR15, FR16; Content Inventory (Contact); Link Map; Asset Manifest (contact glow); Design Tokens & Sizing; Testing Strategy (dist audit items 9 and 10, Playwright contact assertions).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L4, L5, L6, L12, L19, L20.
- Existing `src/components/Contact.astro`, `src/data/site.ts`, `src/styles/*`; exported `Contact me box center shadow.svg`; updated reference PNGs.

## Out of scope
- Other sections (items 02-06, 08), SEO (item 09), dist audit (item 10), Playwright suite (item 11), README (item 12).
- Contact forms, embedded Calendly widgets, booking scripts, or changing the supplied URLs/copy.

## Acceptance criteria
- [x] AC1: `dist/index.html` contains `<section id="contact">`, `<h2>Contact me</h2>`, the box heading and verbatim description, exactly one Contact anchor "Let’s talk on your project" with `href="https://calendly.com/rahimshah-mandozay/15-minute-call"`, `target="_blank"` and `rel="noopener noreferrer"`, and one email anchor `href="mailto:rahimshah.mandozay@gmail.com"` showing `rahimshah.mandozay@gmail.com`; the Contact section contains zero `<form>`, `<input>`, `<textarea>`, `<select>` and no script/iframe referencing Calendly.
- [x] AC2: `public/images/contact-glow.svg` exists with an 800x800 viewBox matching the exported shadow asset, is referenced once with `alt=""`, `aria-hidden="true"`, 800x800 dimensions and non-interactive styling; `contact-glow-mobile.svg` is removed and unreferenced; no `figma.com` reference remains in `src/` or `dist/`.
- [x] AC3: Desktop CSS defines the box inside the container with min-height 558px, border-radius 32px, padding 64px 24px, gap 45px, heading 56px/500, description 24px/350 `#8C8C8C` max-width 960px and centered absolute glow.
- [x] AC4: Mobile CSS (<=768px) makes the Contact box span the full viewport width with zero side inset and radius 0, padding 48px 24px, gap 35px, heading 32px/400, description hidden, CTA full-width 57px and email 12px/350.
- [x] AC5: CTA hover CSS yields a transparent middle, 2px `#D3FF00` border and `#D3FF00` label with no layout shift; CTA and email link have `:focus-visible` and hover rules; reduced motion disables transitions.
- [x] AC6: `npm run check`, `npm run build` and `node --test tests/unit/contact.test.mjs` exit 0; stale `tests/unit/contact-mailto.test.mjs` is deleted.

## Covers
- **User Stories:** US1 Figma-faithful single-page portfolio, US2 Calendly, Drive, email and social links, US3 Motion, pinned header, hover and testimonials strip
- **Requirements:** FR10 Contact box, FR13 Link policy, FR14 Hover, focus and motion, FR15 Copy fidelity, FR16 Responsive scaling
- **Testing Strategy:** Type checking (data contract seam), Unit/content tests
- **Interview Ledger:** L4, L5, L6, L12, L19, L20

## Blocked by
- 01-foundation-tokens-data.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `node --test tests/unit/contact.test.mjs`
