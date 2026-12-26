---
type: Spec
title: Rahim Shah Portfolio (Astro)
spec_id: 0001-rahim-shah-portfolio-astro
profile: general
architecture_preset: modular
stack:
  - Astro (static output, no UI framework)
  - TypeScript (strict)
  - Vanilla CSS (design tokens + component styles)
  - Vanilla JS (mobile menu only)
  - "@fontsource/inter"
  - "@playwright/test"
  - Node.js >= 20.3 (verified locally on Node 24.11.1)
risk_tier: 3
approval_gates:
  - "Auth & Security"
recommended_agents:
  - security-engineer
  - testing-expert
  - frontend-architect
ledger: interview-ledger.md
cwn_schema: 1
---

# Rahim Shah Portfolio (Astro) — Specification

## Problem

Rahim Shah's portfolio currently exists only as a single Figma-exported `index.html` at the repo root. It has
inline CSS, a small inline menu script, **hotlinked `figma.com/api/mcp/asset/...` images and icons**, a runtime
`fonts.googleapis.com` request, placeholder `#` links, and references to `images/agrimate-field.png` and
`images/agrimate-phone.png` that **do not exist** in the repository. It cannot be maintained or deployed as-is.

The real design references are two exported PNGs outside the repo:

- `C:\Users\rahim\Desktop\Portfolio\Portfolio website -desktop.png` (1476×4089)
- `C:\Users\rahim\Desktop\Portfolio\Mobile responsive.png` (390×3384)

The goal is to rebuild the portfolio as a clean, static Astro site with local assets, self-hosted Inter,
data-driven content/links, and local automated verification, while preserving the design and the behavior of
`index.html` where the two references disagree. [L1] [L2] [L3] [L11]

## Proposed Outcome

- `npm run check`, `npm run build`, `npm run verify`, and `npm run test:e2e` all pass locally with zero errors. [L8]
- `dist/` is a self-contained static site: `dist/index.html` plus local `/images/*`, bundled local Inter font
  files, `favicon.svg`, `og-image.png`, and `robots.txt`. Zero requests to `figma.com` or Google Fonts at runtime. [L3] [L7]
- The single page renders all seven sections (Header/Hero, Client logos, Work, Testimonials, Contact, About,
  Footer) matching the visual styling of the reference PNGs, with the resolved content/behavior of `index.html`. [L1] [L11]
- With the launch data (all optional URLs empty), hidden elements collapse cleanly with no dead `#` links and no
  invented labels; filling in URLs in `src/data/*.ts` makes them appear with no `.astro` edits. [L5] [L14]
- Basic SEO metadata is emitted with `SITE_URL`-based canonical/Open Graph URLs (default placeholder
  `https://rahimshah.example`). [L10] [L13]

## User Stories

1. As a visitor, I see a fast, self-contained single-page portfolio (hero, client logos, work, testimonials,
   contact, about, footer) that looks like the Figma design on desktop, tablet, and mobile. [L1] [L11]
2. As a mobile visitor, I can open the section menu, jump to a section, close it with Escape (focus returns to
   the toggle), and never encounter horizontal scrolling. [L8] [L9] [L11]
3. As a visitor, I can contact Rahim through the `mailto:` CTA button or the email address line. [L4]
4. As Rahim, I can edit copy, links, projects, testimonials, and images by editing typed files in `src/data/`
   and dropping files into `public/images/` — without touching `.astro` components. [L2] [L5] [L12] [L14]
5. As Rahim, I can deploy the static `dist/` folder to any static host and set one `SITE_URL` environment
   variable to make canonical/social URLs correct. [L7] [L10] [L13]
6. As a reviewer, I can run local scripts that prove the build is clean (no remote assets, valid local assets,
   correct structure, link visibility, responsive behavior) and inspect saved screenshots. [L8]

## Requirements

### Functional Requirements

1. **Single-page scope** — v1 is one landing page composed of Hero + client logo strip, Work grid (4 project
   cards), Testimonials (3 cards), Contact, About, and Footer, plus the header/nav. No additional pages. [L1]
2. **Static component architecture** — Astro static output (`output: 'static'`), no React/Vue/Svelte or other UI
   framework. Layout `src/layouts/BaseLayout.astro`; one `.astro` component per section in `src/components/`
   (Header, Hero, ClientLogos, Work, Testimonials, Contact, About, Footer; small presentational sub-components
   such as Button/ProjectCard are allowed); `src/pages/index.astro` composes the sections; typed content data
   in `src/data/`; design tokens and global CSS in `src/styles/`. Mobile menu behavior is vanilla JS. [L2]
3. **Local assets and fonts** — Download every Figma-hosted image/icon into `public/images/` (heavy photos may
   be converted to WebP where visual fidelity holds) and self-host Inter (weights 300/400/500/700, e.g. via
   `@fontsource/inter`). The built site must have **zero runtime dependency** on `figma.com` or Google Fonts. [L3]
4. **Contact is mailto-only** — Both the main contact CTA button and the email address line use
   `mailto:rahimshah.mandozay@gmail.com`. No contact form, no booking service, no third-party script. [L4]
5. **Data-driven links** — All optional links live in typed data (`src/data/site.ts`, `src/data/projects.ts`).
   A link renders only when its URL is a non-empty string after trimming; empty URLs render nothing. v1 ships
   with all optional URLs empty (except the `mailto:` contact address and internal `#` anchors), so resume,
   live-project, case-study, LinkedIn and X links are hidden. Adding a URL later must not require component
   changes. Do not render dead placeholder `href` values. [L5]
6. **Copy fidelity** — All visible copy is preserved verbatim from `index.html` (including "extradentary",
   "Content creater at Hoshaan", testimonial wording, and duplicate project entries). The **only** copy/markup
   fix is removing the duplicated 🇹🇷 flag in Muhammad Nabi's name line, leaving exactly one flag per
   testimonial name. Testimonials and marketing copy must not be rewritten without approval. [L6] [L11]
7. **Host-agnostic static output + git** — `npm run build` emits `dist/` with no host-specific adapter or deploy
   config. Initialize a git repository (`main`) with `.gitignore` covering `node_modules/`, `dist/`, `.astro/`
   (plus local test output and `.env`). [L7]
8. **Verification scripts** — Provide `npm run check` (`astro check`), `npm run build`, `npm run verify` (Node
   dist audit, zero extra runtime dependencies), and `npm run test:e2e` (Playwright smoke at 1440, 1024, 390
   widths). All run locally through npm scripts with no CI dependency. [L8]
9. **Interactions and motion** — Preserve existing interactions: smooth scrolling, mobile menu open/close
   animation, menu closes on link click and on Escape with focus returned to the toggle, and
   `prefers-reduced-motion: reduce` disables transitions and smooth scrolling. Add only unobtrusive
   hover/focus-visible feedback on links, buttons, and cards. No scroll-reveal animations and no animation
   libraries. [L9]
10. **SEO basics** — Emit `<title>`, `<meta name="description">`, canonical link from `SITE_URL`, Open Graph
    (`og:type`, `og:title`, `og:description`, `og:url`, `og:image`) and Twitter card tags using a local
    `public/og-image.png` (composed from the hero photo and brand colors), `lang="en"`, a local
    `public/robots.txt` allowing crawling, and a local SVG "R" monogram favicon (`public/favicon.svg`, colors
    `#141414` and `#d3ff00`). No sitemap package. [L10]
11. **Reference precedence** — The two PNGs in `C:\Users\rahim\Desktop\Portfolio` are the **visual styling
    reference** (colors, typography, spacing, visual treatment per section). `index.html` is authoritative for
    **content and behavior**: 4 Work cards in the 2-column grid, mobile hamburger menu with section links at
    the `max-width: 1024px` tier, emoji flags in testimonials (minus the duplicate in L6), and the existing
    1024px and 768px breakpoint tiers. [L11]
12. **Project images** — Extract the 640×640 Agrimate field photo from the desktop reference PNG into
    `public/images/agrimate-field.png` (cards 1 and 4) and use the same extracted image as the temporary
    stand-in for `public/images/agrimate-phone.png` (cards 2 and 3). Both paths stay data-driven in
    `projects.ts` so originals can replace them with no code changes. No broken or remote project image URLs. [L12]
13. **`SITE_URL` default** — No production domain exists yet. `astro.config.mjs` sets `site` from the
    `SITE_URL` environment variable, falling back to the reserved placeholder `https://rahimshah.example`.
    Document the override in `.env.example` and `README.md`. Canonical and Open Graph URLs are **always**
    emitted from the effective site origin; setting `SITE_URL` at deploy time updates them with no code
    change. [L10] [L13]
14. **Empty-link collapse** — When a URL is empty, its element is omitted cleanly: hero shows only the yellow
    "Let's talk on your project" CTA (no "View resume"); Work cards 1 and 4 show image + title only; cards 2
    and 3 show the grey "Coming soon" note; the footer hides the entire "Follow me on" block and shows only
    the right-aligned back-to-top button. Do not invent "Coming soon" labels on cards 1 and 4. Adding URLs in
    `site.ts`/`projects.ts` makes each element reappear and reflow naturally. [L5] [L14]

### Non-Goals / Negative Requirements

- No CMS, no blog, no backend, no auth, no multi-language in v1. [L1]
- No UI framework islands (React/Vue/Svelte/Solid). [L2]
- No hotlinked `figma.com` URLs or Google Fonts requests in the built site. [L3]
- No contact form, no booking/Calendly integration, no third-party form service. [L4]
- No dead placeholder links (`href="#"`) rendered to users. [L5]
- No rewriting of testimonials or marketing copy. [L6]
- No host-specific adapter or deploy configuration (no Netlify/Vercel/Cloudflare/GitHub Pages files). [L7]
- No scroll-reveal animation and no animation libraries. [L9]
- No `@astrojs/sitemap` or other sitemap package. [L10]
- No invented "Coming soon" labels for cards 1 and 4. [L14]
- No broken or remote project image URLs. [L12]

### Content Inventory (verbatim source of truth: `index.html`)

**Header / Nav**
- Status: "Available" with green dot (local SVG icon; separate mobile source ≤768px). [L11]
- Links in order: "Work" → `#work`, "Testimonials" → `#testimonials`, "Contact" → `#contact`,
  "About" → `#about`. CTA: "Let’s talk →" → `#contact`.
- Hamburger toggle (`aria-controls="menu"`, `aria-expanded`) shown at `≤1024px`; menu id `menu`. [L11]

**Hero** (`h1`)
- Tags: "UI UX design", "Product design", "Design system", "UX research" (fading edge strip).
- `h1`: "I’m Rahim Shah, I think before design."
- Text: "Think, sketch, and me + AI = extradentary result. Logical right?"
- Actions: "View resume" (hidden while `resumeUrl` empty — v1 hidden) and "Let’s talk on your project"
  (accent button → `#contact`). Mobile shows only the accent CTA when resume URL is empty. [L5] [L14]
- Photo alt: "Portrait of Rahim Shah in a black T-shirt, looking to the side".

**Client logos**
- Label: "Worked with →". Items in order (5): Talent Forge, Al Habib Habibi, Talent Forge, Al Habib Habibi,
  Talent Forge. Logo alts: "Talent Forge logo", "Al Habib Habibi logo".

**Work** (`#work`)
- `h2`: "My recent showcase". 4 cards in a 2-column grid (1 column ≤768px), in this order:

| # | Image (local) | Image alt | Title | liveUrl | caseStudyUrl | comingSoon |
|---|---|---|---|---|---|---|
| 1 | `/images/agrimate-field.png` | Farmer using the Agrimate AI app in a crop field | Agrimate AI - AI-powered mobile app to manage crops easier and specific. | "" | "" | false |
| 2 | `/images/agrimate-phone.png` | Agrimate AI home screen on a phone | Agrimate AI - AI-powered mobile app to manage crops easier and specific. | "" | "" | true |
| 3 | `/images/agrimate-phone.png` | Agrimate AI home screen on a phone | Agrimate AI - AI-powered mobile app to manage crops easier and specific. | "" | "" | true |
| 4 | `/images/agrimate-field.png` | Farmer using the Agrimate AI app in a crop field | Agrimate AI - AI-powered mobile app to manage crops easier and specific. | "" | "" | false |

- Link row rendering: `liveUrl` non-empty → "See live" link; `caseStudyUrl` non-empty → "Read case study →"
  link; `comingSoon: true` → grey "Coming soon" text. v1 launch state therefore shows no link row on cards
  1 and 4, and only the "Coming soon" note on cards 2 and 3. [L5] [L14]

**Testimonials** (`#testimonials`)
- `h2`: "People interested in my work". 3 cards:

| # | Flag | Name | Role | Heading | Quote |
|---|---|---|---|---|---|
| 1 | 🇹🇷 | Muhammad Nabi | Founder of codewithnabi.dev | “Impressed by his work!” | “Rahim Shah has a different way of looking at design. He always focus on how things work. He is very attention to detail. I enjoy working with him as he pays attention to the details.” |
| 2 | 🇦🇫 | Shekiba Naseri | CEO of Talentforge hub | “Easy to work with!” | “What I appreciate about him is how he understands an idea and turns it into something clear. He listens, asks the right questions, and brings logical solutions to the table.” |
| 3 | 🇦🇫 | Rahim Dad Azimi | Content creater at Hoshaan | “My honest thought” | “Working with Rahim Shah has been a great experience. He has a good eye for details and simple way of solving problems. Pushing every pixel by logic is what he does.” |

- Avatar images (local) with alts "Portrait of Muhammad Nabi", "Portrait of Shekiba Naseri", "Portrait of Rahim Dad Azimi".
- Name line = single flag followed by name: "🇹🇷 Muhammad Nabi", "🇦🇫 Shekiba Naseri", "🇦🇫 Rahim Dad Azimi".
  Exactly one 🇹🇷 in the built page. [L6] [L11]

**Contact** (`#contact`)
- `h2`: "Contact me".
- Card heading: "A simple way is to book a call".
- Card text (hidden on mobile per existing CSS): "In this call, we will discuss on how some small fixes and
  tweaks could make a big impact on your product. A short 15 min call, big impact."
- CTA button: "Let’s talk on your project" → `mailto:rahimshah.mandozay@gmail.com`.
- Email line: "Or write me at" + link `rahimshah.mandozay@gmail.com` → `mailto:rahimshah.mandozay@gmail.com`. [L4]
- Decorative glow image (local; separate desktop/mobile `<source>`), `alt=""` and `aria-hidden="true"`.

**About** (`#about`)
- `h2`: "More about me".
- Subheading: "2+ years of experience in the industry".
- Photo alt: "Rahim Shah in a white T-shirt" (local asset).
- Name: "A 22 years old designer".
- Bio: "UI/UX designer since 2024. During my university time, I believed in myself and wanted to be a designer
  instead of developer. Before becoming designer, I was building mobile apps. Design is a problem-solving skill
  that’s why I like it.." (double period preserved).

**Footer**
- Label "Follow me on" with links "LinkedIn" and "X(Twitter)" (`href` from `socials[].url`, currently ""):
  when no social URL is set, hide the whole block (label + links). [L5] [L14]
- Back-to-top anchor: `href="#top"`, `aria-label="Back to top"`, local up-arrow icon (desktop/mobile sources);
  body (or top-level wrapper) carries `id="top"`.

### Data Contracts (`src/data/`)

```ts
// src/data/site.ts
export interface NavLink { label: string; href: string }
export interface SocialLink { label: string; url: string }

export const site = {
  title: "Rahim Shah – UI/UX Designer",
  description: string,             // concise SEO description derived from the page purpose
  lang: "en",
  email: "rahimshah.mandozay@gmail.com",
  availability: "Available",
  nav: NavLink[],                  // Work, Testimonials, Contact, About
  hero: {
    tags: string[],
    title: string,
    text: string,
    primaryCta: { label: string; href: "#contact" },
    resumeUrl: "",                 // empty in v1 -> button hidden
    photo: string, photoAlt: string,
  },
  socials: SocialLink[],           // [{ label: "LinkedIn", url: "" }, { label: "X(Twitter)", url: "" }]
  about: { photo: string, photoAlt: string },
} as const;

// src/data/projects.ts
export interface Project {
  id: string;
  title: string;
  image: string;                   // e.g. "/images/agrimate-field.png"
  imageAlt: string;
  liveUrl: string;                 // "" -> hidden
  caseStudyUrl: string;            // "" -> hidden
  comingSoon: boolean;
}
export const projects: Project[];

// src/data/testimonials.ts
export interface Testimonial {
  id: string;
  quoteTitle: string;
  quote: string;
  name: string;
  role: string;
  flag: string;                    // emoji
  avatar: string;
  avatarAlt: string;
}
export const testimonials: Testimonial[];

// src/data/clients.ts
export interface ClientLogo { name: string; logo: string; alt: string; wide?: boolean }
export const clients: ClientLogo[]; // 5 entries: Talent Forge, Al Habib Habibi, Talent Forge, Al Habib Habibi, Talent Forge
```

- All URL checks trim whitespace: `url.trim().length > 0` gates rendering. [L5]
- Optional links use plain `<a>` elements; when external URLs are later added with `target="_blank"`, include
  `rel="noopener noreferrer"`. In v1, internal anchors and `mailto:` are the only rendered links. [L5] [L14]

### Asset Manifest (local files under `public/`)

| Local file | Source |
|---|---|
| `images/hero-rahim.(webp\|png)` | Figma hero portrait URL in `index.html`; WebP allowed if fidelity holds [L3] |
| `images/about-rahim.(webp\|png)` | Figma about portrait URL in `index.html` |
| `images/avatar-muhammad-nabi.(webp\|png)` | Figma avatar URL #1 in `index.html` |
| `images/avatar-shekiba-naseri.(webp\|png)` | Figma avatar URL #2 in `index.html` |
| `images/avatar-rahim-dad-azimi.(webp\|png)` | Figma avatar URL #3 in `index.html` |
| `images/logo-talent-forge.png` | Figma logo URL (`ebed14ded2a324af.png`) in `index.html` |
| `images/logo-al-habib-habibi.png` | Figma logo URL (`9dbb11f28940a9bf.png`) in `index.html` |
| `images/status-dot.svg`, `images/status-dot-mobile.svg` | Figma nav dot SVGs in `index.html` |
| `images/contact-glow.svg`, `images/contact-glow-mobile.svg` | Figma glow SVGs in `index.html` |
| `images/arrow-up.svg`, `images/arrow-up-mobile.svg` | Figma footer arrow SVGs in `index.html` |
| `images/agrimate-field.png` | 640×640 crop of card image from `Portfolio website -desktop.png` [L12] |
| `images/agrimate-phone.png` | Temporary copy of `agrimate-field.png` until original is provided [L12] |
| `favicon.svg` | New SVG "R" monogram; dark `#141414` + accent `#d3ff00` [L10] |
| `og-image.png` | New 1200×630 social image composed from hero photo + brand colors [L10] |
| `robots.txt` | `User-agent: *` / `Allow: /` [L10] |

- Figma URLs are used **only at implementation time** to download assets into the repo; the built HTML/CSS/JS
  must never reference `figma.com` or Google Fonts. [L3]
- Font files for Inter 300/400/500/700 are bundled locally (e.g. `@fontsource/inter` imports) and emitted under
  `dist/`; no `<link>` to `fonts.googleapis.com` or `fonts.gstatic.com`. [L3]
- Inter is the only webfont; fallback stack stays `Inter, system-ui, sans-serif`.

### Edge Cases & Failure Modes

- **All optional URLs empty (launch state)** — hero shows only the accent CTA; cards 1 & 4 show image + title;
  cards 2 & 3 add the "Coming soon" note; footer hides the entire "Follow me on" block and right-aligns the
  back-to-top button; no empty link rows or orphan headings remain. [L5] [L14]
- **Partially filled URLs later** — only the populated links render (e.g. a `liveUrl` shows "See live" alone;
  `caseStudyUrl` shows "Read case study →" alone). No component changes required. [L5]
- **Whitespace-only URL** — treated as empty and hidden. [L5]
- **SITE_URL unset** — build still succeeds with `https://rahimshah.example`; canonical/OG URLs remain
  absolute and well-formed. [L13]
- **SITE_URL set with trailing slash** — URL resolution must not produce double slashes in canonical/OG URLs.
  [L13]
- **JavaScript disabled** — page content, links, and desktop navigation remain usable; the mobile menu simply
  does not open (documented limitation of the vanilla-JS menu). [L2] [L9]
- **Missing asset** — build/verify fails loudly via the dist audit (local reference not found in `dist/`). [L8]
- **Reduced motion** — with `prefers-reduced-motion: reduce`, transitions and smooth scrolling are disabled;
  menu still opens/closes instantly. [L9]
- **Narrow viewports (390px)** — no horizontal overflow of the page; testimonials scroll horizontally inside
  their own strip; logo strip overflows inside its clipped container only. [L8] [L11]

### Security & Trust Boundaries (Auth & Security gate)

- The site is fully static: no authentication, authorization, sessions, database, server runtime, forms, or
  user-submitted input; there is nothing to persist or validate at runtime. [L1] [L4]
- No secrets or API keys are introduced. `SITE_URL` is a public origin value, documented in `.env.example`;
  `.env` files and test artifacts are git-ignored. [L7] [L13]
- No third-party runtime requests (no Figma, Google Fonts, analytics, or embedded widgets), so there is no
  third-party script or data-leak surface in the browser. [L3] [L4]
- Outbound contact is limited to the `mailto:` links for `rahimshah.mandozay@gmail.com`. [L4]
- Future external links added via data should open safely (`rel="noopener noreferrer"` when using a new tab). [L5]
- Approval gate "Auth & Security" is satisfied when human review confirms: no secrets in the diff, no remote
  runtime dependencies, `mailto:` link correctness, and `.gitignore` coverage. [L7] [L8]

## Technical Decisions

### Architecture & File Layout (`modular`) [L2]

```text
/
├─ astro.config.mjs          # output: 'static'; site from SITE_URL via Vite loadEnv, fallback placeholder [L7][L13]
├─ package.json              # scripts: dev, build, preview, check, verify, test:e2e
├─ tsconfig.json             # extends astro/tsconfigs/strict
├─ playwright.config.ts      # Chromium; webServer builds + previews on 127.0.0.1:4321
├─ .env.example              # SITE_URL=https://your-domain.example
├─ .gitignore                # node_modules/, dist/, .astro/, test-results/, playwright-report/, .env
├─ README.md
├─ index.html                # untouched legacy reference at repo root; NOT part of the Astro build
├─ public/
│  ├─ favicon.svg
│  ├─ og-image.png
│  ├─ robots.txt
│  └─ images/…               # all localized assets from the manifest above
├─ scripts/
│  └─ verify-dist.mjs        # Node dist audit (zero extra dependencies)
├─ src/
│  ├─ layouts/BaseLayout.astro   # html lang, head SEO/meta, fonts, favicon, global CSS, slot
│  ├─ pages/index.astro          # composes Header, Hero, ClientLogos, Work, Testimonials, Contact, About, Footer
│  ├─ components/
│  │  ├─ Header.astro            # status, nav links, hamburger toggle + menu, CTA; vanilla JS menu
│  │  ├─ Hero.astro
│  │  ├─ ClientLogos.astro
│  │  ├─ Work.astro / ProjectCard.astro
│  │  ├─ Testimonials.astro
│  │  ├─ Contact.astro
│  │  ├─ About.astro
│  │  ├─ Footer.astro
│  │  └─ Button.astro
│  ├─ data/{site,projects,testimonials,clients}.ts
│  └─ styles/{tokens.css,global.css}
├─ tests/
│  └─ e2e/smoke.spec.ts
└─ cwn-spec/0001-rahim-shah-portfolio-astro/…
```

- Existing `index.html` stays untouched as a reference artifact. [L1] [L11]
- `src/pages/index.astro` renders `<BaseLayout>` → `<Header />` → `<main>` sections → `<Footer />`, with
  `body id="top"` so the back-to-top anchor resolves. [L2]
- Section components are pure presentation over typed data files; no fetching, no runtime data layer. [L2]

### Stack, Build & Tooling

- Astro (latest stable at implementation time) with `output: 'static'`, no adapters, no UI framework
  integrations. [L2] [L7]
- Dependencies: `astro`, `@fontsource/inter`; devDependencies: `@astrojs/check`, `typescript`, `@playwright/test`.
  No animation, sitemap, CSS framework, or UI libraries. [L2] [L3] [L9] [L10]
- TypeScript strict mode; data modules export typed interfaces so `astro check` catches content-shape errors. [L2] [L8]
- `astro.config.mjs` reads `SITE_URL` through Vite `loadEnv` (so `.env` and process env both work) and falls
  back to `https://rahimshah.example`; `site` is always a valid absolute origin. [L7] [L10] [L13]
- Package scripts: `dev` (`astro dev`), `build` (`astro build`), `preview` (`astro preview`), `check`
  (`astro check`), `verify` (`node scripts/verify-dist.mjs`), `test:e2e` (`playwright test`, with Playwright
  `webServer` running a fresh build + preview). [L7] [L8]

### Styling, Layout & Motion

- `src/styles/tokens.css` carries the existing design tokens from `index.html`: colors `#141414`, `#1f1f1f`,
  `#8c8c8c`, `#fff`, `#d3ff00`, `#f4f7f2`; type scale 72/56/48/32/24/20/16/12; spacing tokens; breakpoint
  overrides at `1024px` and `768px` as in `index.html`. [L11]
- `src/styles/global.css` carries reset/base styles, `.container`, `.title`, shared button styles; section
  CSS lives in component `<style>` blocks (Astro scoped). Layout, spacing, typography, and imagery follow the
  reference PNGs at desktop (1476px design width) and mobile (390px), with the 1024/768 tiers from
  `index.html` for intermediate widths. [L11]
- Intentional visual deviations from the PNGs, because `index.html` governs content/behavior:
  4 Work cards in a 2×2 grid instead of 2; hamburger toggle visible at ≤1024px; emoji flags; empty-link
  collapse; temporary duplicate project image. [L11] [L12] [L14]
- Hover/focus-visible feedback only: visible focus ring with adequate contrast on both dark and light surfaces
  (`:focus-visible`), subtle hover changes on links/buttons/cards. No scroll-reveal, no animation libraries. [L9]
- `@media (prefers-reduced-motion: reduce)` disables transitions/smooth scroll globally (as in `index.html`). [L9]
- Mobile menu behavior (vanilla JS in `Header.astro`): toggle flips `aria-expanded` and toggles
  `.nav__menu--open`; link click closes; `Escape` closes and returns focus to the toggle; `aria-controls="menu"`
  matches the menu container id. [L2] [L8] [L9] [L11]

### SEO & Metadata Implementation

- `BaseLayout.astro` props: `title`, `description` (defaults from `site.ts`). Emits charset, viewport,
  `<title>`, `<meta name="description">`, `<link rel="canonical" href={new URL(Astro.url.pathname, Astro.site)}>`,
  `og:type=website`, `og:title`, `og:description`, `og:url`, `og:image` (`new URL('/og-image.png', Astro.site)`),
  `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`,
  `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`, `<html lang="en">`. [L10] [L13]
- `public/og-image.png` (1200×630) is generated at implementation time from the local hero portrait + brand
  colors (`#141414`, `#d3ff00`) and committed; `public/favicon.svg` is a simple "R" monogram in the same colors. [L10]
- No `@astrojs/sitemap`; `robots.txt` is a static `Allow: /` file. [L10]

### Git, Environment & Deploy

- `git init -b main`; `.gitignore`: `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`,
  `.env`, `.env.local` (plus OS junk if desired). `.env.example` documents `SITE_URL`. [L7] [L13]
- No host config files, adapters, or CI workflows. Any static host can serve `dist/`. [L7]
- README covers: project overview, requirements (Node ≥ 20.3), install/dev/build/verify/test commands, where
  content and URLs live (`src/data/*`), how to fill links/resume/socials, where images live and how to replace
  `agrimate-phone.png`/`agrimate-field.png` with originals, `SITE_URL` setup, and the deploy note ("upload
  `dist/` or run `npm run build` on your host"). [L5] [L7] [L12] [L13]

### Risk, Approval & Review

- Risk tier: **3 (Comprehensive)** per the ledger. Approval gate: **Auth & Security** (human approval required
  after review confirms the security boundary section). [L7] [L8]
- Recommended minimal specialist lenses: `security-engineer` (secret/remote-runtime review) and
  `testing-expert` (test seams, Playwright smoke, dist audit), plus `frontend-architect` for the Astro
  component structure and responsive fidelity. [L2] [L8]
- Independent fresh-context verification (`cwn-verify`) is required for Tier 3 before completion. [L8]

## Testing Strategy

### Test Seams

- **Dist audit (primary automated seam)** — `scripts/verify-dist.mjs` inspects `dist/` after `npm run build`
  using Node built-ins only. It is the deterministic gate for asset locality, structure, copy invariants, link
  visibility, and SEO tags. [L8] [L10] [L13]
- **Playwright smoke (behavioral seam)** — `tests/e2e/smoke.spec.ts` runs against `astro preview` of a fresh
  build at viewports 1440×900, 1024×768, and 390×844; it verifies visibility, menu interactions, anchor
  targets, overflow, console/network failures, and saves full-page screenshots. [L8] [L9] [L11]
- **Type checking (data contract seam)** — `astro check` validates `.astro` components and typed data files
  (`site.ts`, `projects.ts`, `testimonials.ts`, `clients.ts`) with strict TypeScript. [L2] [L8]
- **Data-driven link verification (manual seam during implementation)** — temporarily set sample URLs in
  `site.ts`/`projects.ts`, run `npm run build && npm run verify` (or inspect `dist/index.html`) to confirm
  resume/live/case-study/social links render, then restore empty URLs; evidence captured for the final report. [L5] [L14]
- **Visual review (human/fresh-review seam)** — compare Playwright full-page screenshots at desktop and
  mobile against `Portfolio website -desktop.png` / `Mobile responsive.png`, allowing only the documented
  deviations (4 cards, hamburger, emoji flags, hidden links, temporary project image). [L11] [L12] [L14]

### `npm run verify` — Dist Audit Checks (`scripts/verify-dist.mjs`)

Fails with non-zero exit code and a clear list of violations if any check fails:

1. `dist/index.html`, `dist/robots.txt`, `dist/favicon.svg`, `dist/og-image.png` exist. [L7] [L10]
2. No file in `dist/` (`.html`, `.css`, `.js`) contains `figma.com`, `fonts.googleapis.com`, or
   `fonts.gstatic.com`. [L3]
3. Every local `src`/`href`/`srcset` asset reference in `dist/index.html` (and CSS `url(...)`) resolves to an
   existing file under `dist/` (ignoring `#fragment`, `mailto:`, and external URLs). [L8]
4. No external stylesheet/script/font `<link>`/`<script src>` to `http(s)://` hosts in `dist/index.html`. [L3]
5. Exactly one `<h1>`; its text contains "I’m Rahim Shah, I think before design." [L1] [L8]
6. Every `<img>` has an `alt` attribute; content images have non-empty `alt`; decorative glow has `alt=""`
   and `aria-hidden="true"`. [L8]
7. Section anchors exist: `id="work"`, `id="testimonials"`, `id="contact"`, `id="about"`, `id="top"`; nav links
   target them (`href="#work"`, `#testimonials`, `#contact`, `#about`); back-to-top has `href="#top"` and an
   accessible name "Back to top". [L8] [L11]
8. Content structure: 4 elements with `data-project-card`; 3 with `data-testimonial`; exactly 2 elements with
   `data-coming-soon` ("Coming soon"); logo strip renders 5 logo items; client label "Worked with →" present. [L1] [L6] [L11]
9. Copy invariants present verbatim: "Think, sketch, and me + AI = extradentary result. Logical right?",
   "Content creater at Hoshaan", "A 22 years old designer", "A simple way is to book a call",
   "In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A
   short 15 min call, big impact.". [L6]
10. Flag fix: the built HTML contains `🇹🇷` exactly once and `🇦🇫` exactly twice; `🇹🇷 Muhammad Nabi` appears as
    a single name line (normalized whitespace). [L6] [L11]
11. Contact: `mailto:rahimshah.mandozay@gmail.com` appears at least twice (contact CTA button + email line);
    no `<form>` elements exist. [L4]
12. Launch-state link hiding: no `href="#"`; the strings "View resume", "See live", "Read case study", "Follow
    me on", "LinkedIn", "X(Twitter)" do not appear in `dist/index.html`; card 1 and card 4 regions contain no
    link row; cards 2 and 3 contain no "See live". [L5] [L14]
13. SEO: non-empty `<title>` and `<meta name="description">`; `<html lang="en">`; canonical, `og:title`,
    `og:description`, `og:url`, `og:image`, `twitter:card`, `twitter:title`, `twitter:description`,
    `twitter:image` present; canonical and `og:url` equal the effective `SITE_URL` origin (`process.env` read
    by the script) + `/` (default `https://rahimshah.example/`); `og:image`/`twitter:image` are absolute URLs
    under that origin ending in `/og-image.png`; favicon link points to `/favicon.svg`. [L10] [L13]
14. Local font evidence: `dist/` contains bundled `.woff2` (or `.woff`) font files referenced from local CSS;
    no Google Fonts host strings. [L3]

### `npm run test:e2e` — Playwright Smoke Scenarios

Config: `playwright.config.ts` with Chromium, `webServer` = fresh `npm run build && npm run preview` on
`127.0.0.1:4321`, `reuseExistingServer: true`, screenshots saved full-page to
`test-results/screenshots/{desktop-1440,tablet-1024,mobile-390}.png`. [L8]

For **every viewport** (1440×900, 1024×768, 390×844):

- Page loads with no console errors and no failed network requests (status ≥ 400 or request failures); all
  fonts/images come from the same origin as the page. [L3] [L8]
- No horizontal page overflow: `document.documentElement.scrollWidth <= window.innerWidth`. [L8]
- Hero `h1` is visible with the expected text; `#work`, `#testimonials`, `#contact`, `#about` exist, and each
  scrolls into view when its nav/anchor is activated. [L8] [L11]
- 4 project cards and 3 testimonial cards are present; "Coming soon" appears on exactly 2 cards; card 1 has no
  live/case-study links; no "View resume", "See live", "Read case study →", "Follow me on", "LinkedIn",
  "X(Twitter)" text is visible/attached. [L5] [L6] [L14]
- Both `mailto:` links exist with `href="mailto:rahimshah.mandozay@gmail.com"`. [L4]
- Saved full-page screenshot exists for human visual comparison. [L8]

Viewport-specific:

- **1440 (desktop)**: nav links Work/Testimonials/Contact/About are visible with correct `href`s; hamburger
  toggle is hidden; clicking "Work" puts `#work` in the viewport. [L11]
- **1024 and 390 (hamburger tiers)**: toggle is visible with `aria-expanded="false"` and
  `aria-controls="menu"`; menu links are not visible initially. Clicking the toggle sets `aria-expanded="true"`
  and shows the menu links; clicking a menu link closes the menu (`aria-expanded="false"`) and reaches its
  section target. Reopening and pressing `Escape` closes the menu and returns focus to the toggle. [L8] [L9] [L11]
- **390 (mobile)**: accent hero CTA "Let’s talk on your project" is visible; "View resume" is absent; Work
  cards stack in one column; testimonials show one card per snap width in a horizontally scrollable strip
  without causing page-level overflow. [L5] [L11] [L14]

### Acceptance Criteria

- **AC1 — Build & scripts**: `npm run check` exits 0 with zero errors; `npm run build` exits 0 and emits
  `dist/index.html`; `npm run verify` exits 0; `npm run test:e2e` exits 0. [L8]
- **AC2 — Structure & copy**: one `<h1>`; sections `work`, `testimonials`, `contact`, `about`; 4 project cards,
  3 testimonials, 2 "Coming soon" notes; all copy invariants pass; exactly one 🇹🇷 flag in the Muhammad Nabi
  line. [L1] [L6] [L11]
- **AC3 — Self-contained assets**: zero occurrences of `figma.com`, `fonts.googleapis.com`, or
  `fonts.gstatic.com` in `dist/`; all local asset references resolve; bundled local Inter font files exist. [L3] [L8]
- **AC4 — Link behavior**: `mailto:` links present ≥2; launch-state hiding checks pass; no `href="#"`; no
  invented labels; no `<form>`. [L4] [L5] [L14]
- **AC5 — Responsive & menu**: Playwright scenarios for 1440/1024/390 pass (visibility, hamburger open/close,
  Escape + focus return, anchor targets, zero horizontal overflow); 3 screenshots saved. [L8] [L9] [L11]
- **AC6 — SEO**: title, description, canonical, OG/Twitter tags, local `og-image.png`, `favicon.svg`,
  `robots.txt`, and `lang="en"` verified; `SITE_URL` env override changes canonical/OG origin on rebuild, and
  default output uses `https://rahimshah.example`. [L10] [L13]
- **AC7 — Data-driven extensibility**: temporarily filling `resumeUrl`, a `liveUrl`, a `caseStudyUrl`, one
  social URL, and a project `comingSoon: false` makes the matching elements appear after rebuild with no
  `.astro` edits (then restored to empty launch state); recorded as implementation evidence. [L5] [L12] [L14]
- **AC8 — Interaction & accessibility basics**: keyboard focus-visible styles exist on links/buttons/cards;
  Escape returns focus to toggle; `prefers-reduced-motion` disables transitions/smooth scroll; all `<img>` have
  alt attributes; one `<h1>`; header/nav/main/footer landmarks exist. [L8] [L9]
- **AC9 — Git hygiene**: git repo initialized on `main`; `.gitignore` excludes `node_modules/`, `dist/`,
  `.astro/`, test artifacts, and `.env`; `.env.example` and `README.md` document `SITE_URL`, content editing,
  asset replacement, and verification commands. [L7] [L13]
- **AC10 — Visual fidelity**: saved screenshots reviewed against both reference PNGs at desktop and mobile;
  only the documented deviations differ (4-card grid, hamburger on mobile, emoji flags, hidden empty-URL
  links, temporary duplicate project image). [L11] [L12] [L14]
- **AC11 — Security boundary**: fresh review confirms no secrets, no remote runtime dependencies, no forms,
  correct `mailto:` address, and `.gitignore` coverage; human approval recorded for the Auth & Security gate. [L4] [L7]

### Required Verification Gates (Tier 3 — Comprehensive)

- **`static_and_unit_tests` (REQUIRED)**: `npm run check` && `npm run build` && `npm run verify` && `npm run test:e2e`
  — covers type-checking, build, dist audit, and Playwright smoke (viewports 1440/1024/390). [L8]
- **`security_diff_scan` (REQUIRED)**: `cwn review --repo . --base main --head HEAD --json` — deterministic
  secret/injection/weakened-test diff scan once the repo has git history. [L7] [L8]
- **`independent_fresh_review` (REQUIRED)**: fresh-context verification with saved evidence (command output,
  audit summary, screenshots + comparison notes against reference PNGs). [L8] [L11]
- **`human_approval_gate` (REQUIRED)**: mandatory explicit human approval for the Auth & Security gate before
  completion. [L7] [L8]
- **Not applicable**: `architecture_check` (non-Flutter; architecture verified structurally by review),
  `database_migration_and_rls` (no database), `performance_regression` (no performance hot path; static
  assets only). [L1] [L2]
- Project memory note: `cwn plan` reported 0 verified memory entries / 0 retro lessons at planning time (greenfield). [L8]

## Open Questions

None. All 14 interview decisions (L1–L14) are current, with zero deferred records and zero contradictions.

## Future Inputs (Non-Blocking, No Code Changes Needed)

- Real URLs for: resume (`hero.resumeUrl`), LinkedIn and X(Twitter) (`socials[].url`), project live/case-study
  links (`projects[].liveUrl`, `caseStudyUrl`), and `comingSoon` flags. [L5]
- Original 1×/2× exports for `agrimate-field.png` and `agrimate-phone.png` to replace the screenshot extract and
  temporary stand-in. [L12]
- Production domain to set as `SITE_URL` at deploy time (replaces `https://rahimshah.example`). [L13]
- Optional later copy cleanups ("extradentary", "Content creater", testimonial wording, duplicate project
  entries, double period) — only with explicit approval. [L6]
