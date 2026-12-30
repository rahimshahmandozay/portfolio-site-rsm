---
type: Work Item
id: 0001-01
title: "Foundation: variable Inter, Figma tokens, global button/focus CSS, and typed launch data"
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
optional_gates:
  - cwn-perf
required_agents:
  - security-engineer
  - testing-expert
  - frontend-architect
covers_ledger:
  - L2
  - L3
  - L5
  - L6
  - L7
  - L11
  - L13
  - L14
target_files:
  - package.json
  - package-lock.json
  - src/layouts/BaseLayout.astro
  - src/styles/tokens.css
  - src/styles/global.css
  - src/data/site.ts
  - src/data/projects.ts
  - src/data/testimonials.ts
  - src/data/clients.ts
  - src/components/Button.astro
cwn_schema: 1
---

## What to build
Align the existing Astro scaffold with the corrected Spec foundation; keep legacy `index.html` untouched and outside the build.

- `package.json` + lockfile: use `@fontsource-variable/inter` so weights 350/400/500 render from the variable font; remove `@fontsource/inter` if still present. Keep dependencies `astro`, devDependencies `@astrojs/check`, `typescript`, `@playwright/test`, scripts `dev`, `build`, `preview`, `check`, `verify`, `test:e2e`. No UI framework, adapter, animation, carousel, sitemap or other dependency.
- `src/layouts/BaseLayout.astro`: import the local Inter variable font CSS, `tokens.css` and `global.css`; keep `<html lang="en">`, charset, viewport, title/description props and `<body id="top">`. SEO canonical/OG/Twitter tags and favicon belong to item 09.
- `src/styles/tokens.css`: Figma tokens — colors `#D3FF00`, `#141414`, `#1F1F1F`, `#8C8C8C`, `#F4F7F2`, `#FFFFFF`; type scale 72/56/48/32/24/20/16/12 with desktop, <=1024px and <=768px tiers (72->56->36, 56->44->32, 48->40->24, 32->24->20, 24->20->20, 20->18->18, 16 stays 16, 12 stays 12); spacing tokens 10/16/24/32/36/64/section 108 with <=1024 (64->32, 108->80) and <=768 (64->24, 108->58, header 83, button 57) tiers.
- `src/styles/global.css`: reset/base, `.container` (max-width 1440px, side padding 64/32/24px), `.title`, Inter stack using weights 350/400/500, shared `.button` (64px tall desktop, 57px full-width mobile, radius 0, base `border: 2px solid transparent`), `.button--primary` fill `#D3FF00` with `#1F1F1F` label, `.button--secondary` fill `#1F1F1F` with `#FFFFFF` label. On hover-capable devices (`@media (hover: hover)`) the middle becomes transparent and the 2px border equals each button's own fill: primary -> `#D3FF00` border with `#D3FF00` label; secondary -> `#1F1F1F` border with `#FFFFFF` label; no size change. `:focus-visible` outlines (`#D3FF00` on dark surfaces, `#141414` on light), `html { scroll-behavior: smooth; }`, and a `prefers-reduced-motion: reduce` rule disabling transitions, animations and smooth scrolling.
- `src/components/Button.astro`: presentational wrapper supporting primary/secondary button styling and a plain-text (non-anchor) mode for labels without a URL.
- Typed data (exact launch values):
  - `src/data/site.ts`: title, description, lang "en", email "rahimshah.mandozay@gmail.com", availability "Available", nav [Work #work, Testimonials #testimonials, Contact #contact, About #about], headerCta {"Let’s talk →", "#contact"}, bookingUrl "https://calendly.com/rahimshah-mandozay/15-minute-call", hero {tags ["UI UX design", "Product design", "Design system", "UX research"], title "I’m Rahim Shah, I think before design.", text "Think, sketch, and me + AI = extradentary result. Logical right?", primaryCta {"Let’s talk on your project", bookingUrl}, secondaryCta {"View resume", "https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing"}, photoDesktop "/images/hero-rahim-with-shadow.svg", photoMobile "/images/hero-rahim-mobile.svg", photoAlt "Portrait of Rahim Shah in a black T-shirt, looking to the side"}, contact {heading "Contact me", boxTitle "A simple way is to book a call", boxText "In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A short 15 min call, big impact.", cta {"Let’s talk on your project", bookingUrl}, emailPrefix "Or write me at", glow "/images/contact-glow.svg"}, about {experience "2+ years of experience in the industry", name "A 22 years old designer", bio "UI/UX designer since 2024. During my university time, I believed in myself and wanted to be a designer instead of developer. Before becoming designer, I was building mobile apps. Design is a problem-solving skill that’s why I like it..", photo "/images/about-rahim.svg", photoAlt "Rahim Shah in a white T-shirt"}, socials [LinkedIn -> "https://www.linkedin.com/in/rahimshahmandozay", X(Twitter) -> "https://x.com/rsmandozay"].
  - `src/data/projects.ts`: `ProjectType = "case-study" | "coming-soon"`; `Project { id, title, image, imageAlt, type, liveUrl, caseStudyUrl }`; launch entries: (1) id `agrimate-ai`, title "Agrimate AI - AI-powered mobile app to manage crops easier and specific.", image "/images/work-agrimate-ai.svg", descriptive imageAlt, type "case-study", liveUrl "", caseStudyUrl ""; (2) id `pj-distributer`, title "PJ Distributer - Website redesign for higher conversion to make more sales.", image "/images/work-pj-distributer.svg", descriptive imageAlt, type "coming-soon", liveUrl "", caseStudyUrl "". Preserve the "Distributer" spelling.
  - `src/data/testimonials.ts`: `Testimonial { id, title, description, image, imageAlt, flag, name, position }`; 3 verbatim entries from the Spec Content Inventory. Muhammad Nabi: flag 🇹🇷, position "Founder of codewithnabi.dev", image "/images/avatar-muhammad-nabi.svg", imageAlt "Portrait of Muhammad Nabi". Shekiba Naseri: flag 🇦🇫, position "CEO of Talentforge hub", image "", imageAlt "". Rahim Dad Azimi: flag 🇦🇫, position "Content creater at Hoshaan", image "/images/avatar-rahim-dad-azimi.svg", imageAlt "Portrait of Rahim Dad Azimi".
  - `src/data/clients.ts`: 2 entries — Talent Forge (logo "/images/logo-talent-forge.svg", alt "Talent Forge logo", 116x40) and Al Habib Habibi (logo "/images/logo-al-habib-habibi.svg", alt "Al Habib Habibi logo", 161x40).
- Keep `.gitignore`, `.env.example`, `astro.config.mjs` (static output, `SITE_URL` via `loadEnv`, fallback `https://rahimshah.example`, normalized origin without trailing slash) and `tsconfig.json` as specified; fix only if they deviate.

## Required context
- `cwn-spec/0001-rahim-shah-portfolio-astro/spec.md`: Requirements FR3, FR4, FR13, FR15, FR16; Design Tokens & Sizing; Responsive tiers; Data Contracts; Technical Decisions (Architecture & File Layout, Stack/Build/Tooling, Styling).
- `cwn-spec/0001-rahim-shah-portfolio-astro/interview-ledger.md`: L2, L3, L5, L6, L7, L11, L13, L14.
- Existing `package.json`, `astro.config.mjs`, `src/styles/*`, `src/data/*`, `src/layouts/BaseLayout.astro`, `src/components/Button.astro` from the earlier pass.
- User brief for the Inter weights 350/400/500, exact URLs and copy.

## Out of scope
- Section components (items 02-08), SEO tags/favicon/og-image/robots (item 09), `scripts/verify-dist.mjs` (item 10), Playwright suite (item 11), README/evidence (item 12).
- Localizing section image assets into `public/images/` (each consuming item owns its assets).
- Any UI framework, host adapter, deploy config, CI workflow, sitemap package or runtime remote asset/font request.

## Acceptance criteria
- [x] AC1: `package.json` uses `@fontsource-variable/inter` (without `@fontsource/inter`), keeps dependencies `astro`, devDependencies `@astrojs/check`, `typescript`, `@playwright/test`, and scripts `dev`, `build`, `preview`, `check`, `verify`, `test:e2e`; no UI framework, adapter, animation, carousel, sitemap or other dependency is present, and `npm run check` and `npm run build` exit 0.
- [x] AC2: `src/styles/tokens.css` defines the six Figma colors, the type scale and spacing tokens for the desktop, <=1024px and <=768px tiers exactly as listed in the Spec; `src/styles/global.css` defines Inter 350/400/500 usage, `.container`, `.button` with a base `2px solid transparent` border, primary hover (`#D3FF00` border + `#D3FF00` label, transparent middle), secondary hover (`#1F1F1F` border + `#FFFFFF` label, transparent middle), `:focus-visible` rules and a `prefers-reduced-motion: reduce` block disabling transitions/animations/smooth scrolling.
- [x] AC3: `npm run build` emits bundled local Inter variable font files referenced from local CSS, and no file in `dist/` contains `figma.com`, `fonts.googleapis.com` or `fonts.gstatic.com`.
- [x] AC4: `src/data/site.ts`, `projects.ts`, `testimonials.ts` and `clients.ts` type-check under `astro check` and contain the exact launch data: the three supplied external URLs (Calendly, Google Drive, LinkedIn) plus `https://x.com/rsmandozay`; two projects (`agrimate-ai` case-study and `pj-distributer` coming-soon) with both URL fields empty and exact titles; three testimonials with Shekiba Naseri `image: ""`; two client logos; About subheading without a trailing period and bio ending `it..`.
- [x] AC5: `astro.config.mjs` resolves `site` to `https://rahimshah.example` when `SITE_URL` is unset/blank, and to the normalized origin (no trailing slash, no path) when `SITE_URL` is set with or without a trailing slash; output remains `static`.
- [x] AC6: `.gitignore` still excludes `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`, `.env` and `.env.local`; `.env.example` documents `SITE_URL`; legacy `index.html` at repo root is not modified or imported by the build.

## Covers
- **User Stories:** US1 Figma-faithful single-page portfolio, US4 Data-driven content editing and project stacking, US5 Host-agnostic deploy with SITE_URL
- **Requirements:** FR3 Static Astro architecture, FR4 Local assets and fonts, FR13 Link policy, FR15 Copy fidelity, FR16 Responsive scaling
- **Testing Strategy:** Type checking (data contract seam)
- **Interview Ledger:** L2, L3, L5, L6, L7, L11, L13, L14

## Blocked by
- None - ready to start

## Verification plan
- **Architecture Preset:** `modular`
- **Test Scope:** `auto` (only the tests for the files this item changes)
- **After This Item:** None. Only problems this item adds count; do not repair older ones.
- **Once, After The Last Item:** `unit-tests`, `cwn-review`, with `cwn implement finish --spec 0001-rahim-shah-portfolio-astro`. Do not run these for this item.
- **Optional Gates:** `cwn-perf`
- **Commands For This Item:** `npm run check` | `npm run build`
- **Approval Gates:** Auth & Security
