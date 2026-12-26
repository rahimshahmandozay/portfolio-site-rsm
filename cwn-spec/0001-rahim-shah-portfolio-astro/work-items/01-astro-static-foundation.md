---
type: Work Item
id: 0001-01
title: "Astro static foundation: project scaffold, git hygiene, design system, typed content data"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 3
test_scope: auto
area: foundation
depends_on: []
gates:
  - unit-tests
  - cwn-review
optional_gates: []
required_agents:
  - security-engineer
  - testing-expert
  - performance-engineer
  - frontend-architect
covers_ledger:
  - L2
  - L3
  - L5
  - L6
  - L7
  - L8
  - L9
  - L13
target_files:
  - .gitignore
  - .env.example
  - package.json
  - package-lock.json
  - tsconfig.json
  - astro.config.mjs
  - src/styles/tokens.css
  - src/styles/global.css
  - src/data/site.ts
  - src/data/projects.ts
  - src/data/testimonials.ts
  - src/data/clients.ts
  - src/layouts/BaseLayout.astro
  - src/components/Button.astro
  - src/pages/index.astro
cwn_schema: 1
---

## What to build
Initialize the repository with `git init -b main` (legacy `index.html` stays at the repo root, untouched and outside the Astro build) and scaffold the Astro static project in the repo root.

- `.gitignore`: `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`, `.env`, `.env.local`.
- `.env.example`: `SITE_URL=https://your-domain.example` (with a short comment describing the default fallback).
- `package.json` + lockfile: dependencies `astro` and `@fontsource/inter`; devDependencies `@astrojs/check`, `typescript`, `@playwright/test`; scripts `dev` (`astro dev`), `build` (`astro build`), `preview` (`astro preview`), `check` (`astro check`), `verify` (`node scripts/verify-dist.mjs`), `test:e2e` (`playwright test`). No UI framework, adapter, animation, sitemap, or other dependency.
- `tsconfig.json` extending `astro/tsconfigs/strict`.
- `astro.config.mjs`: `output: 'static'`, no integrations, `site` resolved from `SITE_URL` via Vite `loadEnv` (so `.env` and process env both work), normalized to an absolute origin without a trailing slash, falling back to `https://rahimshah.example` when unset or blank.
- `src/styles/tokens.css`: colors `#141414`, `#1f1f1f`, `#8c8c8c`, `#fff`, `#d3ff00`, `#f4f7f2`; type scale 72/56/48/32/24/20/16/12; spacing tokens; `1024px` and `768px` breakpoint token overrides as in `index.html`.
- `src/styles/global.css`: reset/base, `.container`, `.title`, shared button styles, smooth scrolling, `:focus-visible` ring on dark and light surfaces, hover feedback hooks, and a `@media (prefers-reduced-motion: reduce)` rule disabling transitions and smooth scrolling. Section-specific CSS stays in component `<style>` blocks.
- `src/data/site.ts`, `src/data/projects.ts`, `src/data/testimonials.ts`, `src/data/clients.ts`: typed, verbatim launch data matching the Spec Data Contracts (exported interfaces `NavLink`, `SocialLink`, `Project`, `Testimonial`, `ClientLogo`; every optional URL is `""`; `site.description` is a non-empty concise SEO sentence such as `Portfolio of Rahim Shah, a UI/UX and product designer creating thoughtful, clear digital experiences.`; 4 projects with `comingSoon` false/true/true/false; 3 testimonials with flags `🇹🇷`, `🇦🇫`, `🇦🇫`; 5 clients in order Talent Forge, Al Habib Habibi, Talent Forge, Al Habib Habibi, Talent Forge).
- `src/layouts/BaseLayout.astro`: doctype, `<html lang='en'>`, charset, viewport, `<title>` and `<meta name='description'>` props defaulting to `site.title` and `site.description`, `@fontsource/inter` imports for weights 300/400/500/700, global CSS import, `<slot />`. Canonical/OG/Twitter tags, favicon, and `id='top'` are added by later items.
- `src/components/Button.astro`: small presentational anchor wrapper for CTA links.
- `src/pages/index.astro`: minimal shell rendering `BaseLayout` around a Button so `npm run build` emits a static `dist/index.html`.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Proposed Outcome, Requirements 1-3 and 6-9/11/13, Content Inventory, Data Contracts, Asset Manifest, Technical Decisions (Architecture & File Layout, Stack/Build/Tooling, Styling/Layout/Motion, SEO, Git/Env), Edge Cases.
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L2, L3, L6, L7, L9, L11, L13.
- `index.html` at repo root is the verbatim source of data values and copy; read it but never edit it.
- Repo is not a git repository yet; Node v24.11.1 and npm 11.6.2 are installed. Reference PNGs for token/visual sizing: `C:/Users/rahim/Desktop/Portfolio/Portfolio website -desktop.png` and `C:/Users/rahim/Desktop/Portfolio/Mobile responsive.png`.

## Out of scope
- Section components beyond the minimal shell (items 02-06), SEO canonical/OG/Twitter/favicon tags and public favicon/og-image/robots (item 07), `scripts/verify-dist.mjs` (item 08), `playwright.config.ts`/tests (item 09), README (item 10).
- Downloading or generating section image/icon assets into `public/images/` (owned by the section item that consumes each asset).
- Any host-specific adapter, deploy config, CI workflow, UI framework integration, sitemap package, or runtime remote asset/font request.

## Acceptance criteria
- [ ] AC1: `git rev-parse --abbrev-ref HEAD` prints `main`, and `.gitignore` lists `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`, `.env`, and `.env.local` (`git check-ignore` matches all of them).
- [ ] AC2: `package.json` declares dependencies `astro` and `@fontsource/inter`, devDependencies `@astrojs/check`, `typescript`, `@playwright/test`, and scripts `dev`, `build`, `preview`, `check`, `verify`, `test:e2e`; no UI framework, adapter, animation, sitemap, or other dependency is present.
- [ ] AC3: `npm run check` exits 0 with zero errors, and `npm run build` exits 0 and emits `dist/index.html`.
- [ ] AC4: With `SITE_URL` unset or blank, `astro.config.mjs` resolves `site` to `https://rahimshah.example`; an explicit `SITE_URL` with or without a trailing slash resolves to that origin with no trailing slash and no path (evaluated by loading the config with the environment set/unset).
- [ ] AC5: `src/data/site.ts`, `projects.ts`, `testimonials.ts`, and `clients.ts` export the typed interfaces and launch data: all optional URLs are `""`; 4 projects with `comingSoon` false/true/true/false and the Spec image paths/alts/titles; 3 testimonials with flags `🇹🇷`, `🇦🇫`, `🇦🇫` and verbatim quotes; 5 clients in Spec order; `site.description` is non-empty.
- [ ] AC6: `dist/` contains no `figma.com`, `fonts.googleapis.com`, or `fonts.gstatic.com` string, and contains bundled local Inter `.woff2` font files plus local CSS emitted from the `@fontsource/inter` imports.
- [ ] AC7: `src/styles/tokens.css` defines the six brand colors, type scale values, spacing tokens, and 1024px/768px tiers; `src/styles/global.css` defines reset/base, `.container`, `.title`, shared buttons, `:focus-visible` rules, and a `prefers-reduced-motion: reduce` block that disables transitions and smooth scrolling.
- [ ] AC8: `index.html` at the repo root is byte-identical to its original state (SHA-256 `364a67c2fa272c5fe33aca255880e3a9f9a8be3978fa79ff55de22b6f7fec163`, 21,671 bytes) and is not referenced by the Astro build.

## Covers
- **User Stories:** US1 Fast self-contained single-page portfolio, US4 Edit typed data files in src/data and public/images without .astro edits, US5 Deploy static dist/ to any static host and set SITE_URL for canonical/social URLs
- **Requirements:** FR2 Static component architecture, FR3 Local assets and fonts, FR6 Copy fidelity, FR7 Host-agnostic static output + git, FR8 Verification scripts, FR9 Interactions and motion, FR13 SITE_URL default
- **Testing Strategy:** Type checking (data contract seam)
- **Interview Ledger:** L2, L3, L5, L6, L7, L8, L9, L13

## Blocked by
- None - ready to start

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Commands For This Item:** `git rev-parse --abbrev-ref HEAD` | `npm run check` | `npm run build`
- **Approval Gates:** Auth & Security
