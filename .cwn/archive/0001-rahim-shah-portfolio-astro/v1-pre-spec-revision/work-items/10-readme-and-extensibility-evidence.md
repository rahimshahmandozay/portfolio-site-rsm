---
type: Work Item
id: 0001-10
title: "README, editing/SITE_URL/deploy guide, and data-driven link toggle evidence"
parent: ../spec.md
profile: general
architecture_preset: modular
risk_tier: 1
test_scope: auto
area: docs
depends_on:
  - 0001-09
gates:
  - unit-tests
optional_gates:
  - cwn-review
  - cwn-perf
required_agents:
  - testing-expert
covers_ledger:
  - L5
  - L6
  - L7
  - L8
  - L12
  - L13
  - L14
target_files:
  - README.md
  - .env.example
  - src/data/site.ts
  - src/data/projects.ts
  - .cwn/evidence/ac7-data-driven-extensibility.md
cwn_schema: 1
---

## What to build
Document the project and capture the data-driven extensibility evidence.

- **`README.md`**: project overview (static Astro single-page portfolio, no UI framework, host-agnostic `dist/`), requirements (Node >= 20.3; verified on Node 24), install and all commands (`npm install`, `npm run dev`, `npm run build`, `npm run preview`, `npm run check`, `npm run verify`, `npm run test:e2e`; note `npx playwright install chromium` on a fresh machine), repo map, content editing guide for `src/data/site.ts`, `projects.ts`, `testimonials.ts`, and `clients.ts` (how to fill `hero.resumeUrl`, `projects[].liveUrl`, `projects[].caseStudyUrl`, `projects[].comingSoon`, and `socials[].url`; links appear automatically with no `.astro` edits), image locations and how to replace `public/images/agrimate-field.png` and the temporary `public/images/agrimate-phone.png` with originals, `SITE_URL` configuration (`.env.example`, `.env`, default `https://rahimshah.example`, canonical and social URLs update on rebuild), host-agnostic deploy note (upload `dist/` or run `npm run build` on the host; no adapter or deploy config), legacy `index.html` note (untouched reference, not part of the Astro build), and a static-only note (no backend, no forms, no third-party runtime requests).
- **`.env.example`**: keep `SITE_URL=https://your-domain.example` with a short commented explanation.
- **Extensibility evidence capture**: temporarily set a sample `hero.resumeUrl`, one project `liveUrl`, one `caseStudyUrl`, one non-empty `socials[].url`, and flip one project's `comingSoon` to `false` in `src/data/site.ts` / `src/data/projects.ts`; run `npm run build`; confirm in `dist/index.html` that `View resume`, `See live`, `Read case study →`, and the social link now render with `target='_blank'` and `rel='noopener noreferrer'` and the flipped card loses `Coming soon`, with zero `.astro` edits. Then restore the launch data exactly (all optional URLs empty; `comingSoon` false/true/true/false), rebuild, and run `npm run verify` to exit 0. Write the commands, before/after snippets, and results to `.cwn/evidence/ac7-data-driven-extensibility.md`.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements 5-8 and 12-14, Acceptance Criteria AC7/AC9/AC10/AC11, Technical Decisions (Git/Env, SEO, Stack/Build/Tooling), Testing Strategy (data-driven link verification manual seam), Future Inputs.
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L5, L6, L7, L8, L12, L13, L14.
- Repository state after items 01-09: `package.json` scripts, `src/data/*.ts`, `public/images/`, `scripts/verify-dist.mjs`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `.env.example`, `.gitignore`, `index.html`.

## Out of scope
- Changing site behavior, components, copy, or approved data beyond the temporary evidence edit (which must be restored).
- Adding real personal URLs or a production domain; documenting any host-specific adapter, CI pipeline, or new dependency.

## Acceptance criteria
- [x] AC1: `README.md` documents the overview, Node >= 20.3 requirement, install/dev/build/preview/check/verify/test:e2e commands (with the first-run Chromium install note), data editing in all four `src/data/*.ts` files including resume/live/case-study/comingSoon/social URLs, replacing `agrimate-field.png` and `agrimate-phone.png`, `SITE_URL` setup with default `https://rahimshah.example`, host-agnostic `dist/` deployment, the untouched legacy `index.html`, and the static-only note; every command it lists exists in `package.json` or is `npm install` / `npx playwright install chromium`.
- [x] AC2: `.env.example` contains `SITE_URL=https://your-domain.example` with a comment; no `.env` file is tracked (`git check-ignore .env` succeeds), and `.gitignore` still excludes `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`, and `.env`.
- [x] AC3: The data-driven seam is recorded in `.cwn/evidence/ac7-data-driven-extensibility.md`: with only `src/data/site.ts` and `src/data/projects.ts` values changed, `npm run build` emits `View resume`, `See live`, `Read case study →`, the sample social link (all with `target='_blank'` and `rel='noopener noreferrer'`), and removes `Coming soon` from the flipped card, with zero `.astro` file changes.
- [x] AC4: The launch state is restored exactly (no sample URLs remain in `src/data/*.ts`; `comingSoon` is false/true/true/false); `npm run check` exits 0, `npm run build` exits 0, and `npm run verify` exits 0 on the restored launch build.
- [x] AC5: `index.html` at the repo root is unchanged from its original SHA-256 `364a67c2fa272c5fe33aca255880e3a9f9a8be3978fa79ff55de22b6f7fec163` (21,671 bytes) and is not referenced by the Astro build or `dist/`.

## Covers
- **User Stories:** US4 Edit typed data files and images without .astro changes, US5 Deploy static dist/ to any static host and set SITE_URL, US6 Run local verification scripts and inspect saved screenshots
- **Requirements:** FR5 Data-driven links, FR6 Copy fidelity, FR7 Host-agnostic static output + git, FR8 Verification scripts, FR12 Project images, FR13 SITE_URL default, FR14 Empty-link collapse, AC7 Data-driven extensibility, AC9 Git hygiene
- **Testing Strategy:** Data-driven link verification (manual seam), Visual review (human/fresh-review seam)
- **Interview Ledger:** L5, L6, L7, L8, L12, L13, L14

## Blocked by
- 09-playwright-smoke.md

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-review`, `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build` | `npm run verify`
