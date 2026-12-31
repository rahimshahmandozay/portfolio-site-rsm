# Rahim Shah — Portfolio

Static single-page portfolio built with [Astro](https://astro.build/). It uses no UI framework or islands, has no backend or forms, and makes no third-party runtime requests. Fonts, images and scripts are served locally, and the build emits a host-agnostic `dist/` folder that can be deployed to any static host.

All copy, links, projects, testimonials and client logos live in typed modules under `src/data/`. Components are presentation-only, so content edits do not require `.astro` changes.

## Requirements

- Node.js **>= 20.3** (verified on Node 24)
- npm (bundled with Node.js)

## Install and commands

```sh
npm install
```

On a fresh machine, install the Playwright Chromium browser once before running the end-to-end tests:

```sh
npx playwright install chromium
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Astro development server. |
| `npm run build` | Build the static site into `dist/`. |
| `npm run preview` | Serve the built `dist/` output locally. |
| `npm run check` | Run Astro type-checking and diagnostics. |
| `npm run verify` | Audit `dist/` for required files, banned hosts, local assets, structure, copy, links, testimonials, local Inter fonts and SEO metadata. |
| `npm run test:e2e` | Run the Playwright Chromium smoke suite at 1440, 1280, 1024 and 390 widths; save reference screenshots under `test-results/screenshots/`. |

Run `npm run build` before `npm run verify`. `npm run test:e2e` builds and previews the site automatically.

## Repository map

- `src/pages/index.astro` — single-page assembly.
- `src/layouts/BaseLayout.astro` — HTML shell, metadata, canonical and social URLs.
- `src/components/` — Header, Hero, ClientLogos, Work, ProjectCard, Testimonials, TestimonialCard, Contact, About, Footer and Button.
- `src/data/site.ts` — site metadata, email, navigation, hero, booking/resume URLs, contact, About, socials and photos.
- `src/data/projects.ts` — project cards, including titles, images, types and optional project URLs.
- `src/data/testimonials.ts` — testimonial titles, quotes, names, positions, flags and avatars.
- `src/data/clients.ts` — client logo strip entries.
- `src/styles/` — design tokens and global styles.
- `public/` — static assets: `images/`, `favicon.svg`, `og-image.png` and `robots.txt`.
- `scripts/verify-dist.mjs` — `npm run verify` implementation.
- `tests/e2e/smoke.spec.ts` — Playwright smoke suite.
- `tests/unit/` — Node-based content and contract checks.
- `astro.config.mjs` — static output and `SITE_URL` resolution.
- `playwright.config.ts` — Chromium test configuration.
- `.env.example` — documented `SITE_URL` example.
- `index.html` — **untouched legacy reference file**, excluded from the Astro build (not copied to `dist/`).

## Editing content

Edit the four typed files under `src/data/`. All Figma labels remain visible. External links use `target="_blank" rel="noopener noreferrer"`; internal anchors stay in the same tab. A missing URL never creates `href="#"` or an invented destination: its label stays visible as non-interactive plain text and becomes a link automatically once its URL is filled in.

### `src/data/site.ts`

- `bookingUrl`, `hero.primaryCta.href` and `contact.cta.href` — both primary "Let’s talk on your project" buttons link to Calendly: `https://calendly.com/rahimshah-mandozay/15-minute-call`.
- `hero.secondaryCta.href` — the **View resume** button links to Google Drive: `https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing`.
- `email` — `rahimshah.mandozay@gmail.com`, rendered on the contact email line as `mailto:rahimshah.mandozay@gmail.com`.
- `socials[]` — footer links: LinkedIn `https://www.linkedin.com/in/rahimshahmandozay` and X(Twitter) `https://x.com/rsmandozay`.
- Also holds site title/description, language, availability, navigation, header CTA, hero tags/title/text/photos, contact copy/glow, About copy/photo, and image alt text.

### `src/data/projects.ts`

The data contains exactly two projects: Agrimate AI (`case-study`) and PJ Distributer (`coming-soon`).

- Both project cards show **See live**; Agrimate AI's **Read case study →** links to its [Behance case study](https://www.behance.net/gallery/260436873/Agrimate-AI-a-better-way-to-manage-crops). Project links open in a new tab with `rel="noopener noreferrer"`. Card 2's **Coming soon** note is always static grey text and never a link.
- Filling `projects[].liveUrl` turns a card's **See live** label into an external anchor (`target="_blank" rel="noopener noreferrer"`). Filling a case-study project's `caseStudyUrl` turns **Read case study →** into the same kind of anchor. Both happen with no `.astro` edits.
- Appending another project object adds another `[data-project-card]` row below the existing cards; it does not require changes to `ProjectCard.astro`.
- Fields: `id`, `title`, `image`, `imageAlt`, `type` (`"case-study"` or `"coming-soon"`), `liveUrl` and `caseStudyUrl`.

### `src/data/testimonials.ts`

- Fields: `id`, `title`, `description`, `image`, `imageAlt`, `flag`, `name` and `position`. Each card shows one flag emoji, the name and the position.
- A testimonial with an empty `image` (`image: ""`) renders the default avatar placeholder: a 56px circular `#F4F7F2` element with `data-avatar-placeholder`, `aria-hidden="true"`, no `<img>`, and no initials or icon. This is the launch state for Shekiba Naseri.
- Set `image` and `imageAlt` on that entry to replace the placeholder with a real avatar automatically.

### `src/data/clients.ts`

- Fields: `name`, `logo`, `alt`, `width` and `height`.
- Store each client logo once (Talent Forge and Al Habib Habibi). The logo marquee duplicates the track in markup and CSS for its seamless loop.

## Images and fonts

Local images live in `public/images/`; `public/favicon.svg`, `public/og-image.png` and `public/robots.txt` sit at the `public/` root. Replacing an asset at the same path requires no code change.

| Figma export / source | Local target | Usage |
| --- | --- | --- |
| `Rahim Shah's pic - with shadow background.svg` | `public/images/hero-rahim-with-shadow.svg` | Desktop hero portrait with shadow (752×621) |
| `Mobile responsive landing - Rahim Shah pic with shadow.svg` | `public/images/hero-rahim-mobile.svg` | Mobile hero portrait with shadow (342×227) |
| `Casestudy - agrimateai.svg` | `public/images/work-agrimate-ai.svg` | Project card 1, Agrimate AI (640×640) |
| `Casestudy - pjdistributer.svg` | `public/images/work-pj-distributer.svg` | Project card 2, PJ Distributer (640×640) |
| `Comment - M. Nabi Rahmani.svg` | `public/images/avatar-muhammad-nabi.svg` | Muhammad Nabi testimonial avatar (56×56) |
| `Comment - Rahim Dad Azimi.svg` | `public/images/avatar-rahim-dad-azimi.svg` | Rahim Dad Azimi testimonial avatar (56×56) |
| `Company logo - talentforgehub.svg` | `public/images/logo-talent-forge.svg` | Talent Forge client logo (116×40) |
| `Company logo - alhabibhabibi.svg` | `public/images/logo-al-habib-habibi.svg` | Al Habib Habibi client logo (161×40) |
| `green dot.svg` | `public/images/green-dot.svg` | Availability dot (10×10) |
| `Contact me box center shadow.svg` | `public/images/contact-glow.svg` | Contact box centered glow (800×800) |
| `Footer pic - Rahim Shah.svg` | `public/images/about-rahim.svg` | About portrait box (148×148) |
| Existing local repo SVG derived from Figma | `public/images/arrow-up.svg`, `public/images/arrow-up-mobile.svg` | Back-to-top arrow on desktop and mobile |
| New local "R" monogram (`#141414` / `#D3FF00`) | `public/favicon.svg` | Favicon (32×32 viewBox) |
| New composition from the hero portrait and brand colors | `public/og-image.png` | Open Graph / Twitter card image (1200×630) |
| Static `User-agent: *` / `Allow: /` | `public/robots.txt` | Crawler policy |

There is no avatar file for Shekiba Naseri; her placeholder is the CSS circle described above.

**Fonts:** Inter is self-hosted through `@fontsource-variable/inter`. The variable font is used at weights **350** (light), **400** (regular) and **500** (medium), with no Google Fonts or other remote font requests.

## `SITE_URL` configuration

Canonical and social (Open Graph / Twitter) URLs are generated at build time from `SITE_URL`.

- `.env.example` contains `SITE_URL=https://your-domain.example` with a comment explaining the fallback.
- Copy it to `.env` (ignored by git) and set your origin, or export `SITE_URL` in the build environment.
- When `SITE_URL` is unset or blank, the site falls back to `https://rahimshah.example`.
- Changing `SITE_URL` and rebuilding updates the canonical URL, `og:url`, `og:image` and `twitter:image` origins without code changes.

`.gitignore` excludes `.env`, `.env.local` and other `.env.*` files while keeping `.env.example` tracked.

## Deployment

GitHub Actions deploys pushes to `main` to [rahimshahmandozay.github.io/portfolio-site-rsm](https://rahimshahmandozay.github.io/portfolio-site-rsm/). The repository and built website are public. The workflow sets `SITE_URL` and `BASE_PATH` for the project Pages URL; local builds default to the site root.

`npm run build` emits a plain static site in `dist/` (HTML, CSS, the small pinned-header script, local fonts and images), which can also be uploaded to any static host.

## Legacy `index.html`

The root `index.html` is an untouched reference copy of the original page, not an authoritative source for the Astro site. It is not imported or referenced by the Astro build and is not copied into `dist/` (the generated `dist/index.html` is Astro output).

- SHA-256: `364a67c2fa272c5fe33aca255880e3a9f9a8be3978fa79ff55de22b6f7fec163`
- Size: `21,671` bytes

## Static-only boundary

- No backend, server runtime, authentication, database, CMS, blog, extra pages, client-side routing or forms.
- No third-party runtime requests or assets: no Figma-hosted images, Google Fonts, analytics, embedded widgets or remote scripts. Contact happens through the outbound Calendly booking link or the `mailto:` email line.
- The only outbound links are Calendly, Google Drive, LinkedIn, X(Twitter) and the `mailto:` email address. All external anchors open in a new tab with `target="_blank" rel="noopener noreferrer"`; navigation anchors remain in-tab.
- Project link labels are intentionally plain text until project URLs are supplied; no `href="#"` placeholder is emitted.
