---
type: Work Item
id: 0001-10
title: "Dist audit: rewrite scripts/verify-dist.mjs for the corrected content, links, structure and SEO"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 3
test_scope: auto
area: verification
depends_on:
  - 0001-02
  - 0001-03
  - 0001-04
  - 0001-05
  - 0001-06
  - 0001-07
  - 0001-08
  - 0001-09
gates:
  - unit-tests
  - cwn-review
optional_gates:
  - cwn-perf
required_agents: []
covers_ledger:
  - L3
  - L5
  - L6
  - L7
  - L8
  - L10
  - L13
  - L14
  - L17
  - L18
target_files:
  - scripts/verify-dist.mjs
  - package.json
cwn_schema: 1
---

## What to build
Rewrite `scripts/verify-dist.mjs` (Node built-in modules only, zero third-party imports) wired to `npm run verify`. It audits `dist/` after `npm run build`, exits non-zero with a clear itemized violation list, and prints a concise PASS summary including the audited origin. Resolve paths relative to the repo root/script location so it works from any cwd.

Implement all 13 checks from the Spec Testing Strategy:
1. Required files exist: `dist/index.html`, `dist/robots.txt`, `dist/favicon.svg`, `dist/og-image.png`.
2. No `.html`, `.css` or `.js` file in `dist/` contains `figma.com`, `fonts.googleapis.com` or `fonts.gstatic.com`.
3. Every local `src`/`href`/`srcset` asset reference in `dist/index.html` and every CSS `url(...)` resolves to an existing file in `dist/` (ignore `#fragment`, `mailto:` and external URLs).
4. No external stylesheet/script/font `<link>` or `<script src>` points at an `http(s)://` host in `dist/index.html` (canonical/OG/Twitter meta URLs and normal external `<a href>` links are allowed).
5. Exactly one `<h1>` containing "I’m Rahim Shah, I think before design."; `<html lang="en">`.
6. Every `<img>` has an `alt` attribute; content images have non-empty alt; the decorative glow image has `alt=""` and `aria-hidden="true"`.
7. Anchors exist: `id="work"`, `id="testimonials"`, `id="contact"`, `id="about"`, `id="top"`; desktop nav links target `#work`, `#testimonials`, `#contact`, `#about`; header has only the `#contact` CTA on mobile markup/CSS as specified; back-to-top has `href="#top"` and accessible name `Back to top`.
8. Structure: exactly 2 `[data-project-card]` elements with card 1 title "Agrimate AI - AI-powered mobile app to manage crops easier and specific." and `/images/work-agrimate-ai.svg`, card 2 title "PJ Distributer - Website redesign for higher conversion to make more sales." and `/images/work-pj-distributer.svg`; exactly 3 `[data-testimonial]` elements; exactly 1 static "Coming soon" text inside card 2; "See live" appears inside both cards and "Read case study →" inside card 1, and none of those three labels is an `<a>` (no project link anchors/hrefs); "Worked with →" label present; marquee tracks contain two copies with one `aria-hidden="true"`.
9. Links: both primary "Let’s talk on your project" CTAs have `href="https://calendly.com/rahimshah-mandozay/15-minute-call"` with `target="_blank" rel="noopener noreferrer"`; "View resume" has `href="https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing"` with the same target/rel; LinkedIn anchor `https://www.linkedin.com/in/rahimshahmandozay` and X(Twitter) anchor `https://x.com/rsmandozay`, both with the same target/rel; header "Let’s talk →" -> `#contact`; exactly one `mailto:rahimshah.mandozay@gmail.com` anchor for the email line; no `href="#"`; no `<form>` elements.
10. Copy invariants verbatim: "Think, sketch, and me + AI = extradentary result. Logical right?", "Content creater at Hoshaan", "A 22 years old designer", the PJ Distributer title, "A simple way is to book a call", the full contact description "In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A short 15 min call, big impact.", "2+ years of experience in the industry" not immediately followed by a period, and the About bio ending exactly "...that’s why I like it.." (double period).
11. Testimonials: one `🇹🇷` and two `🇦🇫`; names Muhammad Nabi, Shekiba Naseri, Rahim Dad Azimi; positions Founder of codewithnabi.dev, CEO of Talentforge hub, Content creater at Hoshaan; exactly 2 avatar `<img>` with alts "Portrait of Muhammad Nabi" and "Portrait of Rahim Dad Azimi"; exactly 1 `[data-avatar-placeholder]` element containing no `<img>` and no text content.
12. Fonts: `dist/` contains bundled `.woff2`/`.woff` Inter files referenced from local CSS and declares weight 350 usage; no Google Fonts host strings.
13. SEO: non-empty title/description; canonical, og:title, og:description, og:url, og:image, twitter:card, twitter:title, twitter:description, twitter:image present; canonical and og:url equal the effective `SITE_URL` origin + `/` (env `SITE_URL`, trimmed, trailing slashes removed, fallback `https://rahimshah.example`); og:image/twitter:image are absolute URLs under that origin ending `/og-image.png`; favicon is `/favicon.svg`.

Update `package.json` only if the `verify` script needs correcting; add no dependencies.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Testing Strategy (`npm run verify` checks 1-13); Acceptance Criteria AC1-AC4, AC6, AC7, AC8, AC10; Requirements FR4, FR13, FR14, FR17, FR18; Edge Cases (missing asset, SITE_URL unset/trailing slash).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L3, L5, L6, L7, L8, L10, L13, L14, L17, L18.
- Built site from items 01-09 (`npm run build` output in `dist/`), `package.json` scripts, `astro.config.mjs` SITE_URL semantics.

## Out of scope
- Playwright suite (item 11), README/evidence (item 12), page behavior changes beyond fixing a genuine launch-state defect the audit reveals.
- Third-party parser libraries, CI workflows or network-based checks.

## Acceptance criteria
- [x] AC1: `scripts/verify-dist.mjs` exists, imports only `node:` built-in modules, adds zero dependencies, and `package.json` wires `verify` to it; after a clean `npm run build`, `npm run verify` exits 0 and prints a PASS summary naming the audited origin `https://rahimshah.example`.
- [x] AC2: The script implements all 13 numbered checks above as separately reported checks, including exact project titles/images, plain non-anchor project labels, Calendly/Drive/LinkedIn/X/mailto links, desktop punctuation, default avatar placeholder, marquee duplicate tracks, fonts and SEO origin handling.
- [x] AC3: Tamper tests against `dist/` (restoring a clean build afterwards) each exit non-zero with a message identifying the failed check: (a) delete `dist/favicon.svg` or a referenced local image; (b) inject `fonts.googleapis.com` into a `dist/` HTML/CSS/JS file; (c) inject `href="#"`, or wrap a project link label in an `<a>`, or change `data-project-card`/`data-testimonial` counts or remove `data-avatar-placeholder`; (d) change canonical to `https://wrong.example/`.
- [x] AC4: SITE_URL handling: `SITE_URL=https://portfolio.example/ npm run build` followed by the audit with `SITE_URL=https://portfolio.example` (or with trailing slash) exits 0; running the audit with no `SITE_URL` against that override build fails check 13 with a clear origin-mismatch message; a default rebuild passes.
- [x] AC5: Violations print a human-readable itemized list with non-zero exit; success prints a concise summary with exit 0; the script requires no network access and works from any cwd.

## Covers
- **User Stories:** US4 Data-driven content editing and project stacking, US5 Host-agnostic deploy with SITE_URL, US6 Local verification and screenshots
- **Requirements:** FR18 Verification scripts, FR4 Local assets and fonts, FR13 Link policy, FR14 Hover, focus and motion, FR17 SEO basics
- **Testing Strategy:** Dist audit (primary automated content seam)
- **Interview Ledger:** L3, L5, L6, L7, L8, L10, L13, L14, L17, L18

## Blocked by
- 02-header-pinned-nav.md
- 03-hero-marquee-cta.md
- 04-client-logo-marquee.md
- 05-work-showcase-pj-2cards.md
- 06-testimonials-strip-default-avatar.md
- 07-contact-calendly-box.md
- 08-about-footer-socials.md
- 09-seo-metadata-local-icons.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run build` | `npm run verify`
