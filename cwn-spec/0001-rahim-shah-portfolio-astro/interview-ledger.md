---
type: Interview Ledger
parent: spec.md
spec_id: 0001-rahim-shah-portfolio-astro
title: Rahim Shah Portfolio (Astro)
profile: general
architecture_preset: modular
risk_tier: 3
created_at: "2026-12-26T17:20:10.194Z"
updated_at: "2026-12-29T18:22:57.857Z"
cwn_schema: 1
---

## Records

### L1
- **Status:** current
- **Question:** What should the first version of the Astro site contain?
- **Recommended Answer:** Single-page portfolio rebuilt from the Figma desktop (1440px) and mobile frames, with the exact links, sections and responsive behavior in the brief
- **Answer:** Single-page portfolio rebuilt from the Figma desktop (1440px) and mobile frames, with the exact links, sections and responsive behavior in the brief
- **Decision:** v1 is a single-page portfolio: Header, Hero (moving tags, portrait with shadow background, CTAs), a non-section client-logo marquee, Work showcase (2 reusable project cards in a 2-column grid; additional projects added later stack in new rows; 1 column on mobile), Testimonials (3 reusable cards), Contact box, About, and Footer. The four nav anchors are Work, Testimonials, Contact, About. All visual design, copy, sizing and spacing come from the Figma frames and exported PNG/assets, not from the legacy index.html.
- **Constraints:**
  - Single landing page
  - Five sections: Work, Testimonials, Contact, About, plus Home/hero
  - Two initial project cards; more stack in new rows
- **Negative Requirements:**
  - No CMS, no blog, no backend or auth, no multi-language in v1
  - No extra pages
  - No invented sections or design elements
- **Reason:** Re-supplied brief and Figma exports show 2 initial project cards and no mobile hamburger menu; prior L1 recorded 4 project cards from legacy index.html.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Single-page portfolio matching index.html sections" | Decision="v1 is a single-page portfolio with Hero, client logos, Work grid (4 project cards), Testimonials (3), Contact, About, and Footer, matching index.html content and design."

### L2
- **Status:** current
- **Question:** How should the Astro codebase be structured?
- **Recommended Answer:** Astro static output, component-based, typed data, vanilla JS only where CSS cannot do it
- **Answer:** Astro static output, component-based, typed data, vanilla JS only where CSS cannot do it
- **Decision:** Use Astro static output (output: static) with no UI framework. Organize as src/layouts/BaseLayout.astro, one .astro component per section/component under src/components/ (Header, Hero, ClientLogos, Work, ProjectCard, Testimonials, TestimonialCard, Contact, About, Footer, Button), src/pages/index.astro composing sections, typed content under src/data/ (site.ts, projects.ts, testimonials.ts, clients.ts), and design tokens/global CSS under src/styles/. Marquees use CSS keyframes with a duplicated aria-hidden track; only the sticky header state uses a small vanilla JS script. There is no mobile hamburger menu.
- **Constraints:**
  - Static output, no React/Vue/Svelte
  - Astro components + typed TS data files
  - CSS keyframe marquees; small vanilla JS only for the pinned header state
- **Negative Requirements:**
  - No UI framework islands
  - No animation or carousel libraries
  - No client-side routing
- **Reason:** Remove the mobile hamburger menu (the brief and mobile Figma show none) and add the CSS marquee/sticky header seams.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Component-based Astro, static site" | Decision="Use Astro static output with no UI framework. Organize as src/layouts/BaseLayout.astro, one .astro component per section under src/components/, src/pages/index.astro composing sections, typed content data under src/data/, and design tokens/global CSS under src/styles/. Keep mobile menu as vanilla JS. Architecture preset remains modular."

### L3
- **Status:** current
- **Question:** How should images and fonts be handled in the Astro build?
- **Recommended Answer:** A. Localize everything
- **Answer:** Localize all Figma exports into the repo; self-host Inter for weights 350, 400 and 500
- **Decision:** Convert every asset exported from Figma in C:\Users\rahim\Desktop\Assets for portfolio\Assets (hero portraits with shadow for desktop and mobile, project/case-study images, testimonial avatars, client logos, green dot, contact glow, about photo) into local files under public/images. Self-host Inter via @fontsource-variable/inter or local woff2 so weights 350 (light), 400 (regular) and 500 (medium) render exactly as in Figma; no Google Fonts or Figma URLs at runtime. Images keep the exported aspect ratio and visual content.
- **Constraints:**
  - All assets served from the site origin
  - Inter 350/400/500 self-hosted locally
- **Negative Requirements:**
  - No hotlinked figma.com asset URLs at runtime
  - No Google Fonts runtime requests
  - No screenshot cropping when an exported asset exists
- **Reason:** Brief specifies Inter 350/400/500 and supplies explicit exported asset files; prior L3 used 300/400/500/700 and legacy Figma URLs.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Localize everything" | Decision="Download all Figma-hosted images, logos, and icons into public/images (optimize heavy photos to WebP where fidelity holds), and self-host the Inter font (e.g. @fontsource/inter or local woff2). Built site has zero runtime dependency on figma.com or Google Fonts."

### L4
- **Status:** current
- **Question:** How should contact work in v1?
- **Recommended Answer:** Primary CTAs link to Calendly; the contact email line is mailto
- **Answer:** Primary CTAs link to Calendly; the contact email line is mailto
- **Decision:** Both primary buttons labelled “Let’s talk on your project” (Hero and Contact box) link to https://calendly.com/rahimshah-mandozay/15-minute-call in a new tab (target=_blank, rel=noopener noreferrer). The Contact email line (“Or write me at” + rahimshah.mandozay@gmail.com) is a mailto: link. The header CTA “Let’s talk →” scrolls to #contact. No contact form, no embedded booking widget, no backend.
- **Constraints:**
  - Both primary “Let’s talk on your project” CTAs link to the Calendly URL
  - Contact email line uses mailto:rahimshah.mandozay@gmail.com
- **Negative Requirements:**
  - No contact form
  - No embedded Calendly/booking widget or third-party runtime script
- **Reason:** User brief explicitly directs the primary CTA to Calendly and the email line to the email address; prior L4 was mailto-only.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Mailto only" | Decision="Contact uses mailto:rahimshah.mandozay@gmail.com on both the main Let us talk button and the email address line. No contact form, no third-party booking service, no backend in v1."

### L5
- **Status:** current
- **Question:** How should supplied and missing URLs be handled?
- **Recommended Answer:** Store every URL in typed data; link supplied URLs; keep project link labels as plain text since no project URLs exist
- **Answer:** Store every URL in typed data; link supplied URLs (Calendly, Drive, mailto, LinkedIn, X); keep project link labels as plain text since no project URLs exist
- **Decision:** All link destinations live in typed data (src/data/site.ts, src/data/projects.ts). Supplied URLs: View resume -> https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing ; Let’s talk on your project (hero and contact) -> https://calendly.com/rahimshah-mandozay/15-minute-call ; LinkedIn -> https://www.linkedin.com/in/rahimshahmandozay ; X(Twitter) -> https://x.com/rsmandozay . Supplied external links open in a new tab with target=_blank rel=noopener noreferrer. URLs are trimmed; a label renders as an anchor only when its URL is non-empty. The user confirmed there are no project links for either project (no See live URLs and no case-study URL): those labels stay visible as in Figma as plain non-anchor text with no href, and become links automatically if URLs are added later.
- **Constraints:**
  - All link destinations are data-driven from site.ts/projects.ts
  - External links open in a new tab with target=_blank rel=noopener noreferrer
  - Supplied URLs: Calendly (primary CTAs), Google Drive (View resume), mailto (email line), LinkedIn, https://x.com/rsmandozay (X(Twitter))
- **Negative Requirements:**
  - Do not render dead placeholder href values
  - Do not invent URLs
- **Reason:** Follow-up: X link supplied as x.com/rsmandozay; user confirmed there are no project links for either project.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Use real URLs where provided; hide links with no URL yet" | Decision="Store all links in typed data files (src/data/site.ts and src/data/projects.ts). Render each link only when its URL is non-empty. Since no real URLs were supplied yet, build v1 with those links hidden; resume button hides, project cards show title/Coming soon only, footer shows only socials with URLs. Filling in URLs later must not require component changes."
  - Superseded (2026-12-29): Answer="Store every URL in typed data; render real links for supplied URLs; never invent links for missing URLs" | Decision="All link destinations live in typed data (src/data/site.ts, src/data/projects.ts). Supplied URLs: View resume -> https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing ; Let’s talk on your project (hero and contact) -> https://calendly.com/rahimshah-mandozay/15-minute-call ; LinkedIn -> https://www.linkedin.com/in/rahimshahmandozay . Supplied external links open in a new tab with target=_blank rel=noopener noreferrer. URLs are trimmed; a label renders as an anchor only when its URL is non-empty. URLs not supplied in the brief (X(Twitter), project See live destinations, project 1 Read case study destination) are listed in Open Questions: their labels stay visible as in Figma as plain non-anchor text with no href and become links automatically once URLs are added."

### L6
- **Status:** current
- **Question:** How should v1 treat copy and content anomalies?
- **Recommended Answer:** Preserve Figma copy verbatim; desktop punctuation at every viewport; no invented or corrected copy
- **Answer:** Preserve Figma copy verbatim; desktop punctuation at every viewport; no invented or corrected copy
- **Decision:** Preserve every visible string verbatim from the Figma frames and exports, including “extradentary”, “Content creater at Hoshaan”, “A 22 years old designer”, and exact project titles such as “PJ Distributer - Website redesign for higher conversion to make more sales.”. Punctuation follows the desktop Figma frame at every viewport: “2+ years of experience in the industry” has no trailing period and the About bio ends with a double period (“it..”). Each testimonial shows exactly one flag emoji, name and position. Do not rewrite, correct, translate or pad copy without explicit approval.
- **Constraints:**
  - Copy fidelity matches the Figma frames/exports verbatim
  - Punctuation follows the desktop Figma frame at all viewports
  - Each testimonial shows one flag emoji, name and position
- **Negative Requirements:**
  - Do not rewrite, correct or pad testimonials, marketing copy or labels without approval
- **Reason:** Follow-up: user directed punctuation to follow the desktop frame at all viewports.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Preserve copy verbatim; remove the duplicated flag emoji only" | Decision="Preserve all portfolio copy verbatim from index.html including testimonials and duplicate Work cards. Only fix the duplicated Turkey flag emoji in Muhammad Nabi name line. Keep duplicate project cards as data in projects.ts so they can be swapped without component changes."
  - Superseded (2026-12-29): Answer="Preserve Figma copy verbatim; no invented or corrected copy" | Decision="Preserve every visible string verbatim from the Figma frames and exports, including “extradentary”, “Content creater at Hoshaan”, “A 22 years old designer”, the double period ending the About bio, and the exact project titles. Each testimonial shows exactly one flag emoji, name and position. Do not rewrite, correct, translate or pad copy without explicit approval."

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
- **Answer:** Build + type-check + local automated audit and Playwright smoke checks for the Figma/brief behavior
- **Decision:** Ship npm run check (astro check), npm run build, npm run verify (Node dist audit: zero figma.com/Google Fonts references; every local asset resolves; bundled local Inter font files; one h1; image alts; exactly 2 [data-project-card] with card 2 titled “PJ Distributer - Website redesign for higher conversion to make more sales.” and exactly 3 [data-testimonial]; exactly one Coming soon; both primary CTAs href to the Calendly URL; View resume hrefs to the Google Drive URL; LinkedIn href; X(Twitter) href https://x.com/rsmandozay; mailto email line; no href=#; See live on both cards and Read case study → on card 1 present as plain non-anchor text with no project URLs; Shekiba testimonial renders the default [data-avatar-placeholder] circle; marquee tracks present with fixed Worked with label; contact glow local; SEO tags) and npm run test:e2e (Playwright Chromium at 1440x900, 1280x800, 1024x768 and 390x844: zero console/failed requests, same-origin assets, no page-level horizontal overflow, anchors scroll into view, header in flow dark at top then fixed white from #work onward and back, mobile header shows only Available + Let’s talk → with no nav links, 2 project cards, 3 testimonials, mobile testimonial strip scrollable with hidden scrollbar, default Shekiba avatar placeholder, hover colors — primary transparent with 2px #D3FF00 border, View resume transparent with 2px #1F1F1F border — desktop punctuation on all viewports, hero and contact CTA hrefs, screenshots saved). All verification runs locally with no CI dependency.
- **Constraints:**
  - Verification runs locally via npm scripts with no CI dependency
- **Negative Requirements:**
  - No skipped, disabled or external-host-dependent tests
- **Reason:** Follow-up resolutions: X link, no project URLs, PJ Distributer card content, default testimonial avatar, hover border colors, desktop punctuation.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Build + type-check + automated smoke checks" | Decision="Ship npm run check (astro check), npm run build, npm run verify (Node script auditing dist for no figma.com or fonts.googleapis.com references, existing local assets, one h1, image alt text, mailto links, absent hidden links), and npm run test:e2e (Playwright smoke at 1440, 1024, 390 widths: mobile menu click/Escape/focus, anchor targets, no horizontal overflow, section visibility, screenshots)."
  - Superseded (2026-12-29): Answer="Build + type-check + local automated audit and Playwright smoke checks for the Figma/brief behavior" | Decision="Ship npm run check (astro check), npm run build, npm run verify (Node dist audit: zero figma.com/Google Fonts references; every local asset resolves; bundled local Inter font files; one h1; image alts; exactly 2 [data-project-card] and 3 [data-testimonial]; exactly one Coming soon; both primary CTAs href to the Calendly URL; View resume hrefs to the Google Drive URL; LinkedIn href; mailto email line; no href=#; marquee tracks present with fixed Worked with label; contact glow local; SEO tags) and npm run test:e2e (Playwright Chromium at 1440x900, 1024x768 and 390x844: zero console/failed requests, same-origin assets, no page-level horizontal overflow, anchors scroll into view, header in flow dark at top then fixed white from #work onward and back, mobile header shows only Available + Let’s talk → with no nav links, 2 project cards, 3 testimonials, mobile testimonial strip scrollable with hidden scrollbar, hero and contact CTA hrefs, screenshots saved). All verification runs locally with no CI dependency."

### L9
- **Status:** current
- **Question:** What should the interaction and motion scope be?
- **Recommended Answer:** Brief-specified motion and hover feedback; reduced-motion safe
- **Answer:** Brief-specified motion and hover feedback; reduced-motion safe
- **Decision:** Interactions and motion: (1) continuous horizontal marquee for hero tags (desktop only) and client logos (label Worked with → stays fixed); (2) header sits in normal flow, dark, over the hero and scrolls away, then appears fixed to the top with a white background and dark text from the moment #work reaches the top of the viewport through the rest of the page, returning to the in-flow dark header when scrolling back above #work, on desktop and mobile; (3) smooth scrolling for anchor links with scroll-margin-top equal to the header height; (4) hover on project card images and the About photo scales slightly; hover on primary buttons and View resume turns them into an empty background with a 2px border; (5) visible :focus-visible styles on all interactive elements. Under prefers-reduced-motion: reduce, marquees stop and transitions/smooth scrolling are disabled. Responsive typography/spacing across laptop widths. No scroll-reveal animations.
- **Constraints:**
  - prefers-reduced-motion disables marquees, transitions and smooth scrolling
  - Pinned header state applies on desktop and mobile
- **Negative Requirements:**
  - No scroll-reveal animations
  - No animation libraries
  - No mobile hamburger menu
- **Reason:** Brief specifies marquees, a nav that turns white and pins at My recent showcase, card/photo hover scale, and 2px outline button hover; prior L9 omitted them and referenced the hamburger menu.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Parity + accessible micro-feedback" | Decision="Keep the existing interactions and motion (smooth scroll, mobile menu open/close, reduced-motion handling). Add only unobtrusive hover and focus-visible states on links, buttons, and cards. No scroll-reveal animations and no animation libraries."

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
- **Recommended Answer:** Figma desktop + mobile frames and their exported assets are the sole design source of truth; the brief defines behavior
- **Answer:** Figma desktop + mobile frames and their latest exported assets are the sole design source of truth; the brief defines behavior
- **Decision:** The Figma file “Rahim Shah’s background” frames — desktop node-id 513-2 (1440px design width) and mobile node-id 513-3138 — together with the latest exported PNGs C:\Users\rahim\Desktop\Assets for portfolio\Assets\Portfolio website -desktop.png (1476×3977) and C:\Users\rahim\Desktop\Assets for portfolio\Assets\Portfolio website -mobile.png (390×3334) and the exported assets in C:\Users\rahim\Desktop\Assets for portfolio\Assets are the only source for layout, colors, typography, spacing, imagery and copy. The 2026-12-29 replacement PNGs (PJ Distributer card, Shekiba default avatar circle) supersede the earlier exports. Where the brief describes behavior that a static frame cannot show (sticky header, hover, marquee, link targets, responsive scaling), the brief governs. Legacy C:\Users\rahim\Desktop\Portolio\index.html is an old export and is NOT authoritative. Nothing is added that is not in Figma or the brief.
- **Constraints:**
  - Figma desktop node-id 513-2 (1440px) and mobile node-id 513-3138; latest exported PNGs and assets live under C:\Users\rahim\Desktop\Assets for portfolio\Assets
  - Legacy index.html is NOT authoritative
- **Negative Requirements:**
  - No invented elements, copy or styling beyond Figma and the brief
  - Do not modify Figma
- **Reason:** Follow-up: user replaced the desktop and mobile PNG exports with updated versions under the Assets folder (PJ Distributer card, default avatar).
- **Answer History:**
  - Superseded (2026-12-29): Answer="C. Screenshots for visuals only, index.html for behavior/content" | Decision="Use the two design screenshots in C:\Users\rahim\Desktop\Portfolio as the visual styling reference (colors, typography, spacing, visual treatment per section). Use index.html for content and behavior: keep 4 Work cards in the 2-column grid, keep the mobile hamburger menu with section links at the 1024px tier, and keep emoji flags in testimonials (with the duplicated flag removed per L6). Intermediate breakpoints (1024 and 768) follow index.html."
  - Superseded (2026-12-29): Answer="Figma desktop + mobile frames and their exported assets are the sole design source of truth; the brief defines behavior" | Decision="The Figma file “Rahim Shah’s background” frames — desktop node-id 513-2 (1440px design width) and mobile node-id 513-3138 — together with the exported PNGs C:\Users\rahim\Desktop\Assets for portfolio\Portfolio website -desktop.png and Mobile responsive.png and the exported assets in C:\Users\rahim\Desktop\Assets for portfolio\Assets are the only source for layout, colors, typography, spacing, imagery and copy. Where the brief describes behavior that a static frame cannot show (sticky header, hover, marquee, link targets, responsive scaling), the brief governs. Legacy C:\Users\rahim\Desktop\Portolio\index.html is an old export and is NOT authoritative. Nothing is added that is not in Figma or the brief."

### L12
- **Status:** current
- **Question:** How should images be sourced for the site?
- **Recommended Answer:** Use the exported Figma assets directly; no screenshot cropping or temporary stand-ins
- **Answer:** Use the exported Figma assets directly; no screenshot cropping, no stand-ins for existing exports, CSS placeholder for missing avatar
- **Decision:** Use the files exported from Figma under C:\Users\rahim\Desktop\Assets for portfolio\Assets as the source of every image: Casestudy - agrimateai.svg (card 1, Agrimate AI) and Casestudy - pjdistributer.svg (card 2, PJ Distributer), Comment - M. Nabi Rahmani.svg and Comment - Rahim Dad Azimi.svg (testimonial avatars for Muhammad Nabi and Rahim Dad Azimi; Shekiba Naseri has no photo and uses the CSS default placeholder circle), Company logo - talentforgehub.svg and Company logo - alhabibhabibi.svg (client logos), Contact me box center shadow.svg (contact glow), Footer pic - Rahim Shah.svg (about portrait box), green dot.svg (availability dot), and the hero portraits with shadow for desktop and mobile. Heavy SVGs may be converted to web-friendly local files only when visual fidelity is preserved. Do not crop project images from the reference screenshots.
- **Constraints:**
  - Asset paths are data-driven in src/data/site.ts and src/data/projects.ts
- **Negative Requirements:**
  - No broken or remote image URLs
  - No screenshot-derived crops or placeholder stand-ins for existing exports
- **Reason:** Follow-up: second project confirmed as PJ Distributer using Casestudy - pjdistributer.svg; Shekiba has no avatar export and uses a default CSS placeholder.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Crop from the reference screenshot now, swap later" | Decision="Extract the 640x640 Agrimate field photo from the desktop reference screenshot at C:\Users\rahim\Desktop\Portfolio\Portfolio website -desktop.png and save it to public/images/agrimate-field.png. Use the same extracted image as a temporary stand-in for public/images/agrimate-phone.png (cards 2 and 3) since no phone-only asset exists in the references. Keep both paths data-driven in projects.ts so originals can be dropped in later without code changes."
  - Superseded (2026-12-29): Answer="Use the exported Figma assets directly; no screenshot cropping or temporary stand-ins" | Decision="Use the files exported from Figma under C:\Users\rahim\Desktop\Assets for portfolio\Assets as the source of every image: Casestudy - agrimateai.svg and Casestudy - pjdistributer.svg (project/case-study images), Comment - M. Nabi Rahmani.svg and Comment - Rahim Dad Azimi.svg (testimonial avatars), Company logo - talentforgehub.svg and Company logo - alhabibhabibi.svg (client logos), Contact me box center shadow.svg (contact glow), Footer pic - Rahim Shah.svg (about portrait box), green dot.svg (availability dot), and the hero portraits with shadow for desktop and mobile. Heavy SVGs may be converted to web-friendly local files only when visual fidelity is preserved. Do not crop project images from the reference screenshots and do not use placeholder stand-ins."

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
- **Question:** How should link-driven elements behave when a URL is not supplied?
- **Recommended Answer:** Keep Figma labels visible; project link labels have no URLs and stay plain text; never emit href=#
- **Answer:** Keep Figma labels visible; project link labels have no URLs and stay plain text; never emit href=#
- **Decision:** All Figma elements and labels stay visible regardless of URL availability. When a URL is present in data, the label renders as an anchor with that href (external links open in a new tab with rel=noopener noreferrer); X(Twitter) now has a real URL and is an anchor. There are no project links for either project, so See live (both cards) and Read case study → (card 1) render as non-interactive plain text with no href attribute and become anchors automatically if URLs are added later. Coming soon (card 2) is always static grey text and never a link.
- **Constraints:**
  - Labels remain visible; links activate automatically once their URL is non-empty
  - No project URLs exist for either project; project link labels are plain text
- **Negative Requirements:**
  - Do not hide Figma labels
  - Do not emit href=#
  - Do not invent Coming soon on case-study cards
- **Reason:** Follow-up: user confirmed no project links for either project; X(Twitter) URL now supplied.
- **Answer History:**
  - Superseded (2026-12-29): Answer="A. Collapse cleanly with no invented labels" | Decision="When a URL is empty, collapse its element cleanly: hide the hero View resume button, render cards 1 and 4 as image plus title only, render cards 2 and 3 with the grey Coming soon note, and hide the entire Follow me on block in the footer leaving only the back-to-top button. Adding URLs in site.ts or projects.ts makes elements reappear and reflow naturally. Do not invent Coming soon labels on cards that lack one."
  - Superseded (2026-12-29): Answer="Keep Figma labels visible as plain text until their URLs are supplied; never emit dead href=#" | Decision="All Figma elements and labels stay visible regardless of URL availability (View resume, See live, Read case study →, Coming soon, LinkedIn, X(Twitter), Or write me at + email). When a URL is present in data, the label renders as an anchor with that href (external links open in a new tab with rel=noopener noreferrer). When the URL is absent (currently X(Twitter), both See live destinations and project 1 Read case study destination), the label renders as non-interactive plain text with no href attribute and is recorded in Open Questions; filling the URL in site.ts/projects.ts turns it into a link with no component changes. Coming soon is always static grey text and never a link."

### L15
- **Status:** current
- **Question:** How should the top navigation look and behave on desktop and mobile?
- **Answer:** Desktop: Available + 4 anchors + CTA. Mobile: Available + CTA only. In-flow dark over hero, pinned white from My recent showcase onward.
- **Decision:** Desktop header: left “Available” with the green-dot export (10px desktop, about 7px mobile), center links Work (#work), Testimonials (#testimonials), Contact (#contact), About (#about), right “Let’s talk →” -> #contact. Mobile (<=768px): no nav links and no hamburger; only “Available” + dot on the left and “Let’s talk →” -> #contact on the right. Height 72px desktop and 83px mobile; container max-width 1440px with 64px horizontal padding desktop and 24px mobile; background #141414 with white text while in flow over the hero. Initial state is in normal flow and scrolls away with the hero. When the top of #work (My recent showcase) reaches the top of the viewport, the header appears fixed to the top with a full-width white (#FFFFFF) background and dark (#141414) text/links, keeping the same items for that breakpoint. It stays fixed through Work, Testimonials, Contact, About and Footer, and returns to the in-flow dark header when the viewport scrolls back above #work. Anchor targets use scroll-margin-top equal to the header height. Pinning/unpinning causes no layout shift.
- **Constraints:**
  - Applies to both desktop and mobile
  - White pinned state from #work onward; dark in-flow state over hero
- **Negative Requirements:**
  - No hamburger menu or mobile nav links
  - No always-pinned header over the hero

### L16
- **Status:** current
- **Question:** What hover and focus feedback should interactive elements have?
- **Recommended Answer:** Buttons: on hover the middle becomes transparent and the 2px border uses the same color as the button fill (primary #D3FF00, View resume #1F1F1F). Project cards and About photo: slight scale on hover.
- **Answer:** Buttons: on hover the middle becomes transparent and the 2px border uses the same color as the button fill (primary #D3FF00, View resume #1F1F1F). Project cards and About photo: slight scale on hover.
- **Decision:** On hover-capable devices: (1) primary buttons (“Let’s talk on your project” in Hero and Contact) transition on hover to a transparent background with a 2px solid #D3FF00 border and #D3FF00 label (border matches the #D3FF00 fill); the secondary “View resume” button transitions on hover to a transparent background with a 2px solid #1F1F1F border (matching its #1F1F1F fill) and white #FFFFFF label; the base state reserves the same 2px border as transparent so nothing shifts; (2) the project card image scales slightly (e.g. scale(1.03)) inside an overflow-hidden square frame and the About portrait scales slightly inside its rounded frame; (3) link hover feedback stays subtle and consistent. All interactive elements have a visible :focus-visible outline. Hover transforms must not cause page overflow. Transforms/transitions are disabled under prefers-reduced-motion: reduce and on non-hover devices.
- **Constraints:**
  - 2px border on button hover, in the same color as each button fill (primary #D3FF00, View resume #1F1F1F)
  - Scale hover only on project card images and About portrait
- **Negative Requirements:**
  - No layout shift on hover
  - No hover scale on other elements
  - No animation libraries
- **Reason:** User clarified button hover: middle transparent, border the same color as each button fill (primary #D3FF00, View resume #1F1F1F).
- **Answer History:**
  - Superseded (2026-12-29): Answer="Buttons: transparent background with 2px border on hover. Project cards and About photo: slight scale on hover." | Decision="On hover-capable devices: (1) primary buttons (“Let’s talk on your project” in Hero and Contact) and the secondary “View resume” button transition on hover to a transparent/empty background with a 2px solid #D3FF00 border and #D3FF00 label (the base state reserves the same 2px border as transparent so nothing shifts); (2) the project card image scales slightly (e.g. scale(1.03)) inside an overflow-hidden square frame and the About portrait scales slightly inside its rounded frame; (3) link hover feedback stays subtle and consistent. All interactive elements have a visible :focus-visible outline. Hover transforms must not cause page overflow. Transforms/transitions are disabled under prefers-reduced-motion: reduce and on non-hover devices."

### L17
- **Status:** current
- **Question:** How should the moving tag row and the Worked with logo strip behave?
- **Answer:** Continuous seamless horizontal CSS marquees; tags desktop only; Worked with → label fixed while logos move.
- **Decision:** Hero tags (“UI UX design”, “Product design”, “Design system”, “UX research”) render as 40px-high pills (background #1F1F1F, 16px/350 text, radius 99px, padding 0 20px, gap 10px) in a 528px-wide strip with 100px fade masks at both edges, moving horizontally in a seamless infinite loop with a duplicated aria-hidden track; hidden at <=768px as in the mobile Figma. Client logo strip: the “Worked with →” label (20px, #8C8C8C) stays fixed on the left; the logo row moves horizontally as a seamless infinite loop using the exported Talent Forge and Al Habib Habibi logos repeated across two identical tracks; strip height 100px on desktop with 40px-high logos; at <=768px the label is hidden as in the mobile Figma and the full-bleed logo track keeps moving. Marquees pause under prefers-reduced-motion and never create page-level horizontal overflow.
- **Constraints:**
  - Worked with → label static, logos moving
  - Seamless loop with duplicated aria-hidden track
  - Tags hidden on mobile per Figma
- **Negative Requirements:**
  - No visible scrollbar
  - No JS marquee/carousel library
  - No page-level horizontal overflow

### L18
- **Status:** current
- **Question:** How should the testimonial cards be built and laid out?
- **Recommended Answer:** Reusable TestimonialCard with default placeholder avatar for missing photos; 3-column desktop row; horizontal snap strip with hidden scrollbar on mobile.
- **Answer:** Reusable TestimonialCard with default placeholder avatar for missing photos; 3-column desktop row; horizontal snap strip with hidden scrollbar on mobile.
- **Decision:** A reusable TestimonialCard component receives { title, description, image, imageAlt, flag, name, position }. It renders the quote title, quote description, avatar, flag emoji + name, and position. The avatar is a circular 56px image when image is non-empty; when image is empty the component renders a default placeholder: a 56px circular #F4F7F2 element marked with data-avatar-placeholder, no img tag, aria-hidden=true. Three entries exactly as in Figma: (1) “Impressed by his work!”, 🇹🇷, Muhammad Nabi, Founder of codewithnabi.dev, avatar from Comment - M. Nabi Rahmani.svg; (2) “Easy to work with!”, 🇦🇫, Shekiba Naseri, CEO of Talentforge hub, no photo -> default placeholder; (3) “My honest thought”, 🇦🇫, Rahim Dad Azimi, Content creater at Hoshaan, avatar from Comment - Rahim Dad Azimi.svg. Desktop: 3 equal columns (gap 32px inside the 1440px/64px-padded container), cards min-height 425px, padding 30px, 2px solid #F4F7F2 border, 8px radius, quote title 24px, quote body 20px/350, name and position 16px. Mobile (<=768px): a single horizontally scrollable flex strip with 342px-wide cards (at 390px viewport) and a visible peek of the next card, gap 16px, overflow-x auto, scroll-snap-type: x mandatory, scroll-snap-align: start (one card per snap); the scrollbar/wheel is hidden via scrollbar-width: none and ::-webkit-scrollbar { display: none } while touch, trackpad and keyboard scrolling still work. No page-level horizontal overflow.
- **Constraints:**
  - Card fields: title, description, image, flag, name, position
  - image is optional; empty image renders default 56px #F4F7F2 circle placeholder with data-avatar-placeholder
  - Horizontal scroll strip on mobile with hidden scrollbar and snap
- **Negative Requirements:**
  - No visible scrollbar or wheel
  - No carousel JS library
  - No scroll-jacking
  - Cards do not stack vertically on mobile
- **Reason:** Follow-up: Shekiba Naseri has no photo; the updated Figma desktop frame shows a blank #F4F7F2 circle, so missing images use that default placeholder.
- **Answer History:**
  - Superseded (2026-12-29): Answer="Reusable TestimonialCard; 3-column row on desktop; horizontal snap strip with hidden scrollbar on mobile." | Decision="A reusable TestimonialCard component receives { title, description, image, imageAlt, flag, name, position } and renders the quote title, quote description, circular 56px avatar, flag emoji + name, and position. Three entries exactly as in Figma: (1) title “Impressed by his work!”, flag 🇹🇷, Muhammad Nabi, Founder of codewithnabi.dev; (2) “Easy to work with!”, 🇦🇫, Shekiba Naseri, CEO of Talentforge hub; (3) “My honest thought”, 🇦🇫, Rahim Dad Azimi, Content creater at Hoshaan. Desktop: 3 equal columns (gap 32px inside the 1440px/64px-padded container), cards min-height 425px, padding 30px, 2px solid #F4F7F2 border, 8px radius, quote title 24px, quote body 20px/350, name and position 16px. Mobile (<=768px): a single horizontally scrollable flex strip with 342px-wide cards (at 390px viewport) and a visible peek of the next card, gap 16px, overflow-x auto, scroll-snap-type: x mandatory, scroll-snap-align: start (one card per snap); the scrollbar/wheel is hidden via scrollbar-width: none and ::-webkit-scrollbar { display: none } while touch, trackpad and keyboard scrolling still work. No page-level horizontal overflow."

### L19
- **Status:** current
- **Question:** What are the required mobile-specific layouts and the Contact box treatment?
- **Answer:** Single-column mobile per Figma: image-first hero with shadow, one-column Work, edge-to-edge Contact box, compact About and Footer.
- **Decision:** Mobile (<=768px, designed at 390px): (1) Hero is one centered column: image first using the exported mobile portrait with shadow (342x227 with bottom shadow gradient), then h1 (36px), description (16px, #8C8C8C), then two full-width 57px buttons in order primary “Let’s talk on your project” then “View resume” with 20px gap; tags are hidden. (2) Work is one column with full-width square images and 28px gap. (3) Contact box is full-bleed edge-to-edge (no left/right inset, radius 0), padding 48px 24px, heading 32px/400 over two lines, description hidden as in the mobile Figma, primary CTA full-width, “Or write me at” + email at 12px/350, centered glow. (4) About image box is 74x74 with the profile text beside it. (5) Footer label 16px/350, links 24px underlined, back-to-top 48x48px. Desktop values: Contact box inside the 64px-padded container, radius 32px, min-height 558px, padding 64px, heading 56px/500, description 24px/350 #8C8C8C max-width 960px, centered 800x800 glow; About box 148x148, name 24px/500, bio 20px/350; footer links 48px/350 underlined, back-to-top 100x100px radius 6px on #F4F7F2.
- **Constraints:**
  - Mobile Figma layout at 390px; desktop Figma layout at 1440px
  - Contact box has no horizontal inset on mobile
- **Negative Requirements:**
  - No extra elements beyond Figma and the brief
  - No mobile tags row
  - No contact description on mobile (hidden as in Figma)

### L20
- **Status:** current
- **Question:** How should the layout respond between the 390px mobile and 1440px desktop designs?
- **Answer:** Figma 1440px desktop above 1440px, fluid laptop scaling 1024-1439px, reduced scale at <=1024px, Figma mobile layout at <=768px.
- **Decision:** Design width is 1440px (container max-width 1440px, 64px side padding, 108px section rhythm). For laptop widths 1025-1439px, keep the desktop layout and scale typography and spacing fluidly with the viewport so text, images and controls shrink responsively. At <=1024px apply the reduced scale tier (72->56, 56->44, 48->40, 32->24, 24->20, 20->18, side padding 64->32, section rhythm 108->80). At <=768px switch to the mobile Figma layout with the mobile scale (72->36, 56->32, 48->24, 32->20, 24->20, 20->18, 16 stays 16, 12 stays 12, side padding 64->24, section rhythm 108->58, header 72->83, buttons 64->57). No horizontal page scrolling at any width from 360px to 1920px.
- **Constraints:**
  - Desktop 1440px and mobile 390px match Figma exactly
  - Laptop widths scale responsively without changing desktop layout
- **Negative Requirements:**
  - No fixed widths that overflow small laptops or phones
  - No horizontal page scrolling
