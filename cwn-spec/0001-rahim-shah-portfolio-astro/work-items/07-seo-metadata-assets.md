---
type: Work Item
id: 0001-07
title: SEO metadata and local social assets from SITE_URL
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 2
test_scope: auto
area: seo
depends_on:
  - 0001-01
  - 0001-02
gates:
  - unit-tests
  - cwn-review
optional_gates:
  - cwn-perf
required_agents:
  - testing-expert
covers_ledger:
  - L2
  - L3
  - L10
  - L13
target_files:
  - src/layouts/BaseLayout.astro
  - public/favicon.svg
  - public/og-image.png
  - public/robots.txt
cwn_schema: 1
---

## What to build
Finish the document head SEO and local social assets in `src/layouts/BaseLayout.astro` and `public/`.

- **Head tags** (from `site.title`, `site.description`, and the effective `Astro.site` origin): charset, viewport, `<title>`, `<meta name='description'>`, `<link rel='canonical' href={new URL(Astro.url.pathname, Astro.site)}>`, Open Graph `og:type=website`, `og:title`, `og:description`, `og:url` (canonical), `og:image` (`new URL('/og-image.png', Astro.site)`), Twitter `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image` (`new URL('/og-image.png', Astro.site)`), `<link rel='icon' type='image/svg+xml' href='/favicon.svg'>`, and `<html lang='en'>`. Ensure `site.description` is a concise non-empty SEO description derived from the page purpose.
- URL joins must never produce double slashes when `SITE_URL` includes a trailing slash; canonical and social URLs always use the effective origin (`SITE_URL` or the `https://rahimshah.example` fallback).
- `public/favicon.svg`: simple SVG `R` monogram using only brand colors `#141414` and `#d3ff00`.
- `public/og-image.png`: local 1200x630 PNG composed from the local hero portrait `/images/hero-rahim.png` and brand colors `#141414` / `#d3ff00` (for example monogram plus title/role on a dark accent layout), committed as a static asset.
- `public/robots.txt`: `User-agent: *` and `Allow: /`.
- No sitemap plugin, package, or host config.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements 3, 10, 13; Technical Decisions (SEO & Metadata Implementation, Git/Env, Stack); Edge Cases (`SITE_URL` unset and trailing slash); Testing Strategy (dist audit check 13).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L2, L3, L10, L13.
- `astro.config.mjs` from item 01 (`site` resolution via loadEnv with fallback); `src/layouts/BaseLayout.astro`; `public/images/hero-rahim.png` from item 02; `site.ts` title/description.

## Out of scope
- Dist audit script (item 08), Playwright suite (item 09), README/`.env.example` documentation (item 10), any sitemap package or host-specific config.
- Changing visible page copy or adding runtime requests.

## Acceptance criteria
- [ ] AC1: Default `npm run build` emits in `dist/index.html`: `<title>Rahim Shah – UI/UX Designer</title>`, a non-empty `<meta name='description'>`, `<html lang='en'>`, canonical `https://rahimshah.example/`, `og:type` = `website`, `og:title`, `og:description`, `og:url` equal to canonical, `og:image` = `https://rahimshah.example/og-image.png`, `twitter:card` = `summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image` = `https://rahimshah.example/og-image.png`, and `<link rel='icon' type='image/svg+xml' href='/favicon.svg'>`.
- [ ] AC2: `public/favicon.svg`, `public/og-image.png`, and `public/robots.txt` exist and are copied into `dist/`; `favicon.svg` is valid SVG using only `#141414` and `#d3ff00` brand colors with an `R` monogram; `og-image.png` is a PNG of exactly 1200x630 pixels; `robots.txt` contains `User-agent: *` and `Allow: /`.
- [ ] AC3: A build with `SITE_URL=https://portfolio.example/` (via environment or temporary `.env`) emits canonical and `og:url` exactly `https://portfolio.example/` and `og:image`/`twitter:image` exactly `https://portfolio.example/og-image.png` with no double slashes; rebuilding without `SITE_URL` restores the `https://rahimshah.example/` URLs.
- [ ] AC4: `package.json` adds no sitemap package, no host-specific config file exists, `npm run check` exits 0 with zero errors, and `npm run build` exits 0.

## Covers
- **User Stories:** US1 Fast self-contained single-page portfolio, US5 Deploy static dist/ to any static host and set SITE_URL for canonical/social URLs
- **Requirements:** FR2 Static component architecture, FR3 Local assets and fonts, FR10 SEO basics, FR13 SITE_URL default
- **Testing Strategy:** Type checking (data contract seam), Dist audit (SEO and asset checks, formalized in item 08)
- **Interview Ledger:** L2, L3, L10, L13

## Blocked by
- 01-astro-static-foundation.md
- 02-header-hero-logos-shell.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build`
