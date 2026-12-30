# AC11 — Data-driven project extensibility evidence

Date: 2026-12-30  
Work Item: `0001-12` (README, SITE_URL/deploy guide, corrected extensibility evidence, and legacy index check)  
Node: v24.11.1 (meets `>= 20.3`)  
Environment: Windows PowerShell, local repo

## Purpose

Prove that editing only `src/data/projects.ts` — filling project URL fields and appending a third project object — changes the built `dist/index.html` after `npm run build`, with zero `.astro` edits. The temporary edit is then restored exactly, rebuilt, and verified against the launch state.

## 1. Launch state before the temporary edit

Command:

```sh
npm run build
node <temp-inspector> dist/index.html
```

Result: build exited 0 (`1 page(s) built`), `project-cards=2`, `example-anchors=0`.

The matching labels are plain, non-anchor text with no `href`:

```html
<div class="project-card__links" data-astro-cid-y2vllrex><span class="project-card__link" data-astro-cid-y2vllrex>See live</span><span class="project-card__link" data-astro-cid-y2vllrex>Read case study →</span></div>
```

Card 2 also keeps its static `Coming soon` note as plain text:

```html
<div class="project-card__links" data-astro-cid-y2vllrex><span class="project-card__link" data-astro-cid-y2vllrex>See live</span><p class="project-card__note" data-coming-soon data-astro-cid-y2vllrex>Coming soon</p></div>
```

## 2. Temporary data-only edit

Only `src/data/projects.ts` was edited. No `.astro` file was modified.

```diff
@@
     type: "case-study",
-    liveUrl: "",
-    caseStudyUrl: "",
+    liveUrl: "https://example.com/agrimate-live",
+    caseStudyUrl: "https://example.com/agrimate-case-study",
   },
@@
   },
+  {
+    id: "extensibility-third-project",
+    title: "Extensibility Test Project",
+    image: "/images/work-pj-distributer.svg",
+    imageAlt: "PJ Distributer website redesign displayed on a laptop",
+    type: "case-study",
+    liveUrl: "",
+    caseStudyUrl: "",
+  },
 ];
```

All 13 `.astro` files were fingerprinted before and after the temporary edit. The sorted path-and-hash manifest SHA-256 was `274361cf49d3eed18adaeca340bc3aae648e8571ea55a465abfbc3737119f9c2` in both cases (identical, zero `.astro` edits).

Command:

```sh
npm run build
node <temp-inspector> dist/index.html
```

Result: build exited 0 (`1 page(s) built`), `project-cards=3`, `example-anchors=2`.

Card 1's two labels became anchors with `target="_blank"` and `rel="noopener noreferrer"`:

```html
<div class="project-card__links" data-astro-cid-y2vllrex><a class="project-card__link" href="https://example.com/agrimate-live" target="_blank" rel="noopener noreferrer" data-astro-cid-y2vllrex>See live</a><a class="project-card__link" href="https://example.com/agrimate-case-study" target="_blank" rel="noopener noreferrer" data-astro-cid-y2vllrex>Read case study →</a></div>
```

The appended third object rendered a third `[data-project-card]`:

```text
project-cards=3
card3.title=Extensibility Test Project
card3.links=<div class="project-card__links" data-astro-cid-y2vllrex><span class="project-card__link" data-astro-cid-y2vllrex>See live</span><span class="project-card__link" data-astro-cid-y2vllrex>Read case study →</span></div>
card3.has-data-project-card=true
```

Card 2 remained unchanged (one card, with its plain `See live` span and static `Coming soon` note).

Result: **PASS** — filling project URLs changed the matching labels into external anchors, and appending a project object added a third card with zero `.astro` edits.

## 3. Restore and final verification

`src/data/projects.ts` was restored from a byte-for-byte backup.

```text
launch SHA-256:   6a793ab0abf0d8cbba393fcdaf9aee3743f6d21c5ae90a5abf87d8a87f30ce55
restored SHA-256: 6a793ab0abf0d8cbba393fcdaf9aee3743f6d21c5ae90a5abf87d8a87f30ce55
byte-equal:       true
example.com URLs remaining in src/data/projects.ts: 0
```

Commands on the restored tree:

```sh
npm run build
node <temp-inspector> dist/index.html
npm run check
npm run verify
```

Results:

```text
npm run build  -> exit 0; 1 page(s) built
dist inspect   -> project-cards=2, example-anchors=0 (launch spans restored, sample URLs absent)
npm run check  -> exit 0; Result (30 files): 0 errors, 0 warnings, 0 hints
npm run verify -> exit 0; PASS: dist audit passed (13/13 checks) - origin https://rahimshah.example
```

All 13 `.astro` files still matched the original fingerprint manifest after restore. Launch data is restored exactly: no project URLs and 2 project objects.

## 4. Legacy `index.html` check (AC4)

Commands:

```sh
git diff --quiet -- index.html
# plus SHA-256, byte length, source reference and dist checks
```

Results:

```text
SHA-256: 364a67c2fa272c5fe33aca255880e3a9f9a8be3978fa79ff55de22b6f7fec163
Size:    21,671 bytes
git diff --quiet -- index.html exit code: 0 (unchanged)
References to index.html in astro.config.mjs / src/: 0
Generated dist/index.html SHA-256: 5454e7811fe8d8840d4c271517531d8506cf11046c8046bd7e54b43e8533733f
Generated dist/index.html equals legacy root file: false
Legacy copy in dist/: absent
```

`npm run check`, `npm run build` and `npm run verify` all exited 0 on the restored tree.
