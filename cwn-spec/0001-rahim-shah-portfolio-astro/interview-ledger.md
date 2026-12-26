---
type: Interview Ledger
parent: spec.md
spec_id: 0001-rahim-shah-portfolio-astro
title: Rahim Shah Portfolio (Astro)
profile: general
architecture_preset: modular
risk_tier: 3
created_at: "2026-12-26T17:20:10.194Z"
updated_at: "2026-12-26T17:48:52.408Z"
cwn_schema: 1
---

## Records

### L1
- **Status:** current
- **Question:** What should the first version of the Astro site contain?
- **Recommended Answer:** A. Single-page portfolio matching index.html sections
- **Answer:** A. Single-page portfolio matching index.html sections
- **Decision:** v1 is a single-page portfolio with Hero, client logos, Work grid (4 project cards), Testimonials (3), Contact, About, and Footer, matching index.html content and design.
- **Constraints:**
  - Single landing page
- **Negative Requirements:**
  - No CMS, no blog, no backend or auth, no multi-language in v1

### L2
- **Status:** current
- **Question:** How should the Astro codebase be structured?
- **Recommended Answer:** A. Component-based Astro, static site
- **Answer:** A. Component-based Astro, static site
- **Decision:** Use Astro static output with no UI framework. Organize as src/layouts/BaseLayout.astro, one .astro component per section under src/components/, src/pages/index.astro composing sections, typed content data under src/data/, and design tokens/global CSS under src/styles/. Keep mobile menu as vanilla JS. Architecture preset remains modular.
- **Constraints:**
  - Static output, no React/Vue/Svelte
  - Astro components + typed TS data files + vanilla JS mobile menu
- **Negative Requirements:**
  - No UI framework islands

### L3
- **Status:** current
- **Question:** How should images and fonts be handled in the Astro build?
- **Recommended Answer:** A. Localize everything
- **Answer:** A. Localize everything
- **Decision:** Download all Figma-hosted images, logos, and icons into public/images (optimize heavy photos to WebP where fidelity holds), and self-host the Inter font (e.g. @fontsource/inter or local woff2). Built site has zero runtime dependency on figma.com or Google Fonts.
- **Constraints:**
  - All assets served from the site origin
- **Negative Requirements:**
  - No hotlinked figma.com asset URLs at runtime
  - No Google Fonts runtime requests

### L4
- **Status:** current
- **Question:** How should contact work in v1?
- **Recommended Answer:** A. Mailto only
- **Answer:** A. Mailto only
- **Decision:** Contact uses mailto:rahimshah.mandozay@gmail.com on both the main Let us talk button and the email address line. No contact form, no third-party booking service, no backend in v1.
- **Negative Requirements:**
  - No contact form or third-party booking integration in v1

### L5
- **Status:** current
- **Question:** How should placeholder links (View resume, See live, Read case study, LinkedIn, X) be handled?
- **Recommended Answer:** A. Use real URLs where provided; hide links with no URL yet
- **Answer:** A. Use real URLs where provided; hide links with no URL yet
- **Decision:** Store all links in typed data files (src/data/site.ts and src/data/projects.ts). Render each link only when its URL is non-empty. Since no real URLs were supplied yet, build v1 with those links hidden; resume button hides, project cards show title/Coming soon only, footer shows only socials with URLs. Filling in URLs later must not require component changes.
- **Constraints:**
  - Link visibility is data-driven from site.ts/projects.ts
- **Negative Requirements:**
  - Do not render dead placeholder href values

### L6
- **Status:** current
- **Question:** How should v1 treat copy and content anomalies?
- **Recommended Answer:** A. Preserve copy verbatim; remove the duplicated flag emoji only
- **Answer:** A. Preserve copy verbatim; remove the duplicated flag emoji only
- **Decision:** Preserve all portfolio copy verbatim from index.html including testimonials and duplicate Work cards. Only fix the duplicated Turkey flag emoji in Muhammad Nabi name line. Keep duplicate project cards as data in projects.ts so they can be swapped without component changes.
- **Constraints:**
  - Copy fidelity matches Figma/reference page
- **Negative Requirements:**
  - Do not rewrite testimonials or marketing copy without approval

### L7
- **Status:** current
- **Question:** Where will the site be deployed and how should deploy config be handled?
- **Recommended Answer:** A. Host-agnostic static build for now
- **Answer:** A. Host-agnostic static build for now
- **Decision:** Build host-agnostic static output to dist/ with no host-specific adapter or deploy config. Keep site URL configurable via SITE_URL env with safe default. Initialize a git repository with .gitignore covering node_modules, dist, and .astro.
- **Constraints:**
  - Static dist/ output runs on any static host
- **Negative Requirements:**
  - No host-specific adapter or deploy configuration in v1

### L8
- **Status:** current
- **Question:** What verification and test seams should ship with the repo?
- **Recommended Answer:** A. Build + type-check + automated smoke checks
- **Answer:** A. Build + type-check + automated smoke checks
- **Decision:** Ship npm run check (astro check), npm run build, npm run verify (Node script auditing dist for no figma.com or fonts.googleapis.com references, existing local assets, one h1, image alt text, mailto links, absent hidden links), and npm run test:e2e (Playwright smoke at 1440, 1024, 390 widths: mobile menu click/Escape/focus, anchor targets, no horizontal overflow, section visibility, screenshots).
- **Constraints:**
  - Verification runs locally via npm scripts with no CI dependency

### L9
- **Status:** current
- **Question:** What should the interaction and motion scope be?
- **Recommended Answer:** A. Parity + accessible micro-feedback
- **Answer:** A. Parity + accessible micro-feedback
- **Decision:** Keep the existing interactions and motion (smooth scroll, mobile menu open/close, reduced-motion handling). Add only unobtrusive hover and focus-visible states on links, buttons, and cards. No scroll-reveal animations and no animation libraries.
- **Constraints:**
  - prefers-reduced-motion disables transitions
- **Negative Requirements:**
  - No scroll-reveal or animation libraries

### L10
- **Status:** current
- **Question:** What SEO basics and favicon should v1 include?
- **Recommended Answer:** A. Solid basics, no extra packages
- **Answer:** A. Solid basics, no extra packages
- **Decision:** Include title, meta description, canonical link from SITE_URL, Open Graph and Twitter card tags with a local og-image composed from existing hero photo and brand colors, lang=en, robots.txt, and a simple SVG R monogram favicon in brand colors (#141414 and #d3ff00). No sitemap package.
- **Constraints:**
  - All social preview and icon assets are local files

### L11
- **Status:** current
- **Question:** Which reference is authoritative for visuals, content, and behavior?
- **Recommended Answer:** C. Screenshots for visuals only, index.html for behavior/content
- **Answer:** C. Screenshots for visuals only, index.html for behavior/content
- **Decision:** Use the two design screenshots in C:\Users\rahim\Desktop\Portfolio as the visual styling reference (colors, typography, spacing, visual treatment per section). Use index.html for content and behavior: keep 4 Work cards in the 2-column grid, keep the mobile hamburger menu with section links at the 1024px tier, and keep emoji flags in testimonials (with the duplicated flag removed per L6). Intermediate breakpoints (1024 and 768) follow index.html.
- **Constraints:**
  - Design reference PNGs live at C:\Users\rahim\Desktop\Portfolio\Portfolio website -desktop.png and Mobile responsive.png
  - index.html is authoritative for content and behavior

### L12
- **Status:** current
- **Question:** How should the missing project images (agrimate-field.png, agrimate-phone.png) be sourced?
- **Recommended Answer:** A. Crop from the reference screenshot now, swap later
- **Answer:** A. Crop from the reference screenshot now, swap later
- **Decision:** Extract the 640x640 Agrimate field photo from the desktop reference screenshot at C:\Users\rahim\Desktop\Portfolio\Portfolio website -desktop.png and save it to public/images/agrimate-field.png. Use the same extracted image as a temporary stand-in for public/images/agrimate-phone.png (cards 2 and 3) since no phone-only asset exists in the references. Keep both paths data-driven in projects.ts so originals can be dropped in later without code changes.
- **Constraints:**
  - Project image paths are data-driven in src/data/projects.ts
- **Negative Requirements:**
  - No broken or remote project image URLs

### L13
- **Status:** current
- **Question:** Do you have a production domain, and how should SITE_URL default?
- **Recommended Answer:** A. No domain yet - placeholder default with documented env override
- **Answer:** A. No domain yet - placeholder default with documented env override
- **Decision:** No production domain exists yet. Default SITE_URL to the reserved placeholder https://rahimshah.example in astro.config.mjs, document the override in .env.example and README, and always emit canonical and Open Graph URLs. Replacing the env var at deploy time updates all URL tags without code changes.
- **Constraints:**
  - SITE_URL env var overrides the placeholder origin at build time

### L14
- **Status:** current
- **Question:** How should link-driven elements behave when URLs are empty at launch?
- **Recommended Answer:** A. Collapse cleanly with no invented labels
- **Answer:** A. Collapse cleanly with no invented labels
- **Decision:** When a URL is empty, collapse its element cleanly: hide the hero View resume button, render cards 1 and 4 as image plus title only, render cards 2 and 3 with the grey Coming soon note, and hide the entire Follow me on block in the footer leaving only the back-to-top button. Adding URLs in site.ts or projects.ts makes elements reappear and reflow naturally. Do not invent Coming soon labels on cards that lack one.
- **Constraints:**
  - Link-driven elements appear automatically once their URL is non-empty
- **Negative Requirements:**
  - Do not invent Coming soon labels for cards 1 and 4
