# AC7 — Data-driven link visibility / extensibility evidence

Date: 2026-12-27
Work Item: `0001-10` (README, editing/SITE_URL/deploy guide, and data-driven link toggle evidence)
Node: v24.11.1 (meets `>= 20.3`)
Environment: Windows PowerShell, local repo

## Purpose

Prove that filling optional URLs and flipping `comingSoon` in only `src/data/site.ts`
and `src/data/projects.ts` changes the rendered output after `npm run build`, with
zero `.astro` component/layout/page edits.

## Temporary edits (only two data files)

`src/data/site.ts`:

```diff
-    resumeUrl: "",
+    resumeUrl: "https://example.com/rahim-shah-resume.pdf",
-    { label: "LinkedIn", url: "" },
+    { label: "LinkedIn", url: "https://www.linkedin.com/in/example-rahim-shah" },
```

`src/data/projects.ts` (card 2 `agrimate-2`):

```diff
-    liveUrl: "",
-    caseStudyUrl: "",
-    comingSoon: true,
+    liveUrl: "https://example.com/agrimate-live",
+    caseStudyUrl: "https://example.com/agrimate-case-study",
+    comingSoon: false,
```

No `.astro` files were modified for this evidence run (only `src/data/site.ts` and
`src/data/projects.ts` were temporarily edited, then restored).

## Commands

```sh
npm run build
# inspect dist/index.html for the expected links / attributes / coming-soon count
```

## Before (launch state, restored build)

`dist/index.html` contains none of the launch-hidden strings:

```text
View resume      => 0
See live         => 0
Read case study  => 0
Follow me on     => 0
LinkedIn         => 0
X(Twitter)       => 0
```

`Coming soon` appears on exactly 2 cards (cards 2 and 3); cards 1 and 4 have no
link row.

## After (temporary data edit + `npm run build`)

Emitted anchor tags in `dist/index.html` (Astro scoped-style `data-astro-cid-*`
attribute omitted from the first four lines for readability; full card markup below):

```html
<a class="button" href="https://example.com/rahim-shah-resume.pdf" target="_blank" rel="noopener noreferrer" data-astro-cid-ge2uvauf>View resume</a>
<a class="case__link" href="https://example.com/agrimate-live" target="_blank" rel="noopener noreferrer" data-astro-cid-y2vllrex>See live</a>
<a class="case__link" href="https://example.com/agrimate-case-study" target="_blank" rel="noopener noreferrer" data-astro-cid-y2vllrex>Read case study →</a>
<a href="https://www.linkedin.com/in/example-rahim-shah" target="_blank" rel="noopener noreferrer" data-astro-cid-jo6i4kqk>LinkedIn</a>
```

Flipped card 2 (`agrimate-2`) emitted without `Coming soon` and with both links:

```html
<article class="case" data-project-card data-astro-cid-y2vllrex><img class="case__image" src="/images/agrimate-phone.png" alt="Agrimate AI home screen on a phone" width="640" height="640" data-astro-cid-y2vllrex><h3 class="case__title" data-astro-cid-y2vllrex>Agrimate AI - AI-powered mobile app to manage crops easier and specific.</h3><div class="case__links" data-astro-cid-y2vllrex><a class="case__link" href="https://example.com/agrimate-live" target="_blank" rel="noopener noreferrer" data-astro-cid-y2vllrex>See live</a><a class="case__link" href="https://example.com/agrimate-case-study" target="_blank" rel="noopener noreferrer" data-astro-cid-y2vllrex>Read case study →</a></div></article>
```

Counts after the temporary edit:

```text
View resume      => 1
See live         => 1
Read case study  => 1
linkedin.com     => 1
Coming soon      => 1   (only remaining card 3; flipped card 2 lost its note)
data-project-card => 4
```

Result: **PASS** — all four link elements are emitted automatically with
`target="_blank"` and `rel="noopener noreferrer"`, and the flipped card loses
`Coming soon`, with zero `.astro` edits.

## Restore and launch verification

Temporary edits were reverted from backups (`src/data/site.ts` and
`src/data/projects.ts` restored byte-for-byte).

Restored launch data check:

```text
src/data/site.ts:29:    resumeUrl: "",
src/data/projects.ts:20:    liveUrl: "",
src/data/projects.ts:21:    caseStudyUrl: "",
src/data/projects.ts:22:    comingSoon: false,
src/data/projects.ts:29:    liveUrl: "",
src/data/projects.ts:30:    caseStudyUrl: "",
src/data/projects.ts:31:    comingSoon: true,
src/data/projects.ts:38:    liveUrl: "",
src/data/projects.ts:39:    caseStudyUrl: "",
src/data/projects.ts:40:    comingSoon: true,
src/data/projects.ts:47:    liveUrl: "",
src/data/projects.ts:48:    caseStudyUrl: "",
src/data/projects.ts:49:    comingSoon: false,
```

No `example.com` sample URLs remain in `src/data/*.ts`; `comingSoon` is
`false / true / true / false`.

Restored launch state `dist/index.html` again has 0 occurrences of `View resume`,
`See live`, `Read case study`, `Follow me on`, `LinkedIn`, and `X(Twitter)`.

### Command results

```text
npm run check  -> exit 0 (Result (27 files): 0 errors, 0 warnings, 0 hints)
npm run build  -> exit 0 (1 page built)
npm run verify -> exit 0 (PASS: dist audit passed (14/14 checks) · origin https://rahimshah.example)
```

## Legacy `index.html` integrity (AC5)

```text
SHA-256: 364a67c2fa272c5fe33aca255880e3a9f9a8be3978fa79ff55de22b6f7fec163
Size:    21671 bytes
```

Matches the required original hash and byte length. The root legacy `index.html`
is not imported by any `.astro` file or `astro.config.mjs` and is not copied into
`dist/` (the `dist/index.html` present is the Astro-generated page).
