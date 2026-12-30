---
type: Work Item
id: 0001-09
title: "SEO metadata, canonical/OG URLs from SITE_URL, local og-image, favicon, and robots.txt"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: seo
depends_on:
  - 0001-01
  - 0001-03
gates:
  - unit-tests
  - cwn-review
optional_gates:
  - cwn-perf
required_agents:
  - testing-expert
covers_ledger:
  - L10
  - L13
target_files:
  - src/layouts/BaseLayout.astro
  - public/favicon.svg
  - public/og-image.png
  - public/robots.txt
  - tests/unit/seo-metadata-assets.test.mjs
cwn_schema: 1
---

## What to build
Implement the Spec SEO requirements in `src/layouts/BaseLayout.astro` and static public files.

- `BaseLayout.astro` head: charset, viewport, `<title>`, `<meta name="description">`, `<link rel="canonical" href={new URL(Astro.url.pathname, Astro.site)}>`, `og:type=website`, `og:title`, `og:description`, `og:url`, `og:image` (absolute `new URL('/og-image.png', Astro.site)`), `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`, `<html lang="en">`, `<body id="top">`. Ensure default title/description come from `src/data/site.ts` and are non-empty.
- `SITE_URL` behavior: default `https://rahimshah.example`; when `SITE_URL` is set (with or without a trailing slash) canonical and og:url are that origin + `/` and og:image/twitter:image are that origin + `/og-image.png` with no double slashes, with no code changes.
- `public/favicon.svg`: simple local "R" monogram using `#141414` and `#D3FF00` (keep/refresh the existing file).
- `public/og-image.png`: 1200x630 PNG composed once from the local exported with-shadow hero portrait (from item 03) and brand colors `#141414`/`#D3FF00`; commit it. Generate with local tooling only (no new npm runtime dependencies, no network).
- `public/robots.txt`: `User-agent: *` and `Allow: /`.
- No sitemap package/plugin and no external `http(s)` asset links in the head.
- Rewrite `tests/unit/seo-metadata-assets.test.mjs` to verify tags, SITE_URL default/override behavior (temp build or config evaluation, then restore), `og-image.png` dimensions, favicon/robots contents and absence of remote hosts.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR17 SEO basics and FR13 SITE_URL; Technical Decisions (SEO & Metadata Implementation, Git/Environment/Deploy); Testing Strategy (dist audit item 13, AC10); Asset Manifest (favicon, og-image, robots).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L10, L13.
- Existing `src/layouts/BaseLayout.astro`, `astro.config.mjs`, `src/data/site.ts`, `public/favicon.svg`, `public/og-image.png`, `public/robots.txt`; exported hero portrait asset localized in item 03.

## Out of scope
- Body components (items 02-08), dist audit script (item 10), Playwright suite (item 11), README (item 12).
- Adding @astrojs/sitemap or any sitemap/SEO package, remote OG images, or third-party analytics/verification scripts.

## Acceptance criteria
- [x] AC1: `dist/index.html` head contains non-empty `<title>` and meta description, canonical, `og:type=website`, `og:title`, `og:description`, `og:url`, `og:image`, `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`, `<html lang="en">` and `<body id="top">`.
- [x] AC2: With `SITE_URL` unset, canonical and `og:url` equal `https://rahimshah.example/` and `og:image`/`twitter:image` equal `https://rahimshah.example/og-image.png`; rebuilding with `SITE_URL=https://portfolio.example/` (and without trailing slash) yields `https://portfolio.example/` and `https://portfolio.example/og-image.png` with no double slashes, verified by the unit test then restored to the default build.
- [x] AC3: `public/favicon.svg` is a local SVG "R" monogram using `#141414` and `#D3FF00`; `public/og-image.png` is a local PNG at least 1200x630 (ideally exactly 1200x630) generated from the exported hero portrait and brand colors; `public/robots.txt` contains `User-agent: *` and `Allow: /`.
- [x] AC4: `package.json` adds no `@astrojs/sitemap` or sitemap package; `dist/index.html` contains no external stylesheet/script/font link or `figma.com`/Google Fonts host string; the emitted canonical, OG and Twitter URLs are absolute and use the effective site origin.
- [x] AC5: `npm run check`, `npm run build` and `node --test tests/unit/seo-metadata-assets.test.mjs` exit 0.

## Covers
- **User Stories:** US5 Host-agnostic deploy with SITE_URL, US6 Local verification and screenshots
- **Requirements:** FR17 SEO basics, FR13 Link policy
- **Testing Strategy:** Type checking (data contract seam), Dist audit (primary automated content seam)
- **Interview Ledger:** L10, L13

## Blocked by
- 01-foundation-tokens-data.md
- 03-hero-marquee-cta.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `node --test tests/unit/seo-metadata-assets.test.mjs`
