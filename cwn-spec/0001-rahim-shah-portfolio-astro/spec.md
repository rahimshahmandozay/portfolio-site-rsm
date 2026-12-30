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
  - Vanilla JS (pinned-header state only)
  - "@fontsource-variable/inter"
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

Rahim Shah's portfolio is a single-page Astro site whose visual truth is a Figma file,
"Rahim Shah's background":

- Desktop frame (1440px design width): `https://www.figma.com/design/fjjyeQH8c0dnRssFp5HNsS/Rahim-Shah-s-background?node-id=513-2`
- Mobile frame: `https://www.figma.com/design/fjjyeQH8c0dnRssFp5HNsS/Rahim-Shah-s-background?node-id=513-3138`
- Latest exported reference PNGs (2026-12-29 replacements): `C:\Users\rahim\Desktop\Assets for portfolio\Assets\Portfolio website -desktop.png` (1476×3977, i.e. a 1440px frame with 18px side gutters) and `C:\Users\rahim\Desktop\Assets for portfolio\Assets\Portfolio website -mobile.png` (390×3334). Earlier exports (`Portfolio website -desktop.png` / `Mobile responsive.png` in the parent folder) are superseded.
- Exported assets: `C:\Users\rahim\Desktop\Assets for portfolio\Assets\*.svg`.

The repository currently contains a first Astro implementation (components, tests, scripts) and an
earlier specification that were derived from a legacy root `index.html` export. That earlier pass
drifted from the Figma design and the brief in material ways: it rendered 4 duplicate project cards
instead of 2, hid the resume/project/social links instead of using the supplied URLs, sent the
"Let's talk on your project" buttons to `mailto:` instead of Calendly, added a hamburger menu that
does not exist in the mobile Figma, omitted the moving tag/logo marquees, omitted the nav that
pins itself in white at "My recent showcase", and omitted the specified hover behaviors. The
latest Figma exports and follow-up answers resolve the remaining content questions: the second
project is PJ Distributer with the `Casestudy - pjdistributer.svg` image, Shekiba Naseri has no
photo and uses a default avatar placeholder, the X(Twitter) link is `https://x.com/rsmandozay`,
there are no project links for either project, button hover borders use each button's own fill
color, and punctuation follows the desktop copy at all viewports. [L1] [L4] [L5] [L6] [L9] [L11]
[L12] [L14] [L15] [L16] [L17] [L18]

The goal is to have a single, unambiguous, testable specification that matches the Figma frames,
the exported assets and the user's brief exactly, with no invented content or styling. [L6] [L11]

## Proposed Outcome

- A single static Astro page whose desktop (1440px) and mobile (390px) renderings match the Figma
  frames: Header, Hero with shadow-backed portrait, moving tag row (desktop), non-section
  "Worked with →" logo marquee, Work showcase (2 project cards), Testimonials (3 cards), Contact
  box, About, and Footer. [L1] [L11]
- Laptop widths below 1440px scale the Figma desktop layout responsively; at ≤768px the page
  switches to the Figma mobile layout. No horizontal page scroll from 360px to 1920px. [L19] [L20]
- Header sits in flow (dark) over the hero, then pins to the top in white from the moment
  "My recent showcase" reaches the top zone, on both desktop and mobile; the mobile header has no
  nav links and no hamburger. [L15]
- The supplied URLs are live: both "Let's talk on your project" primary buttons → Calendly,
  "View resume" → Google Drive, the contact email line → `mailto:`, LinkedIn → the LinkedIn
  profile, X(Twitter) → `https://x.com/rsmandozay`. There are no project links for either
  project, so "See live" (both cards) and "Read case study →" (card 1) stay visible per Figma as
  plain text with no `href`, never `href="#"`. [L4] [L5] [L14]
- Brief-specified motion and hover behavior works and respects `prefers-reduced-motion`:
  seamless tag/logo marquees, project-card and About-portrait hover scale, and buttons that turn
  transparent with a 2px border in their own fill color on hover (primary `#D3FF00`, View resume
  `#1F1F1F`). [L9] [L16] [L17]
- Shekiba Naseri's testimonial renders the default 56px `#F4F7F2` placeholder circle because no
  photo exists; Muhammad Nabi and Rahim Dad Azimi use their exported Figma avatars. [L12] [L18]
- `npm run check`, `npm run build`, `npm run verify` and `npm run test:e2e` all pass locally, and
  the built `dist/` is self-contained with local assets, self-hosted Inter (350/400/500) and SEO
  metadata. [L3] [L8] [L10] [L13]

## User Stories

1. As a visitor, I see a single-page portfolio that matches the Figma desktop and mobile frames
   and stays responsive on smaller laptop screens. [L1] [L11] [L20]
2. As a visitor, I can book a 15-minute call through Calendly from either primary button, open
   Rahim's resume in Google Drive, email him from the contact email line, and visit his LinkedIn
   and X(Twitter) profiles. [L4] [L5]
3. As a visitor, I see the tag row and client logos moving horizontally, the header turning white
   and pinning once I reach "My recent showcase", cards and the About portrait scaling slightly on
   hover, buttons outlining with a 2px border in their own fill color on hover, a neutral default
   avatar for testimonials without a photo, and testimonials paging horizontally on mobile with no
   visible scrollbar. [L9] [L15] [L16] [L17] [L18]
4. As Rahim, I can change links, project entries, testimonials and logos by editing typed files in
   `src/data/`; adding more project objects stacks them in new rows, and filling a missing URL
   turns the matching label into a link without touching `.astro` components. [L1] [L2] [L5] [L14]
5. As Rahim, I can deploy the static `dist/` folder to any host and set `SITE_URL` to fix
   canonical and social URLs. [L7] [L13]
6. As a reviewer, I can run local commands that prove the build has no remote dependencies, has
   the correct links, structure, copy and responsive behavior, and saves reference screenshots. [L8]

## Requirements

### Functional Requirements

1. **Single-page scope.** One page: Header, Hero, non-section client-logo strip, Work,
   Testimonials, Contact, About, Footer. Four navigation anchors: Work (`#work`), Testimonials
   (`#testimonials`), Contact (`#contact`), About (`#about`). Five sections: Home/hero, Work,
   Testimonials, Contact, About; the logo strip and footer are not sections. Launch data has
   exactly 2 project cards and 3 testimonial cards. More projects append as additional rows
   (vertical growth); they do not change the card component. [L1] [L11]
2. **Figma is the sole design source of truth.** Layout, colors, typography, spacing, imagery and
   copy come only from the Figma frames and their exported assets/PNGs; behavior described in the
   brief governs where a static frame cannot show it (sticky header, hover, marquee, link targets,
   responsive scaling). The legacy root `index.html` is not authoritative. Nothing is added that is
   not in Figma or the brief. [L6] [L11]
3. **Static Astro architecture.** Astro static output, no UI framework or islands. One `.astro`
   component per section/reusable card under `src/components/`; `src/pages/index.astro` composes
   them; content lives in typed modules under `src/data/`; design tokens/global CSS live under
   `src/styles/`. Marquees are CSS animations; only the pinned-header state uses a small vanilla
   JS script. No hamburger menu or mobile menu state. [L2] [L15]
4. **Local assets and fonts.** Every image/icon is a local file derived from the Figma exports
   under `public/images/`. Inter is self-hosted for weights 350 (light), 400 (regular) and 500
   (medium) — e.g. `@fontsource-variable/inter` so 350 renders exactly. Zero runtime requests to
   `figma.com`, Google Fonts or any other third-party host. [L3] [L12]
5. **Header and navigation.** See "Header behavior" and "Content Inventory → Header / Nav".
   Desktop shows Available + green dot, the four nav links, and "Let's talk →"; mobile shows only
   Available + green dot on the left and "Let's talk →" on the right. Initially the header is in
   normal flow over the dark hero and scrolls away; when the top of `#work` reaches the header's
   pinned zone at the top of the viewport, the header becomes fixed to the top with a white
   background and dark text, and returns to its in-flow dark state when scrolling back above
   `#work`. No layout shift at pin/unpin; anchor targets offset by the header height. [L9] [L15]
6. **Hero.** Left column desktop: moving tag pills, `h1`, description, "View resume" and primary
   "Let's talk on your project". Right: portrait with shadow background from the exported desktop
   asset. Primary button → Calendly; "View resume" → Google Drive; both external links open in a
   new tab with `rel="noopener noreferrer"`. Mobile: one centered column with the exported mobile
   with-shadow portrait on top, then headline, description, then the two full-width buttons in the
   order primary "Let's talk on your project" followed by "View resume"; tags hidden. [L4] [L5]
   [L12] [L17] [L19]
7. **Client logo strip.** "Worked with →" stays fixed at the left while the exported Talent Forge
   and Al Habib Habibi logos loop horizontally. Label hidden on mobile as in the mobile Figma. The
   strip is not a section. [L12] [L17]
8. **Work showcase.** Reusable `ProjectCard` with two types. Both types show "See live" and the
   title and image. Type `case-study` shows "Read case study →"; type `coming-soon` shows static
   grey text "Coming soon" instead. Desktop: 2-column grid with full-width square card images;
   mobile: 1 column. Launch data follows the latest Figma desktop export:

   | # | id | Image | Title | Type | Links |
   |---|---|---|---|---|---|
   | 1 | `agrimate-ai` | `Casestudy - agrimateai.svg` → `/images/work-agrimate-ai.*` | Agrimate AI - AI-powered mobile app to manage crops easier and specific. | `case-study` | "See live" and "Read case study →" labels, both plain text (no URLs) |
   | 2 | `pj-distributer` | `Casestudy - pjdistributer.svg` → `/images/work-pj-distributer.*` | PJ Distributer - Website redesign for higher conversion to make more sales. | `coming-soon` | "See live" plain text (no URL) + static grey "Coming soon" |

   There are no project links for either project: every project link label renders as
   non-interactive plain text (`<span>`, no `href`) and activates as an external anchor only if a
   URL is added to data later. [L1] [L5] [L6] [L12] [L14] [L18] [L19]
9. **Testimonials.** Reusable `TestimonialCard` receiving `{ title, description, image, imageAlt,
   flag, name, position }`; three entries exactly as in Figma. `image` is optional: when it is
   empty the card renders a default 56px circular `#F4F7F2` placeholder (`data-avatar-placeholder`,
   no `<img>`, `aria-hidden="true"`), which is the launch state for Shekiba Naseri. Desktop: three
   equal columns. Mobile: one horizontally scrollable snap strip (one card per snap, next card
   peeking) with the scrollbar hidden; no page-level horizontal overflow. [L12] [L18] [L19]
10. **Contact box.** Section heading "Contact me", then a `#141414` rounded box containing the
    title "A simple way is to book a call", the description, the primary "Let's talk on your
    project" button → Calendly, and "Or write me at" + the email address as a `mailto:` link;
    centered white glow from the exported "Contact me box center shadow" asset. On mobile the box
    is full-bleed (no left/right inset, square corners), the description is hidden as in Figma,
    and the CTA is full-width. [L4] [L5] [L12] [L19]
11. **About.** "More about me", "2+ years of experience in the industry" (no trailing period),
    the exported About portrait box (`#F4F7F2`, rounded 16px), "A 22 years old designer", and the
    bio verbatim ending in a double period ("it.."). The About portrait scales slightly on hover.
    [L6] [L12] [L16] [L19]
12. **Footer.** "Follow me on" with underlined black "LinkedIn" (→
    `https://www.linkedin.com/in/rahimshahmandozay`) and "X(Twitter)" (→
    `https://x.com/rsmandozay`), both external links opening in a new tab with
    `rel="noopener noreferrer"`; back-to-top box with the up-arrow icon linking to `#top`; same
    top spacing as sections. [L5] [L19]
13. **Link policy.** All URLs live in typed data and are trimmed. Supplied external links are
    anchors with `target="_blank" rel="noopener noreferrer"`. A missing URL never produces
    `href="#"` or an invented destination; the label remains visible as non-interactive plain
    text and becomes a link automatically once its URL is filled. There are currently no project
    URLs for either project, so all project link labels are plain text. "Coming soon" is always
    static text. [L5] [L14]
14. **Hover, focus and motion.** On hover-capable devices: the primary buttons ("Let's talk on
    your project") turn their middle transparent with a 2px solid `#D3FF00` border and `#D3FF00`
    label (border = fill color `#D3FF00`); "View resume" turns its middle transparent with a 2px
    solid `#1F1F1F` border (border = its fill color `#1F1F1F`) and white `#FFFFFF` label; no
    layout shift in either case. Project card images and the About portrait scale slightly. All
    interactive elements have `:focus-visible` outlines. Anchor scrolling is smooth with header
    offset. Under `prefers-reduced-motion: reduce`, marquees stop and transitions/smooth scroll
    are disabled. [L9] [L16]
15. **Copy fidelity.** Every visible string matches the Figma frames verbatim, including
    "extradentary", "Content creater at Hoshaan", "A 22 years old designer", "PJ Distributer -
    Website redesign for higher conversion to make more sales." (spelling "Distributer" as in
    Figma), and the double period at the end of the About bio. Punctuation follows the desktop
    Figma frame at every viewport: "2+ years of experience in the industry" has no trailing period
    and the bio ends "it..". Each testimonial shows one flag emoji, name and position. [L6] [L11]
16. **Responsive scaling.** Desktop frame is 1440px. Laptop widths 1025–1439px keep the desktop
    layout and scale type/spacing fluidly; ≤1024px applies the reduced scale tier; ≤768px switches
    to the mobile Figma layout and scale. No horizontal page overflow from 360px to 1920px. [L19]
    [L20]
17. **SEO basics.** `<title>`, meta description, canonical from `SITE_URL`, Open Graph and
    Twitter card tags, local `public/og-image.png` (1200×630 composed from the hero portrait and
    brand colors), `lang="en"`, `public/robots.txt`, and a local `public/favicon.svg` "R" monogram
    in `#141414`/`#D3FF00`. No sitemap package. [L10] [L13]
18. **Verification scripts.** `npm run check` (`astro check`), `npm run build`, `npm run verify`
    (Node-only `scripts/verify-dist.mjs`) and `npm run test:e2e` (Playwright Chromium) run locally
    with no CI dependency and enforce the checks in Testing Strategy. [L8]

### Non-Goals / Negative Requirements

- No CMS, blog, backend, authentication, database, multi-language, extra pages or client-side
  routing. [L1] [L2]
- No UI framework islands (React/Vue/Svelte/Solid) and no animation/carousel/marquee libraries. [L2]
  [L9] [L18]
- No hotlinked Figma URLs, Google Fonts requests or other third-party runtime assets/scripts. [L3]
- No contact form, no embedded Calendly/booking widget, no backend endpoint. [L4]
- No dead `href="#"` placeholders and no invented URLs. [L5] [L14]
- No rewriting, correcting, translating or padding Figma copy without explicit approval. [L6]
- No invented sections, elements, labels or styling beyond Figma and the brief; do not modify
  Figma. [L11]
- No screenshot-cropped project images or temporary stand-ins when an exported asset exists. [L12]
- No hiding of Figma labels when a URL is missing, and no "Coming soon" on a `case-study` card. [L14]
- No mobile hamburger menu, no mobile nav links, and no header that stays pinned over the hero. [L15]
- No visible testimonial scrollbar and no vertical stacking of testimonials on mobile. [L18]
- No hover scale on elements other than project card images and the About portrait. [L16]
- No host-specific adapter or deploy configuration (Netlify/Vercel/Cloudflare/GitHub Pages). [L7]
- No `@astrojs/sitemap` or other sitemap package. [L10]

### Header Behavior (pinned white state)

| Page state | Header state |
|---|---|
| Top of page / over hero | In normal flow at the top of the hero; background `#141414`, white text; scrolls away with the hero. Height 72px desktop / 83px mobile. |
| Between hero and `#work` (logo strip zone) | Not visible (it scrolled away with the hero). |
| `#work` ("My recent showcase") top reaches the top zone of the viewport | Visible, `position: fixed; top: 0; left: 0; right: 0`, full-width white `#FFFFFF` background, dark `#141414` text and links, same items as the in-flow header for the current breakpoint. |
| Scrolling through Work, Testimonials, Contact, About, Footer | Stays fixed in the white state. |
| Scrolling back up so `#work` top is below the header zone | Returns to the in-flow dark header over the hero; unpinned. |

- Items: desktop = "Available" + green dot, nav links Work / Testimonials / Contact / About, CTA
  "Let's talk →" (`#contact`). Mobile (≤768px) = "Available" + green dot and "Let's talk →"
  (`#contact`) only; no nav links, no hamburger. [L15]
- Implementation contract: a single `<header>` element with class/state toggle (e.g.
  `data-pinned="true"`); the script evaluates the condition on load, on scroll (rAF-throttled) and
  on resize; the condition is `workSection.getBoundingClientRect().top <= headerHeight` where
  `headerHeight` is the current header height (72px desktop, 83px mobile). Anchored sections use
  `scroll-margin-top` equal to the header height so a nav jump never hides the section heading
  under the pinned header. Pinning/unpinning must not change document height or shift content. [L9]
  [L15]
- With JavaScript disabled the header simply remains in flow at the top of the page (usable
  limitation); all other content and anchor links remain functional. [L2] [L15]

### Content Inventory (verbatim from Figma frames and exports)

**Header / Nav** [L15]
- Left: green dot icon (exported `green dot.svg`, 10×10; about 7px on mobile) + "Available".
- Center links (desktop only): "Work" → `#work`, "Testimonials" → `#testimonials`, "Contact" →
  `#contact`, "About" → `#about`.
- Right CTA: "Let's talk →" (with a right arrow) → `#contact`.
- Mobile: "Available" + dot on the left, "Let's talk →" on the right. Nothing else.

**Hero** [L17] [L19]
- Tags (desktop only; marquee): "UI UX design", "Product design", "Design system",
  "UX research".
- `h1`: "I’m Rahim Shah, I think before design."
- Description: "Think, sketch, and me + AI = extradentary result. Logical right?"
- Secondary button: "View resume" → `https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing` (new tab).
- Primary button: "Let’s talk on your project" → `https://calendly.com/rahimshah-mandozay/15-minute-call` (new tab).
- Desktop portrait: exported `Rahim Shah's pic - with shadow background.svg` (752×621) at the
  right/bottom of the hero, including its shadow background. Mobile portrait: exported `Mobile
  responsive landing - Rahim Shah pic with shadow.svg` (342×227) at the top of the column, with
  its bottom shadow gradient.
- Photo alt: "Portrait of Rahim Shah in a black T-shirt, looking to the side".

**Client logo strip (not a section)** [L17]
- Label: "Worked with →" (desktop; hidden on mobile per Figma mobile export).
- Logos in loop: Talent Forge (`Company logo - talentforgehub.svg`) and Al Habib Habibi
  (`Company logo - alhabibhabibi.svg`). The marquee repeats these logos in two identical tracks;
  `src/data/clients.ts` stores each logo once.

**Work (`#work`)** [L14] [L18]
- `h2`: "My recent showcase".
- Card types and link row rules:
  - `case-study`: "Read case study →" plus "See live".
  - `coming-soon`: static grey text "Coming soon" plus "See live".
  - Both types always show "See live". There are **no project links for either project** (user
    confirmed): every label is rendered as plain non-anchor text (`<span>`, no `href`); if a URL
    is ever added to `liveUrl` / `caseStudyUrl`, the matching label becomes an external anchor
    (`target="_blank" rel="noopener noreferrer"`) with no component change. [L5] [L14]
- Launch entries (from the latest exported Figma desktop/mobile PNGs):

| # | id | Image (local) | Title | Type | liveUrl | caseStudyUrl |
|---|---|---|---|---|---|---|
| 1 | `agrimate-ai` | `/images/work-agrimate-ai.*` from `Casestudy - agrimateai.svg` | Agrimate AI - AI-powered mobile app to manage crops easier and specific. | `case-study` | "" (plain text) | "" (plain text) |
| 2 | `pj-distributer` | `/images/work-pj-distributer.*` from `Casestudy - pjdistributer.svg` | PJ Distributer - Website redesign for higher conversion to make more sales. | `coming-soon` | "" (plain text) | not applicable (static grey "Coming soon") |

- Preserve the "PJ Distributer" spelling exactly as in Figma. [L6] [L12]

**Testimonials (`#testimonials`)** [L18]

| # | Flag | Name | Position | Title | Description | Avatar |
|---|---|---|---|---|---|---|
| 1 | 🇹🇷 | Muhammad Nabi | Founder of codewithnabi.dev | “Impressed by his work!” | “Rahim Shah has a different way of looking at design. He always focus on how things work. He is very attention to detail. I enjoy working with him as he pays attention to the details.” | `Comment - M. Nabi Rahmani.svg` |
| 2 | 🇦🇫 | Shekiba Naseri | CEO of Talentforge hub | “Easy to work with!” | “What I appreciate about him is how he understands an idea and turns it into something clear. He listens, asks the right questions, and brings logical solutions to the table.” | None → default placeholder circle |
| 3 | 🇦🇫 | Rahim Dad Azimi | Content creater at Hoshaan | “My honest thought” | “Working with Rahim Shah has been a great experience. He has a good eye for details and simple way of solving problems. Pushing every pixel by logic is what he does.” | `Comment - Rahim Dad Azimi.svg` |

- Avatar area: circular 56×56. Image avatars use alts "Portrait of Muhammad Nabi" and "Portrait of
  Rahim Dad Azimi". Shekiba Naseri has no photo; her card renders the default placeholder: a plain
  56×56 circle filled `#F4F7F2`, no `<img>`, no initials/icon (matches the updated Figma export),
  marked with `data-avatar-placeholder` and `aria-hidden="true"`. Any testimonial with an empty
  `image` gets the same placeholder. [L12] [L18]
- Name line = single flag emoji + name (one flag each, as in Figma).

**Contact (`#contact`)** [L19]
- `h2`: "Contact me".
- Box title: "A simple way is to book a call".
- Box description: "In this call, we will discuss on how some small fixes and tweaks could make a
  big impact on your product. A short 15 min call, big impact." (hidden on mobile per Figma).
- Primary CTA: "Let’s talk on your project" → `https://calendly.com/rahimshah-mandozay/15-minute-call` (new tab).
- Email line: "Or write me at" + link `rahimshah.mandozay@gmail.com` → `mailto:rahimshah.mandozay@gmail.com`.
- Decorative glow: exported `Contact me box center shadow.svg` (800×800, white radial at 15%),
  centered in the box, `alt=""`, `aria-hidden="true"`, non-interactive.

**About (`#about`)** [L16] [L19]
- `h2`: "More about me".
- Subheading: "2+ years of experience in the industry" (no trailing period — desktop punctuation
  used at every viewport).
- Portrait: exported `Footer pic - Rahim Shah.svg` (148×148 `#F4F7F2` rounded-16 box with the
  white-T-shirt photo 148×140). Alt: "Rahim Shah in a white T-shirt".
- Name: "A 22 years old designer".
- Bio: "UI/UX designer since 2024. During my university time, I believed in myself and wanted to
  be a designer instead of developer. Before becoming designer, I was building mobile apps.
  Design is a problem-solving skill that’s why I like it.." (double period preserved at every
  viewport; the mobile frame's single-period/period variants are not used). [L6]

**Footer** [L19]
- Label: "Follow me on".
- Links line: "LinkedIn, X(Twitter)" — "LinkedIn" → `https://www.linkedin.com/in/rahimshahmandozay`
  (new tab, `rel="noopener noreferrer"`); "X(Twitter)" → `https://x.com/rsmandozay` (new tab,
  `rel="noopener noreferrer"`). Black underlined text, desktop 48px/350, mobile 24px/350.
- Back-to-top: square button (`#F4F7F2`, radius 6px, 100×100 desktop / 48×48 mobile) with the
  up-arrow SVG, `href="#top"`, `aria-label="Back to top"`.

### Design Tokens & Sizing (Figma truth)

**Colors** [L11]

| Token | Value | Usage |
|---|---|---|
| `--c-accent` | `#D3FF00` | Primary button fill; primary button hover border + label; focus accents on dark surfaces |
| `--c-dark` | `#141414` | Hero/header background, primary text, Contact box background, pinned-header text |
| `--c-surface` | `#1F1F1F` | Tag pill background, "View resume" button fill; also the View resume hover border (border matches its fill) |
| `--c-muted` | `#8C8C8C` | Description text, "Worked with →" label, "Coming soon", footer label, About bio |
| `--c-soft` | `#F4F7F2` | Testimonial card border, default testimonial avatar placeholder, footer back-to-top box, About portrait box |
| `--c-white` | `#FFFFFF` | Page background, text on dark surfaces, pinned-header background |
| green dot | `#00FF26` in `green dot.svg` | Availability dot (use exported SVG as-is) |

**Typography** — Inter only, weights 350 / 400 / 500. [L3] [L11]

| Element | Size / line-height | Weight | Notes |
|---|---|---|---|
| Hero `h1` | 72px / 80px desktop; 56px @≤1024; 36px mobile | 350 | letter-spacing -2px desktop, 0 mobile |
| Section `h2`, footer links | 48px; 40px @≤1024; 24px mobile | 350 | letter-spacing -2px desktop |
| Contact box title | 56px; 44px @≤1024; 32px mobile | 500 desktop, 400 mobile | letter-spacing -2px desktop, 0 mobile |
| Project title | 32px; 24px @≤1024; 20px mobile | 400 | |
| About experience | 32px; 24px @≤1024; 20px mobile | 350 | color `#8C8C8C` |
| Testimonial title | 24px; 20px @≤1024 & mobile | 400 | |
| Testimonial body | 20px; 18px @≤1024 & mobile | 350 | |
| Project links / "Coming soon" | 24px; 20px @≤1024; 16px mobile | 400 | "Coming soon" color `#8C8C8C` |
| Contact description | 24px; 20px @≤1024 | 350 | color `#8C8C8C`, max-width 960px, hidden ≤768px |
| Footer label | 24px; 20px @≤1024; 16px mobile | 350 | color `#8C8C8C` |
| About name | 24px; 20px @≤1024 & mobile | 500 desktop, 350 mobile | |
| About bio | 20px; 18px @≤1024; 16px mobile | 350 | color `#8C8C8C` |
| Hero description | 20px; 18px @≤1024; 16px mobile | 350 | color `#8C8C8C` |
| Body/buttons/nav status/logos label/pills | 20px desktop; 18px @≤1024; 16px ≤768 | 400 | buttons 20px desktop |
| Nav links, tags, testimonial name/position, project meta | 16px | 400 | |
| Contact email line | 16px desktop; 12px mobile | 350 mobile | email address color `#FFFFFF` |
| Logo wordmarks | 12px | 500 | baked into exported logo assets |

**Spacing, radii and component sizes** (desktop 1440px design; mobile 390px design) [L11] [L19]

| Property | Desktop | Mobile (≤768px) |
|---|---|---|
| Page container | max-width 1440px, side padding 64px | side padding 24px |
| Vertical rhythm between sections | 108px | 58px |
| Header height / side padding | 72px / 64px | 83px / 24px |
| Hero | 728px tall below header; content padding 166px top, 64px left; content width ≤822px | centered single column, image first; padding 24px side |
| Hero portrait | 752×621, right 65px, bottom 0 | 342×227 asset, top of column |
| Tag strip | 528px wide, 40px pills, gap 10px, padding 0 20px, radius 99px, 100px edge fades | hidden |
| Logo strip | 100px tall; label 20px; logo height 40px; gap 120px; label left fixed | label hidden; logo height 40px; gap 40px; full-bleed |
| Buttons | 64px tall, padding 0 32px, 20px, radius 0; primary width 296px | full-width, 57px tall; gap 20px |
| Work grid | 2 columns, gap 32px, margin-top 36px; images 640×640 (1:1) | 1 column, gap 28px, margin-top 26px; images full-width 1:1 |
| Card title / link row spacing | margin-top 19px (title 25px on coming-soon card) | margin-top 12px |
| Testimonial grid/strip | 3 columns, gap 32px, margin-top 36px | horizontal scroll strip, gap 16px, margin-top 26px |
| Testimonial card | min-height 425px, padding 30px, 2px solid `#F4F7F2` border, radius 8px; title→body 22px; avatar 56px circle, margin-bottom 10px; name/role 16px | width 342px at 390px viewport; min-height 425px; same padding/border/radius |
| Contact section | box margin-top 36px, min-height 558px, radius 32px, padding 64px 24px, gap 45px; glow 800×800 centered | box full-bleed (zero side inset, radius 0), padding 48px 24px, gap 35px; glow centered |
| About | content max-width 640px; experience margin-top 4px; profile margin-top 40px, gap 16px; photo box 148×148 (photo 148×140), radius 16px; name→bio 6px | experience margin-top 9px; profile margin-top 27px; photo box 74×74; bio margin-top 8px |
| Footer | margin-top 108px, padding-bottom 124px; back-to-top 100×100, radius 6px, arrow ~38px wide | margin-top 58px, padding-bottom 58px; back-to-top 48×48, arrow ~18px wide |

**Responsive tiers** [L20]

| Viewport | Layout | Type/spacing scale |
|---|---|---|
| ≥1440px | Figma desktop, container centered at max 1440px | Desktop values above |
| 1025–1439px | Same desktop layout | Type and spacing scale fluidly with viewport (e.g. `clamp()` or proportional variables) so text, images and controls shrink without overflow |
| 769–1024px | Desktop layout, adjusted to fit | 72→56, 56→44, 48→40, 32→24, 24→20, 20→18; side padding 64→32; section rhythm 108→80 |
| ≤768px | Figma mobile layout (single column hero image-first, 1-column Work, horizontal testimonials, full-bleed Contact, compact About/Footer, no nav links, tags hidden, "Worked with →" hidden) | 72→36, 56→32, 48→24, 32→20, 24→20, 20→18, 16 stays 16, 12 stays 12; header 72→83; buttons 64→57; side padding 64→24; section rhythm 108→58 |

- No horizontal page overflow at 360, 390, 768, 1024, 1280, 1440 or 1920px. Images stay
  responsive (max-width 100%) and text wraps without clipping. [L20]

### Data Contracts (`src/data/`)

```ts
// src/data/site.ts
export interface NavLink { label: string; href: string }
export interface SocialLink { label: string; url: string }

export const site = {
  title: "Rahim Shah – UI/UX Designer",
  description: string,                 // concise SEO description
  lang: "en",
  email: "rahimshah.mandozay@gmail.com",
  availability: "Available",
  nav: NavLink[],                      // Work #work, Testimonials #testimonials, Contact #contact, About #about
  headerCta: { label: "Let’s talk →", href: "#contact" },
  bookingUrl: "https://calendly.com/rahimshah-mandozay/15-minute-call",
  hero: {
    tags: ["UI UX design", "Product design", "Design system", "UX research"],
    title: "I’m Rahim Shah, I think before design.",
    text: "Think, sketch, and me + AI = extradentary result. Logical right?",
    primaryCta: { label: "Let’s talk on your project", href: string },   // bookingUrl
    secondaryCta: {
      label: "View resume",
      href: "https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing",
    },
    photoDesktop: string,              // exported with-shadow hero asset
    photoMobile: string,               // exported mobile with-shadow hero asset
    photoAlt: string,
  },
  contact: {
    heading: "Contact me",
    boxTitle: "A simple way is to book a call",
    boxText: string,
    cta: { label: "Let’s talk on your project", href: string },          // bookingUrl
    emailPrefix: "Or write me at",
    glow: string,                      // exported contact glow asset
  },
  about: { experience, name, bio, photo, photoAlt },
  socials: SocialLink[],               // LinkedIn -> https://www.linkedin.com/in/rahimshahmandozay ; X(Twitter) -> https://x.com/rsmandozay
} as const;

// src/data/projects.ts
export type ProjectType = "case-study" | "coming-soon";
export interface Project {
  id: string;
  title: string;
  image: string;                       // "/images/work-..."
  imageAlt: string;
  type: ProjectType;                   // case-study -> "Read case study →"; coming-soon -> grey "Coming soon"
  liveUrl: string;                     // "" for both launch entries (no project links) -> "See live" rendered as plain text
  caseStudyUrl: string;                // used only when type === "case-study"; "" for launch entry -> "Read case study →" rendered as plain text
}
export const projects: Project[];      // launch: [agrimate-ai (case-study), pj-distributer (coming-soon)]; append more to add rows

// src/data/testimonials.ts
export interface Testimonial {
  id: string;
  title: string;                       // quote heading
  description: string;                 // quote body
  image: string;                       // avatar path; "" -> default 56px #F4F7F2 placeholder circle (Shekiba Naseri)
  imageAlt: string;                    // "" when the default placeholder is used
  flag: string;                        // emoji, exactly one per card
  name: string;
  position: string;
}
export const testimonials: Testimonial[];  // exactly 3 entries; Shekiba Naseri has image: ""

// src/data/clients.ts
export interface ClientLogo { name: string; logo: string; alt: string; width: number; height: number }
export const clients: ClientLogo[];    // Talent Forge, Al Habib Habibi (each once; marquee duplicates the track)
```

- URL gating: `url.trim().length > 0` decides anchor vs plain text; external anchors always carry
  `target="_blank" rel="noopener noreferrer"`. Internal anchors (`#work`, `#testimonials`,
  `#contact`, `#about`, `#top`) stay in-tab. [L5] [L14]

### Asset Manifest (sources under `C:\Users\rahim\Desktop\Assets for portfolio\Assets\`)

| Local target under `public/` | Figma-exported source | Intrinsic size | Usage |
|---|---|---|---|
| `images/hero-rahim-with-shadow.svg` (or web-friendly raster of it) | `Rahim Shah's pic - with shadow background.svg` | 752×621 | Desktop hero portrait + shadow background |
| `images/hero-rahim-mobile.svg` | `Mobile responsive landing - Rahim Shah pic with shadow.svg` | 342×227 | Mobile hero portrait on top with bottom shadow |
| `images/about-rahim.svg` | `Footer pic - Rahim Shah.svg` | 148×148 | About portrait box |
| `images/work-agrimate-ai.svg` | `Casestudy - agrimateai.svg` | 640×640 | Work card 1 image (Agrimate AI) |
| `images/work-pj-distributer.svg` | `Casestudy - pjdistributer.svg` | 640×640 | Work card 2 image (PJ Distributer, `#F4F7F2` background with laptop) |
| `images/avatar-muhammad-nabi.svg` | `Comment - M. Nabi Rahmani.svg` | 56×56 | Testimonial 1 avatar |
| `images/avatar-rahim-dad-azimi.svg` | `Comment - Rahim Dad Azimi.svg` | 56×56 | Testimonial 3 avatar |
| — (no file) | — | 56×56 CSS circle | Testimonial 2 (Shekiba Naseri) default placeholder: `#F4F7F2` circle, no image |
| `images/logo-talent-forge.svg` | `Company logo - talentforgehub.svg` | 116×40 | Client logo marquee |
| `images/logo-al-habib-habibi.svg` | `Company logo - alhabibhabibi.svg` | 161×40 | Client logo marquee |
| `images/green-dot.svg` | `green dot.svg` | 10×10 | Availability dot |
| `images/contact-glow.svg` | `Contact me box center shadow.svg` | 800×800 | Contact box centered white glow |
| `images/arrow-up.svg` | Existing local repo SVG derived from Figma | ~38px desktop, ~18px mobile | Back-to-top arrow |
| `favicon.svg` | New "R" monogram, `#141414` + `#D3FF00` | 32×32 viewBox | Favicon [L10] |
| `og-image.png` | New 1200×630 image composed from the hero portrait + brand colors | 1200×630 | Open Graph / Twitter card [L10] |
| `robots.txt` | Static `User-agent: *` / `Allow: /` | — | Crawler policy [L10] |

- `Rahim shah's pic.svg` (752×621, no shadow) was also exported as the alternative hero
  portrait; the reference frames use the with-shadow version, so the with-shadow asset is the
  rendered one. [L12]
- Heavy SVGs may be converted to WebP/PNG or optimized SVG only if visual fidelity holds; local
  files must keep the exported proportions. Do not reuse the old screenshot-derived
  `agrimate-field.png` / `agrimate-phone.png` crops. [L3] [L12]
- Figma URLs are for extraction only; built HTML/CSS/JS must contain zero `figma.com` or Google
  Fonts references. Inter files are bundled locally. [L3]

### Link Map (single source of truth)

| Element | Destination | Behavior |
|---|---|---|
| Header "Let's talk →" (desktop + mobile) | `#contact` | Smooth scroll in-tab [L4] [L15] |
| Hero secondary "View resume" | `https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing` | New tab, `rel="noopener noreferrer"` [L5] |
| Hero primary "Let’s talk on your project" | `https://calendly.com/rahimshah-mandozay/15-minute-call` | New tab, `rel="noopener noreferrer"` [L4] [L5] |
| Contact box primary "Let’s talk on your project" | `https://calendly.com/rahimshah-mandozay/15-minute-call` | New tab, `rel="noopener noreferrer"` [L4] [L5] |
| Contact email address | `mailto:rahimshah.mandozay@gmail.com` | Mail client [L4] |
| Footer "LinkedIn" | `https://www.linkedin.com/in/rahimshahmandozay` | New tab, `rel="noopener noreferrer"` [L5] |
| Footer "X(Twitter)" | `https://x.com/rsmandozay` | New tab, `rel="noopener noreferrer"` [L5] |
| Work "See live" (both cards) | no project links | Plain non-anchor text (`<span>`, no `href`) [L14] |
| Work card 1 "Read case study →" | no project link | Plain non-anchor text (`<span>`, no `href`) [L14] |
| Nav links | `#work`, `#testimonials`, `#contact`, `#about` | Smooth scroll in-tab with header offset [L15] |
| Footer back-to-top | `#top` | Smooth scroll to page top in-tab [L9] |

### Edge Cases & Failure Modes

- **Page loaded mid-scroll or scrolled back up:** the header script determines the pinned state
  on initial load, scroll and resize, so a reload with `#work` already at the top zone shows the
  fixed white header, and scrolling back above `#work` restores the in-flow dark header. [L15]
- **Anchor jump from the pinned white header:** `scroll-margin-top` equal to the header height
  keeps the target heading visible below the fixed bar. [L15]
- **JavaScript disabled:** header remains in flow (dark over hero); marquees and all content,
  links and native anchors still work. [L2] [L15]
- **Missing URL in data:** label renders as non-interactive plain text with no `href`; adding the
  URL in `site.ts` / `projects.ts` turns it into an anchor on rebuild with no component edits. The
  launch state intentionally has no project URLs, so both "See live" labels and card 1's "Read
  case study →" are plain text while remaining visible as in Figma. [L5] [L14]
- **Whitespace-only URL:** trimmed and treated as missing. [L5]
- **Missing testimonial image:** `image: ""` renders the default placeholder circle instead of an
  `<img>` (Shekiba Naseri); no broken image request and no layout shift. [L12] [L18]
- **Reduced motion:** `prefers-reduced-motion: reduce` stops marquee animation, removes
  transitions/hover transforms and sets scroll behavior to auto. [L9] [L16] [L17]
- **Touch / non-hover devices:** hover scale/border effects are not sticky; base states remain. [L16]
- **Narrow viewports (360–390px):** no page-level horizontal overflow; the testimonial strip
  scrolls inside its own clipped container with hidden scrollbar; the logo marquee is clipped
  inside its strip. [L17] [L18] [L20]
- **Long text/labels:** card titles, testimonial role/name and email wrap (`overflow-wrap:
  anywhere` where needed) without breaking layout. [L19]
- **`SITE_URL` unset / trailing slash:** build succeeds with default `https://rahimshah.example`;
  URL resolution never produces double slashes in canonical/OG URLs. [L13]
- **Missing local asset:** `npm run verify` fails loudly listing the unresolved reference. [L8]

### Security & Trust Boundaries (Auth & Security gate)

- Fully static site: no authentication, authorization, sessions, database, server runtime, forms
  or user-submitted input; nothing is persisted or validated at runtime. [L1] [L4]
- No secrets or API keys. `SITE_URL` is a public origin documented in `.env.example`; `.env*` files
  and test artifacts are git-ignored. [L7] [L13]
- No third-party runtime assets or scripts (no Figma, Google Fonts, analytics, embedded widgets).
  Outbound navigation is limited to the Calendly URL, the Google Drive resume URL, the LinkedIn
  profile URL, `https://x.com/rsmandozay` and the `mailto:` email; all external anchors use
  `target="_blank"` with `rel="noopener noreferrer"`. [L3] [L4] [L5]
- Missing URLs are never rendered as `href="#"` or fabricated destinations. [L5] [L14]
- Approval gate "Auth & Security" is satisfied when human review confirms: no secrets in the
  diff, no third-party runtime requests, correct outbound URLs, `rel="noopener noreferrer"` on all
  external links, no forms, and `.gitignore` coverage. [L7] [L8]

## Technical Decisions

### Architecture & File Layout (`modular`) [L2]

```text
/
├─ astro.config.mjs              # output: 'static'; site from SITE_URL (fallback https://rahimshah.example) [L7][L13]
├─ package.json                  # scripts: dev, build, preview, check, verify, test:e2e
├─ tsconfig.json                 # extends astro/tsconfigs/strict
├─ playwright.config.ts          # Chromium; webServer builds + previews 127.0.0.1:4321
├─ .env.example                  # SITE_URL=https://your-domain.example
├─ .gitignore                    # node_modules/, dist/, .astro/, test-results/, playwright-report/, .env*
├─ README.md                     # setup, commands, editing data, SITE_URL, deploy notes
├─ index.html                    # UNTOUCHED legacy export at repo root; NOT part of the Astro build
├─ public/
│  ├─ favicon.svg
│  ├─ og-image.png
│  ├─ robots.txt
│  └─ images/…                   # localized Figma assets per Asset Manifest
├─ scripts/
│  └─ verify-dist.mjs            # Node dist audit (built-ins only) [L8]
├─ src/
│  ├─ layouts/BaseLayout.astro   # lang, SEO/meta, fonts, favicon, global CSS, slot
│  ├─ pages/index.astro          # Header, Hero, ClientLogos, Work, Testimonials, Contact, About, Footer
│  ├─ components/
│  │  ├─ Header.astro            # desktop/mobile nav, CTA, pinned-state script + styles [L15]
│  │  ├─ Hero.astro              # tag marquee, h1, text, CTAs, desktop/mobile portraits [L17][L19]
│  │  ├─ ClientLogos.astro       # fixed label + moving logo track [L17]
│  │  ├─ Work.astro              # section heading + grid/list of ProjectCard [L1]
│  │  ├─ ProjectCard.astro       # reusable case-study / coming-soon card [L14][L18]
│  │  ├─ Testimonials.astro      # section heading + desktop grid / mobile scroll strip [L18]
│  │  ├─ TestimonialCard.astro   # reusable testimonial card (new) [L18]
│  │  ├─ Contact.astro           # Contact box, glow, Calendly CTA, mailto line [L19]
│  │  ├─ About.astro             # experience, portrait box, name, bio [L16][L19]
│  │  ├─ Footer.astro            # Follow me on links + back-to-top [L19]
│  │  └─ Button.astro            # shared CTA link/button with hover/focus states [L16]
│  ├─ data/{site,projects,testimonials,clients}.ts
│  └─ styles/{tokens.css,global.css}
├─ tests/
│  ├─ e2e/smoke.spec.ts
│  └─ unit/*.test.mjs            # Node content/contract checks [L8]
└─ cwn-spec/0001-rahim-shah-portfolio-astro/…
```

- Components are pure presentation over typed data files; no fetching, no runtime data layer,
  no framework islands. `index.html` stays untouched and is never copied to `dist/`. [L2] [L11]
- Existing components from the earlier pass must be brought into compliance with this spec
  (Header without hamburger + pinned state, Hero with marquee + real URLs + export assets, 2-card
  Work data, `TestimonialCard`, Contact Calendly links, Footer socials, new tests/audit rules). [L2]
  [L11] [L15]

### Stack, Build & Tooling

- Astro (latest stable at implementation time), `output: 'static'`, no adapters, no UI framework
  integrations. [L2] [L7]
- Dependencies: `astro`, `@fontsource-variable/inter` (weights 350/400/500 via the variable font;
  if static files are used they must include an explicit 350 or equivalent light face). Dev
  dependencies: `@astrojs/check`, `typescript`, `@playwright/test`. No animation, carousel, CSS
  framework, sitemap or UI libraries. [L2] [L3] [L9] [L10] [L18]
- TypeScript strict mode; the data modules export the interfaces above so `astro check` catches
  content-shape errors. [L2] [L8]
- `astro.config.mjs` reads `SITE_URL` through Vite `loadEnv` and falls back to
  `https://rahimshah.example`; `site` is always a valid absolute origin. [L7] [L10] [L13]
- Scripts: `dev`, `build`, `preview`, `check`, `verify` (`node scripts/verify-dist.mjs`),
  `test:e2e` (`playwright test`; `webServer` runs a fresh build + preview). [L7] [L8]

### Styling, Tokens & Responsive Implementation

- `src/styles/tokens.css` carries the Figma colors, the type scale and spacing values for the
  desktop, ≤1024px and ≤768px tiers described above; `src/styles/global.css` carries reset/base
  styles, `.container` (max-width 1440px, responsive side padding), `.title`, shared button styles
  and focus-visible defaults. Section styles live in component `<style>` blocks (Astro scoped).
  [L11] [L20]
- For 1025–1439px, use fluid `clamp()` values (or proportional custom properties) derived from the
  desktop tokens so typography and spacing shrink smoothly without a separate layout; only the
  ≤768px tier changes layout. [L20]
- Buttons: rectangular (radius 0), 64px tall desktop / 57px full-width mobile; base border
  `2px solid transparent` so hover changes no dimensions. Hover keeps the middle transparent and
  uses a 2px border in the same color as the button's own fill: primary ("Let's talk on your
  project") → `border-color: #D3FF00` with `#D3FF00` label; "View resume" → `border-color:
  #1F1F1F` with `#FFFFFF` label. [L16]
- Hover scale: wrap card images and the About portrait in `overflow: hidden` frames and apply
  `transform: scale(1.03)` with a short ease on hover (media `(hover: hover)`), disabled under
  reduced motion. [L16]
- Focus: `:focus-visible` outlines with sufficient contrast on both dark and light surfaces
  (`#D3FF00` on dark, `#141414` on light). [L9] [L16]
- `@media (prefers-reduced-motion: reduce)` disables marquee animation, transitions and smooth
  scrolling globally. [L9]

### Motion & Interaction Implementation

- **Marquees (CSS only):** each marquee renders two identical inline tracks side by side inside an
  `overflow: hidden` viewport and animates `translateX(-50%)` linearly and infinitely; the duplicate
  track is `aria-hidden="true"` and contains no focusable elements, so screen readers and keyboard
  users encounter each item once. The hero tag marquee has 100px edge fade masks; the logo marquee
  keeps its "Worked with →" label outside the moving viewport so only the logos move. Hidden tag
  strip and hidden label on mobile follow the Figma mobile frame. [L17]
- **Pinned header (vanilla JS):** add a small inline/module script in `Header.astro` (or a
  dedicated script file) that measures the header and toggles a pinned state class/attribute when
  `#work` enters the top zone, using rAF-throttled scroll/resize listeners with an initial call.
  CSS handles the fixed white appearance and the dark in-flow state; no framework or library. [L2]
  [L15]
- **Anchors:** `html { scroll-behavior: smooth; }` plus `scroll-margin-top` on `#work`,
  `#testimonials`, `#contact`, `#about` equal to the current header height (72px desktop / 83px
  mobile) so pinned-header anchor jumps land correctly. [L9] [L15]
- **Testimonial strip:** CSS flex + `overflow-x: auto` + `scroll-snap-type: x mandatory` +
  `scroll-snap-align: start` at ≤768px, with `scrollbar-width: none` and `::-webkit-scrollbar {
  display: none }`; the strip is keyboard-scrollable (focusable container with an accessible
  label or focusable cards) so hiding the scrollbar does not remove keyboard access. [L18]

### SEO & Metadata Implementation [L10] [L13]

- `BaseLayout.astro` emits charset, viewport, `<title>`, `<meta name="description">`,
  `<link rel="canonical" href={new URL(Astro.url.pathname, Astro.site)}>`, `og:type=website`,
  `og:title`, `og:description`, `og:url`, `og:image` (absolute `/og-image.png`), `twitter:card=
  summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`,
  `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`, and `<html lang="en">`.
- `public/og-image.png` (1200×630) is generated once from the local with-shadow hero portrait and
  brand colors (`#141414`, `#D3FF00`) and committed; `public/favicon.svg` is a simple "R" monogram
  in the same colors. No `@astrojs/sitemap`; `robots.txt` is static.

### Git, Environment & Deploy [L7] [L13]

- Git repo on `main`; `.gitignore` covers `node_modules/`, `dist/`, `.astro/`, `test-results/`,
  `playwright-report/`, `.env`, `.env.local`. `.env.example` documents `SITE_URL`.
- No host config files, adapters or CI workflows. Any static host can serve `dist/`.
- README covers: requirements (Node ≥ 20.3), install/dev/build/verify/test commands, where content
  and links live (`src/data/*`), all supplied links (Calendly, Google Drive, `mailto:`, LinkedIn,
  X) and the fact that project link labels are intentionally not links, where images live and
  which Figma export maps to each, the default testimonial avatar placeholder, `SITE_URL` setup,
  and the deploy note.

### Risk, Approval & Review

- Risk tier: **3 (Comprehensive)**; approval gate: **Auth & Security** (human approval required
  after review confirms the security boundary section). [L7] [L8]
- Recommended minimal specialist lenses: `security-engineer` (outbound links, no third-party
  runtime, secrets), `testing-expert` (dist audit, Playwright behavior seams, hidden-scrollbar
  and pinned-header checks) and `frontend-architect` (Astro component structure, marquee/pinned
  header implementation, responsive fidelity). [L2] [L8]
- Independent fresh-context verification (`cwn-verify`) is required for Tier 3 before completion. [L8]

## Testing Strategy

### Test Seams

- **Dist audit (primary automated content seam):** `scripts/verify-dist.mjs` inspects `dist/`
  after `npm run build` using Node built-ins only; it deterministically checks assets, links,
  structure, copy invariants, marquees and SEO. [L8] [L10] [L13]
- **Playwright smoke (behavioral/responsive seam):** `tests/e2e/smoke.spec.ts` runs against a
  fresh `astro preview` at 1440×900, 1280×800, 1024×768 and 390×844 and verifies runtime behavior,
  pinned-header transitions, hover colors, default avatar placeholder, hidden-scrollbar scrolling,
  zero overflow, console/network health and saves screenshots. [L8] [L15] [L18] [L20]
- **Unit/content tests:** Node-based `tests/unit/*.test.mjs` validate data contracts and built
  HTML (links, 2 projects including PJ Distributer, 3 testimonials including the default avatar,
  copy invariants, desktop punctuation). [L2] [L8]
- **Type checking (data contract seam):** `astro check` validates `.astro` components and the
  typed data files. [L2] [L8]
- **Manual visual review:** compare Playwright screenshots at 1440px and 390px (and a laptop
  width such as 1280px) against the latest exports `Assets\Portfolio website -desktop.png` and
  `Assets\Portfolio website -mobile.png`; the render must match the Figma frames with no
  undocumented differences. [L11] [L19] [L20]

### `npm run verify` — Dist Audit Checks (`scripts/verify-dist.mjs`)

Fails non-zero with a clear violation list if any check fails:

1. `dist/index.html`, `dist/robots.txt`, `dist/favicon.svg`, `dist/og-image.png` exist. [L7] [L10]
2. No file in `dist/` (`.html`, `.css`, `.js`) contains `figma.com`, `fonts.googleapis.com` or
   `fonts.gstatic.com`. [L3]
3. Every local `src`/`href`/`srcset`/CSS `url(...)` asset reference resolves to a file in `dist/`
   (ignoring `#fragment`, `mailto:` and external `http(s)` links). [L8]
4. No external stylesheet/script/font `<link>` or `<script src>` to an `http(s)` host in
   `dist/index.html`. [L3]
5. Exactly one `<h1>` containing "I’m Rahim Shah, I think before design."; `<html lang="en">`. [L1] [L8]
6. Every `<img>` has an `alt` attribute; content images have non-empty alt; the decorative glow
   has `alt=""` and `aria-hidden="true"`. [L8]
7. Anchors exist: `id="work"`, `id="testimonials"`, `id="contact"`, `id="about"`, `id="top"`; nav
   links target `#work`, `#testimonials`, `#contact`, `#about` (desktop, and mobile header has
   only the `#contact` CTA); back-to-top has `href="#top"` and accessible name "Back to top". [L8]
   [L15]
8. Structure: exactly 2 elements with `data-project-card`; card 1 title is "Agrimate AI -
   AI-powered mobile app to manage crops easier and specific." and card 2 title is "PJ Distributer
   - Website redesign for higher conversion to make more sales."; card 2 image resolves to the
   local PJ Distributer asset and card 1 to the Agrimate asset; exactly 3 elements with
   `data-testimonial`; exactly 1 element containing the static "Coming soon" text (inside card
   2); "See live" text appears inside both cards and "Read case study →" inside card 1; none of
   those three project link labels is an `<a>` (no project link anchors, no project URLs);
   "Worked with →" label present; marquee tracks contain two copies (one `aria-hidden="true"`).
   [L1] [L6] [L12] [L14] [L17] [L18]
9. Links: both "Let's talk on your project" CTAs and the header "Let's talk →" as specified; both
   primary CTAs have `href="https://calendly.com/rahimshah-mandozay/15-minute-call"` and
   `target="_blank" rel="noopener noreferrer"`; "View resume" has the Google Drive URL with
   `target="_blank" rel="noopener noreferrer"`; LinkedIn anchor has
   `https://www.linkedin.com/in/rahimshahmandozay` and X(Twitter) anchor has
   `https://x.com/rsmandozay`, both with `target="_blank" rel="noopener noreferrer"`; exactly one
   `mailto:rahimshah.mandozay@gmail.com` anchor for the email line; no `href="#"`; no `<form>`
   elements; header "Let's talk →" links to `#contact`. [L4] [L5] [L14]
10. Copy invariants verbatim: "Think, sketch, and me + AI = extradentary result. Logical right?",
    "Content creater at Hoshaan", "A 22 years old designer", "PJ Distributer - Website redesign
    for higher conversion to make more sales.", "A simple way is to book a call", "In this call,
    we will discuss on how some small fixes and tweaks could make a big impact on your product. A
    short 15 min call, big impact.", "2+ years of experience in the industry" not followed by a
    period, and the About bio ending exactly "...that’s why I like it.." (double period). Desktop
    punctuation is used in the single built page at every viewport. [L6]
11. Testimonials: one `🇹🇷` and two `🇦🇫`; names Muhammad Nabi, Shekiba Naseri, Rahim Dad Azimi;
    positions "Founder of codewithnabi.dev", "CEO of Talentforge hub", "Content creater at
    Hoshaan"; exactly two avatar `<img>` elements with alts "Portrait of Muhammad Nabi" and
    "Portrait of Rahim Dad Azimi"; exactly one `[data-avatar-placeholder]` element (Shekiba
    Naseri's card) containing no `<img>`, with no text/initials, styled as a 56px circle with
    background `#F4F7F2`. [L6] [L12] [L18]
12. Fonts: `dist/` contains bundled `.woff2` (or `.woff`) Inter files referenced by local CSS and
    declares weight 350/400/500 usage; no Google Fonts host strings. [L3]
13. SEO: non-empty `<title>` and description; canonical/`og:title`/`og:description`/`og:url`/
    `og:image`/`twitter:card`/`twitter:title`/`twitter:description`/`twitter:image` present;
    canonical and `og:url` equal the effective `SITE_URL` origin + `/` (default
    `https://rahimshah.example/`); `og:image` and `twitter:image` are absolute URLs ending in
    `/og-image.png`; favicon link points to `/favicon.svg`. [L10] [L13]

### `npm run test:e2e` — Playwright Smoke Scenarios

Config: `playwright.config.ts` Chromium only, `webServer` = fresh `npm run build && npm run
preview` on `127.0.0.1:4321`, `reuseExistingServer: true`; screenshots saved full-page to
`test-results/screenshots/{desktop-1440,laptop-1280,tablet-1024,mobile-390}.png`. [L8]

For **every viewport** (1440×900, 1280×800, 1024×768, 390×844):

- Loads with zero console errors and zero failed (≥400) or failed network requests; all fonts and
  images are same-origin. [L3] [L8]
- No horizontal page overflow: `document.documentElement.scrollWidth <= window.innerWidth`. [L8]
  [L20]
- Hero `h1` visible with "I’m Rahim Shah, I think before design."; `#work`, `#testimonials`,
  `#contact`, `#about` exist and scroll into view when navigated. [L8] [L11]
- Exactly 2 project cards and 3 testimonial cards. Card 1 title is "Agrimate AI - AI-powered
  mobile app to manage crops easier and specific."; card 2 title is "PJ Distributer - Website
  redesign for higher conversion to make more sales." with the PJ Distributer laptop image
  loaded. Exactly one "Coming soon" (on card 2); card 1 has no visible "Coming soon"; both cards
  show "See live" and card 1 shows "Read case study →", and all three labels are plain elements
  with no `href` (zero project link anchors in the project section).
- The "View resume" button is visible with the Google Drive href, `target="_blank"` and `rel`
  containing `noopener noreferrer`; both "Let's talk on your project" CTAs have the Calendly href,
  `target="_blank"` and `noopener noreferrer`; the email link is
  `mailto:rahimshah.mandozay@gmail.com`; the LinkedIn link has the LinkedIn href and the
  X(Twitter) link has `href="https://x.com/rsmandozay"`, both with `target="_blank"` and `rel`
  containing `noopener noreferrer`; no `a[href="#"]` exists; no `<form>` exists. [L4] [L5] [L14]
- Testimonials: the Shekiba Naseri card shows a `[data-avatar-placeholder]` element that is
  visible, 56×56px, has computed `background-color: rgb(244, 247, 242)`, has no text content and
  contains no `<img>`; the Muhammad Nabi and Rahim Dad Azimi cards each show an `<img>` avatar
  with non-empty alt text. [L12] [L18]
- Copy at every viewport: the About subheading is exactly "2+ years of experience in the
  industry" (no trailing period) and the bio text ends with "it.." (double period). [L6]
- Header at scroll 0: is in flow (not `position: fixed`), dark background; after scrolling so
  `#work` reaches the top zone, header is fixed to the top with white background and dark text;
  after scrolling back near the top, header is no longer fixed. [L15]
- Reduced-motion check (context with `reducedMotion: 'reduce'`): marquee elements have no running
  animation and transitions are disabled. [L9] [L17]

Viewport-specific:

- **1440 (desktop):** nav links Work / Testimonials / Contact / About are visible with the right
  `href`s; no hamburger button exists; desktop hero portrait asset is visible; hero tag strip is
  visible and its track has a running animation; "Worked with →" label is visible and not
  animated while the logo track is animated; project grid has 2 columns (card 1 Agrimate and card
  2 PJ Distributer share a row); testimonials have 3 columns; Contact box has rounded corners and
  horizontal inset; About portrait box is 148×148. Clicking "Work" lands `#work` visibly below
  the pinned header. Hovering a card image changes its transform scale; hovering the About
  portrait changes its transform scale; hovering a primary "Let's talk on your project" button
  yields a transparent background, a 2px solid `rgb(211, 255, 0)` border and `rgb(211, 255, 0)`
  label; hovering "View resume" yields a transparent background, a 2px solid `rgb(31, 31, 31)`
  border and a white label; neither hover changes the button's bounding box. [L16] [L17] [L18]
  [L19]
- **1280 (laptop):** desktop layout retained and scaled; no horizontal overflow; header follows
  the same pin/unpin rule; content sizes shrink with the viewport. [L20]
- **1024 (tablet tier):** no horizontal overflow; layout intact; header follows the same
  pin/unpin rule. [L15] [L20]
- **390 (mobile):** header contains "Available" + green dot and "Let's talk →" only; no nav links
  and no hamburger; hero order is portrait image → h1 → description → primary "Let's talk on your
  project" → "View resume", both buttons full-width; tag strip is hidden; "Worked with →" label
  is hidden while the logo track animates/clips; Work cards stack in one column with card 1
  Agrimate above card 2 PJ Distributer; testimonials form a horizontal scroll strip
  (`scrollWidth > clientWidth`) with hidden scrollbar styling, one card per snap, and scrolling
  the strip moves to the next card without changing page `scrollLeft`/overflow; Contact box spans
  the full viewport width with zero side inset and hides the description; About portrait box is
  74×74; back-to-top is 48×48; Shekiba's placeholder circle stays 56×56. [L18] [L19] [L20]

### Acceptance Criteria

- **AC1 — Build & scripts:** `npm run check` exits 0 with zero errors; `npm run build` exits 0 and
  emits `dist/index.html`; `npm run verify` exits 0; `npm run test:e2e` exits 0. [L8]
- **AC2 — Structure & copy:** one `<h1>`; sections `work`, `testimonials`, `contact`, `about`;
  exactly 2 project cards — card 1 Agrimate AI (`case-study`), card 2 "PJ Distributer - Website
  redesign for higher conversion to make more sales." (`coming-soon`, one static grey "Coming
  soon"); 3 testimonials with the exact titles/descriptions/names/positions/flags, with Shekiba
  Naseri using the default placeholder avatar; all copy invariants verbatim with desktop
  punctuation at every viewport ("industry" without period; bio ends "it.."). [L1] [L6] [L14]
  [L18]
- **AC3 — Self-contained assets & fonts:** zero occurrences of `figma.com`,
  `fonts.googleapis.com` or `fonts.gstatic.com` in `dist/`; all local asset references resolve;
  Inter 350/400/500 bundled locally; hero, Agrimate, PJ Distributer, testimonial, logo, dot, glow
  and About assets derive from the exported Figma files per the Asset Manifest; Shekiba's card
  has no avatar image request and uses the CSS placeholder circle. [L3] [L12] [L18]
- **AC4 — Supplied links:** both primary CTAs → Calendly; "View resume" → Google Drive; email
  line → `mailto:`; LinkedIn → LinkedIn profile; X(Twitter) → `https://x.com/rsmandozay`; all
  external anchors use `target="_blank" rel="noopener noreferrer"`; no project links exist for
  either project, so "See live" (both cards) and "Read case study →" (card 1) render as plain
  text with no `href`; no `href="#"`; no `<form>`; "Coming soon" is static text. [L4] [L5] [L14]
- **AC5 — Header & navigation:** desktop nav links + CTA; mobile only Available + dot and "Let's
  talk →" with no hamburger/nav links; in-flow dark over hero, pinned fixed white from `#work`
  onward, unpinned above; no layout shift; anchor scroll offset works. Verified by Playwright. [L9]
  [L15]
- **AC6 — Marquee & motion:** hero tags loop seamlessly on desktop and are hidden on mobile; the
  logo track loops seamlessly with "Worked with →" fixed on desktop and hidden on mobile;
  reduced-motion stops animation. [L9] [L17]
- **AC7 — Hover & focus:** on hover-capable devices project card images and the About portrait
  scale slightly; primary buttons become transparent with a 2px `#D3FF00` border and `#D3FF00`
  label; "View resume" becomes transparent with a 2px `#1F1F1F` border and white label (border
  matches each button's own fill color); focus-visible outlines exist on all interactive
  elements; no layout shift. [L9] [L16]
- **AC8 — Testimonials:** reusable card with title/description/image/flag/name/position; missing
  image falls back to the default 56px `#F4F7F2` placeholder circle (Shekiba Naseri); desktop
  3-column row; mobile horizontal snap strip showing one card per snap with the next card
  peeking and no visible scrollbar; no page-level horizontal overflow. [L12] [L18] [L20]
- **AC9 — Responsive layout:** 1440px and 390px match the Figma frames; laptop widths
  1025–1439px scale fluidly with no overflow; ≤1024px and ≤768px tiers applied as specified;
  Contact box full-bleed on mobile; hero image-first on mobile; Work one column on mobile. [L19]
  [L20]
- **AC10 — SEO:** title, description, canonical, OG/Twitter tags, local `og-image.png`,
  `favicon.svg`, `robots.txt`, `lang="en"` verified; `SITE_URL` override changes canonical/OG
  origin on rebuild; default uses `https://rahimshah.example`. [L10] [L13]
- **AC11 — Data-driven extensibility:** temporarily filling project URLs (a `liveUrl` and card
  1's `caseStudyUrl`) and appending a third project object makes the matching project labels
  become external anchors and adds a new row after rebuild with no `.astro` edits (then restored);
  recorded as evidence. [L1] [L5] [L14]
- **AC12 — Git hygiene, docs & security boundary:** `.gitignore` excludes `node_modules/`,
  `dist/`, `.astro/`, test artifacts and `.env*`; README documents `SITE_URL`, content editing,
  asset mapping and verification commands; fresh review confirms no secrets, no third-party
  runtime requests, no forms, correct outbound URLs/`rel` attributes, and human approval recorded
  for Auth & Security. [L4] [L7] [L8] [L13]

### Required Verification Gates (Tier 3 — Comprehensive)

- **`static_and_unit_tests` (REQUIRED):** `npm run check` && `npm run build` && `npm run verify` &&
  `npm run test:e2e` — type checking, build, dist audit and Playwright smoke (1440/1280/1024/390).
  [L8]
- **`security_diff_scan` (REQUIRED):** `cwn review --repo . --base main --head HEAD --json` —
  secret/injection/weakened-test diff scan. [L7] [L8]
- **`independent_fresh_review` (REQUIRED):** fresh-context verification with saved evidence
  (command output, audit summary, screenshots at 1440/1280/1024/390 and comparison notes against
  the Figma reference PNGs). [L8] [L11]
- **`human_approval_gate` (REQUIRED):** explicit human approval for the Auth & Security gate
  before completion. [L7] [L8]
- **Not applicable:** `architecture_check` (non-Flutter; structure verified by review),
  `database_migration_and_rls` (no database), `performance_regression` (no hot path; static
  assets only). [L1] [L2]
- Project memory note: `cwn plan` reported 0 verified memory entries / 0 retro lessons at
  planning time (greenfield). [L8]

## Open Questions

None. All previously open items are resolved and reflected in the requirements above:
X(Twitter) is `https://x.com/rsmandozay`; there are no project links for either project, so the
"See live" (both cards) and "Read case study →" (card 1) labels stay visible as plain non-anchor
text [L5] [L14]; the second project is PJ Distributer with title "PJ Distributer - Website
redesign for higher conversion to make more sales.", the `Casestudy - pjdistributer.svg` image
and `coming-soon` type [L6] [L12]; Shekiba Naseri has no photo, so missing testimonial images use
the default 56px `#F4F7F2` circle placeholder [L12] [L18]; button hover keeps the middle
transparent with a 2px border in each button's own fill color (primary `#D3FF00`, "View resume"
`#1F1F1F`) [L16]; and punctuation follows the desktop frame at every viewport [L6].

## Future Inputs (Non-Blocking, No Code Changes Needed)

- Optional project URLs (currently intentionally none) → `projects[].liveUrl` /
  `projects[].caseStudyUrl`; the existing labels then become external anchors automatically.
- Optional photo for Shekiba Naseri → set `image` / `imageAlt` on her testimonial; the default
  placeholder is replaced automatically.
- Production domain → set `SITE_URL` at build/deploy time (replaces `https://rahimshah.example`).
- Optional later copy cleanups (e.g. "extradentary", "Content creater") — only with explicit
  approval; not part of this spec. [L6]
