---
type: Work Item
id: 0001-08
title: "Dist audit: scripts/verify-dist.mjs and npm run verify"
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
gates:
  - unit-tests
  - cwn-review
optional_gates:
  - cwn-perf
required_agents: []
covers_ledger:
  - L3
  - L4
  - L5
  - L6
  - L8
  - L10
  - L11
  - L13
  - L14
target_files:
  - scripts/verify-dist.mjs
  - package.json
cwn_schema: 1
---

## What to build
Implement the primary automated gate `scripts/verify-dist.mjs` (Node.js built-in modules only, no third-party imports) wired to `npm run verify`, auditing `dist/` after `npm run build` and exiting non-zero with a clear, itemized list of violations on any failure.

1. Required files exist: `dist/index.html`, `dist/robots.txt`, `dist/favicon.svg`, `dist/og-image.png`.
2. No file in `dist/` (`.html`, `.css`, `.js`) contains `figma.com`, `fonts.googleapis.com`, or `fonts.gstatic.com`.
3. Every local `src`/`href`/`srcset` asset reference in `dist/index.html` and every CSS `url(...)` resolves to an existing file under `dist/` (ignore `#fragment`, `mailto:`, and external URLs).
4. No external stylesheet/script/font `<link>` or `<script src>` points at `http(s)://` hosts in `dist/index.html` (canonical/OG/Twitter meta URLs and normal external `<a href>` links are not asset tags).
5. Exactly one `<h1>` and its text contains `I’m Rahim Shah, I think before design.`
6. Every `<img>` has an `alt` attribute; content images have non-empty alt; the decorative glow image has an empty alt and `aria-hidden='true'`.
7. Anchors exist: `id='work'`, `id='testimonials'`, `id='contact'`, `id='about'`, `id='top'`; nav links target `#work`, `#testimonials`, `#contact`, `#about`; back-to-top has `href='#top'` and accessible name `Back to top`.
8. Structure counts: exactly 4 elements with `data-project-card`, 3 with `data-testimonial`, 2 with `data-coming-soon` (`Coming soon`), 5 client logo items, and label `Worked with →`.
9. Copy invariants present verbatim: `Think, sketch, and me + AI = extradentary result. Logical right?`, `Content creater at Hoshaan`, `A 22 years old designer`, `A simple way is to book a call`, and the full card text `In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A short 15 min call, big impact.`
10. Flag fix: `🇹🇷` appears exactly once and `🇦🇫` exactly twice in `dist/index.html`; `🇹🇷 Muhammad Nabi` appears as a single name line after whitespace normalization.
11. Contact: `mailto:rahimshah.mandozay@gmail.com` appears at least twice; zero `<form>` elements.
12. Launch-state hiding: no `href='#'`; the strings `View resume`, `See live`, `Read case study`, `Follow me on`, `LinkedIn`, `X(Twitter)` do not appear; cards 1 and 4 regions contain no link row and cards 2/3 contain no `See live`.
13. SEO: non-empty title and description; `<html lang='en'>`; canonical, `og:title`, `og:description`, `og:url`, `og:image`, `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image` present; canonical and `og:url` equal the effective origin plus `/`; `og:image`/`twitter:image` are absolute URLs under that origin ending in `/og-image.png`; favicon link is `/favicon.svg`. The expected origin is read from `process.env.SITE_URL` (trimmed, trailing slash removed) with fallback `https://rahimshah.example`.
14. Local font evidence: `dist/` contains bundled `.woff2` or `.woff` files referenced by local CSS and no Google Fonts host strings.

Resolve paths relative to the repo root/script location so the audit works from any cwd inside the repo, and print a concise PASS summary including the audited origin when all checks pass. Update `package.json` only if the `verify` script needs correcting; add no dependencies.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Testing Strategy (`npm run verify` checks 1-14), Acceptance Criteria AC1/AC3/AC4, Requirements 3, 5-8, 10-11, 13-14, Edge Cases (missing asset, SITE_URL unset/trailing slash).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L3, L4, L5, L6, L8, L10, L11, L13, L14.
- Built site from items 01-07 (`npm run build` output in `dist/`), `package.json` scripts, and `.env.example`/`SITE_URL` semantics from `astro.config.mjs`.

## Out of scope
- Playwright suite (item 09), README (item 10), any change to page copy or components except fixing a genuine launch-state defect the audit reveals.
- Adding third-party parser libraries, CI workflows, or network-based checks.

## Acceptance criteria
- [ ] AC1: `scripts/verify-dist.mjs` exists, imports only `node:` built-in modules, adds zero third-party dependencies, and `package.json` wires it as `npm run verify`; after a clean `npm run build`, `npm run verify` exits 0 and prints a PASS summary naming the audited origin `https://rahimshah.example`.
- [ ] AC2: The script implements all 14 numbered checks from the Spec (required files, banned hosts, local asset resolution including CSS `url(...)`, external asset tags, single h1, img alt/glow, anchors/back-to-top, structure counts, copy invariants, flag counts/single name line, mailto/forms, launch-state hiding, SEO tags/origin, local font evidence) as separately reported checks.
- [ ] AC3: Tamper tests against `dist/` (a clean build is restored afterwards) each exit non-zero with a message identifying the failed check: (a) delete `dist/favicon.svg` or a referenced local image; (b) inject `fonts.googleapis.com` into a `dist/` HTML/CSS/JS file; (c) inject `href='#'` or remove a `data-coming-soon` element; (d) change canonical to `https://wrong.example/`.
- [ ] AC4: SITE_URL handling: after `SITE_URL=https://portfolio.example/ npm run build` on a shell with env support (or a temporary `.env`), running the audit with `SITE_URL=https://portfolio.example` or with a trailing slash exits 0; running the audit with no `SITE_URL` against that override build fails check 13 with a clear origin-mismatch message; a default rebuild passes.
- [ ] AC5: Failure output is a human-readable itemized violation list with a non-zero exit code; success output is a concise summary with exit code 0; the script requires no network access.

## Covers
- **User Stories:** US4 Edit typed data files without .astro changes, US5 Deploy static dist/ to any static host and set SITE_URL, US6 Run local scripts that prove the build is clean and inspect screenshots
- **Requirements:** FR3 Local assets and fonts, FR4 Contact is mailto-only, FR5 Data-driven links, FR6 Copy fidelity, FR8 Verification scripts, FR10 SEO basics, FR11 Reference precedence, FR13 SITE_URL default, FR14 Empty-link collapse
- **Testing Strategy:** Dist audit (primary automated seam)
- **Interview Ledger:** L3, L4, L5, L6, L8, L10, L11, L13, L14

## Blocked by
- 02-header-hero-logos-shell.md
- 03-work-showcase.md
- 04-testimonials.md
- 05-contact-mailto.md
- 06-about-footer.md
- 07-seo-metadata-assets.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run build` | `npm run verify`
