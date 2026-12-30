#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const DEFAULT_ORIGIN = "https://rahimshah.example";
const ORIGIN = (process.env.SITE_URL ?? "").trim().replace(/\/+$/, "") || DEFAULT_ORIGIN;
const BANNED_HOSTS = ["figma.com", "fonts.googleapis.com", "fonts.gstatic.com"];
const TR = "\u{1F1F9}\u{1F1F7}", AF = "\u{1F1E6}\u{1F1EB}";
const CALENDLY = "https://calendly.com/rahimshah-mandozay/15-minute-call";
const DRIVE = "https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing";
const LINKEDIN = "https://www.linkedin.com/in/rahimshahmandozay", X_URL = "https://x.com/rsmandozay";
const violations = [];
const fail = (message) => violations.push(message);
const expect = (condition, message) => { if (!condition) fail(message); return condition; };
const count = (text, needle) => text.split(needle).length - 1;
const rel = (file) => file.slice(ROOT.length + 1).replace(/\\/g, "/");
const isIgnoredRef = (ref) => /^#|^(mailto:|tel:|data:)|^https?:\/\/|^\/\//i.test(ref);

function walk(dir, exts, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, exts, out);
    else if (exts.includes(extname(path).toLowerCase())) out.push(path);
  }
  return out;
}
function parseAttrs(source) {
  const attrs = {};
  for (const m of source.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return attrs;
}
function tags(html, name) {
  const re = name ? new RegExp(`<${name}\\b([^>]*)>`, "gi") : /<([a-z][a-z0-9-]*)\b([^>]*)>/gi;
  return [...html.matchAll(re)].map((m) => (name ? { attrs: parseAttrs(m[1]) } : { name: m[1].toLowerCase(), attrs: parseAttrs(m[2]) }));
}
function textOf(html) {
  return html.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}
function anchors(html) {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => ({ attrs: parseAttrs(m[1]), text: textOf(m[2]) }));
}
function localPath(ref, baseDir) {
  const clean = ref.split("#")[0].split("?")[0];
  let decoded;
  try { decoded = decodeURIComponent(clean); } catch { decoded = clean; }
  const target = decoded.startsWith("/") ? resolve(DIST, `.${decoded}`) : resolve(baseDir, decoded);
  return (target === DIST || target.startsWith(DIST + sep)) && existsSync(target) && statSync(target).isFile() ? null : `unresolved local reference "${ref}"`;
}
function cssUrls(file) {
  return [...readFileSync(file, "utf8").matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi)].map((m) => (m[1] ?? m[2] ?? m[3] ?? "").trim());
}
function mediaBlocks(css) {
  const blocks = [];
  for (const m of css.matchAll(/@media\b([^{]*)\{/g)) {
    let depth = 1, i = m.index + m[0].length;
    while (i < css.length && depth > 0) { if (css[i] === "{") depth += 1; else if (css[i] === "}") depth -= 1; i += 1; }
    blocks.push({ query: m[1], body: css.slice(m.index + m[0].length, i - 1) });
  }
  return blocks;
}
function trackLists(html, cls) {
  const m = html.match(new RegExp(`<div\\b[^>]*\\bclass="[^"]*\\b${cls}\\b[^"]*"[^>]*>([\\s\\S]*?)<\\/div>`, "i"));
  if (!m) return null;
  return [...m[1].matchAll(/<ul\b([^>]*)>([\s\S]*?)<\/ul>/gi)].map((x) => ({ attrs: parseAttrs(x[1]), content: x[2].replace(/\s+/g, " ").trim() }));
}

const indexFile = join(DIST, "index.html");
const html = existsSync(indexFile) ? readFileSync(indexFile, "utf8") : "";
const text = textOf(html);
const allTags = tags(html);
const all = walk(DIST, [".html", ".css", ".js"]);
const cssFiles = walk(DIST, [".css"]);
const cssText = cssFiles.map((f) => readFileSync(f, "utf8")).join("\n");
const links = tags(html, "link");
const anchorsList = anchors(html);
const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/i)?.[1] ?? "";
const cards = [...html.matchAll(/<article\b[^>]*\bdata-project-card\b[^>]*>([\s\S]*?)<\/article>/gi)].map((m) => m[0]);
const testimonials = [...html.matchAll(/<figure\b[^>]*\bdata-testimonial\b[^>]*>([\s\S]*?)<\/figure>/gi)].map((m) => m[0]);
const metas = {};
for (const { attrs } of tags(html, "meta")) { const key = (attrs.property ?? attrs.name ?? "").toLowerCase(); if (key) metas[key] = attrs.content ?? ""; }
const externalOk = (a, label) => {
  expect(a.attrs.target === "_blank", `${label} must have target="_blank"`);
  expect(["noopener", "noreferrer"].every((t) => (a.attrs.rel ?? "").split(/\s+/).includes(t)), `${label} must have rel="noopener noreferrer"`);
};

const checks = [
  ["Required files exist", () => {
    for (const relPath of ["index.html", "robots.txt", "favicon.svg", "og-image.png"]) expect(existsSync(join(DIST, relPath)), `missing dist/${relPath}`);
  }],
  ["No banned asset hosts in dist HTML/CSS/JS", () => {
    for (const file of all) { const content = readFileSync(file, "utf8").toLowerCase(); for (const host of BANNED_HOSTS) expect(!content.includes(host), `${rel(file)} contains "${host}"`); }
  }],
  ["Local asset references resolve", () => {
    for (const tag of allTags) {
      const refs = [];
      for (const key of ["src", "href"]) if (tag.attrs[key] !== undefined) refs.push(tag.attrs[key]);
      if (tag.attrs.srcset) for (const part of tag.attrs.srcset.split(",")) refs.push(part.trim().split(/\s+/)[0]);
      for (const raw of refs) {
        const ref = (raw ?? "").trim();
        if (!ref || isIgnoredRef(ref)) continue;
        const problem = localPath(ref, DIST);
        if (problem) fail(`index.html: ${problem}`);
      }
    }
    for (const file of cssFiles) for (const ref of cssUrls(file)) {
      if (!ref || isIgnoredRef(ref)) continue;
      const problem = localPath(ref, dirname(file));
      if (problem) fail(`${rel(file)}: ${problem}`);
    }
  }],
  ["No external stylesheet, script or font assets", () => {
    const assetRels = ["stylesheet", "font", "preload", "preconnect", "dns-prefetch", "modulepreload", "icon", "shortcut", "apple-touch-icon", "manifest"];
    for (const { attrs } of links) {
      const rels = (attrs.rel ?? "").toLowerCase().split(/\s+/), href = (attrs.href ?? "").trim();
      if (rels.some((r) => assetRels.includes(r)) && /^(https?:)?\/\//i.test(href)) fail(`external <link rel="${attrs.rel}"> ${href}`);
    }
    for (const { attrs } of tags(html, "script")) { const src = (attrs.src ?? "").trim(); if (/^(https?:)?\/\//i.test(src)) fail(`external <script src="${src}">`); }
  }],
  ["Single h1 with expected text and html lang=en", () => {
    const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => textOf(m[1]));
    expect(h1s.length === 1, `expected exactly 1 <h1>, found ${h1s.length}`);
    if (h1s.length === 1) expect(h1s[0].includes("I\u2019m Rahim Shah, I think before design."), `h1 text mismatch: "${h1s[0]}"`);
    const htmlTag = tags(html, "html")[0];
    expect(Boolean(htmlTag) && htmlTag.attrs.lang === "en", 'missing <html lang="en">');
  }],
  ["Image alt attributes and decorative glow", () => {
    let glows = 0;
    for (const { attrs } of tags(html, "img")) {
      if (!("alt" in attrs)) { fail(`<img src="${attrs.src ?? "?"}"> missing alt attribute`); continue; }
      const isGlow = (attrs.class ?? "").split(/\s+/).includes("contact__glow") || (attrs.src ?? "").includes("contact-glow");
      if (isGlow) {
        glows += 1;
        expect(attrs.alt === "", "decorative glow image must have empty alt");
        expect(attrs["aria-hidden"] === "true", 'decorative glow image must have aria-hidden="true"');
      } else if (attrs.alt.trim() === "" && attrs["aria-hidden"] !== "true") fail(`content image "${attrs.src ?? "?"}" has empty alt`);
    }
    expect(glows === 1, `expected exactly 1 decorative glow image, found ${glows}`);
  }],
  ["Anchors, desktop nav, mobile header and back-to-top", () => {
    const ids = new Set(allTags.map((t) => t.attrs.id).filter(Boolean));
    for (const id of ["work", "testimonials", "contact", "about", "top"]) expect(ids.has(id), `missing id="${id}"`);
    const headerAnchors = anchors(header), headerHrefs = headerAnchors.map((a) => a.attrs.href);
    for (const target of ["#work", "#testimonials", "#contact", "#about"]) expect(headerHrefs.includes(target), `missing nav link href="${target}" in header`);
    expect(headerAnchors.length === 5, `expected 4 desktop nav links and 1 CTA in header, found ${headerAnchors.length} anchors`);
    const ctas = headerAnchors.filter((a) => a.text === "Let\u2019s talk \u2192");
    expect(ctas.length === 1, `expected exactly 1 header CTA "Let\u2019s talk \u2192", found ${ctas.length}`);
    if (ctas.length === 1) expect(ctas[0].attrs.href === "#contact", `header CTA href must be "#contact", found "${ctas[0].attrs.href ?? ""}"`);
    const mobileBlocks = mediaBlocks(cssText).filter((b) => /(max-width\s*:\s*768px|width\s*<=\s*768px)/.test(b.query));
    expect(mobileBlocks.some((b) => /\.nav__list[^{}]*\{[^{}]*display\s*:\s*none/.test(b.body)), "mobile CSS must hide .nav__list at <=768px so only the #contact CTA remains");
    const back = anchorsList.filter((a) => a.attrs.href === "#top");
    expect(back.length > 0, 'missing back-to-top link href="#top"');
    if (back.length > 0) expect(back.some((a) => a.attrs["aria-label"] === "Back to top" || a.text === "Back to top"), 'back-to-top link missing accessible name "Back to top"');
  }],
  ["Project cards, testimonial count, plain labels and marquees", () => {
    const hasAttr = (name) => allTags.filter((t) => name in t.attrs).length;
    expect(hasAttr("data-project-card") === 2, `expected 2 data-project-card elements, found ${hasAttr("data-project-card")}`);
    expect(hasAttr("data-testimonial") === 3, `expected 3 data-testimonial elements, found ${hasAttr("data-testimonial")}`);
    expect(cards.length === 2, `expected 2 project card regions, found ${cards.length}`);
    const expectedCards = [
      { title: "Agrimate AI - AI-powered mobile app to manage crops easier and specific.", image: "/images/work-agrimate-ai.svg", labels: ["See live", "Read case study \u2192"] },
      { title: "PJ Distributer - Website redesign for higher conversion to make more sales.", image: "/images/work-pj-distributer.svg", labels: ["See live", "Coming soon"] },
    ];
    expectedCards.forEach((expected, i) => {
      const card = cards[i] ?? "";
      if (!card) { fail(`project card ${i + 1} not found`); return; }
      const cardText = textOf(card), img = tags(card, "img")[0];
      expect(cardText.includes(expected.title), `project card ${i + 1} title mismatch: expected "${expected.title}"`);
      expect(Boolean(img) && img.attrs.src === expected.image, `project card ${i + 1} image must be ${expected.image}, found "${img?.attrs.src ?? "(missing)"}"`);
      for (const label of expected.labels) expect(cardText.includes(label), `project card ${i + 1} missing label "${label}"`);
      expect(!/<a\b/i.test(card) && !/\bhref\s*=/i.test(card), `project card ${i + 1} must not contain anchors or hrefs`);
    });
    expect(count(text, "Coming soon") === 1, `expected exactly 1 static "Coming soon" text, found ${count(text, "Coming soon")}`);
    expect(textOf(cards[1] ?? "").includes("Coming soon"), '"Coming soon" must be inside project card 2');
    expect(!textOf(cards[0] ?? "").includes("Coming soon"), 'project card 1 must not contain "Coming soon"');
    expect(text.includes("Worked with \u2192"), 'missing label "Worked with \u2192"');
    for (const [cls, label] of [["hero__tags-track", "hero tags"], ["logos__track", "client logos"]]) {
      const lists = trackLists(html, cls);
      if (!lists) { fail(`${label} marquee track not found`); continue; }
      expect(lists.length === 2, `${label} marquee must contain 2 copies, found ${lists.length}`);
      expect(lists.filter((l) => l.attrs["aria-hidden"] === "true").length === 1, `${label} marquee must have exactly one aria-hidden="true" copy`);
      expect(lists.length !== 2 || (lists[0].content.length > 0 && lists[0].content === lists[1].content), `${label} marquee copies must have identical content`);
    }
  }],
  ["Supplied links, target/rel, no dead href and no forms", () => {
    const primary = anchorsList.filter((a) => a.text === "Let\u2019s talk on your project");
    expect(primary.length === 2, `expected 2 "Let\u2019s talk on your project" CTAs, found ${primary.length}`);
    for (const a of primary) { expect(a.attrs.href === CALENDLY, `primary CTA href mismatch: expected "${CALENDLY}", found "${a.attrs.href ?? ""}"`); externalOk(a, "primary CTA"); }
    const resume = anchorsList.filter((a) => a.text === "View resume");
    expect(resume.length === 1, `expected 1 "View resume" link, found ${resume.length}`);
    for (const a of resume) { expect(a.attrs.href === DRIVE, `View resume href mismatch: expected "${DRIVE}", found "${a.attrs.href ?? ""}"`); externalOk(a, "View resume"); }
    const linkFor = (label, url) => {
      const found = anchorsList.filter((a) => a.text.includes(label));
      expect(found.length === 1, `expected 1 ${label} anchor, found ${found.length}`);
      for (const a of found) { expect(a.attrs.href === url, `${label} href mismatch: expected "${url}", found "${a.attrs.href ?? ""}"`); externalOk(a, `${label} anchor`); }
    };
    linkFor("LinkedIn", LINKEDIN);
    linkFor("X(Twitter)", X_URL);
    const headerCta = anchors(header).filter((a) => a.text === "Let\u2019s talk \u2192");
    expect(headerCta.length === 1 && headerCta[0].attrs.href === "#contact", 'header "Let\u2019s talk \u2192" CTA must link to #contact');
    const mailto = anchorsList.filter((a) => a.attrs.href === "mailto:rahimshah.mandozay@gmail.com");
    expect(mailto.length === 1, `expected exactly 1 mailto:rahimshah.mandozay@gmail.com anchor, found ${mailto.length}`);
    if (mailto.length === 1) expect(mailto[0].text.includes("rahimshah.mandozay@gmail.com"), "email anchor must display the email address");
    expect(!allTags.some((t) => (t.attrs.href ?? "").trim() === "#"), 'found dead href="#"');
    expect(!/<form\b/i.test(html), "found <form> element");
  }],
  ["Copy invariants present verbatim", () => {
    const copies = [
      "Think, sketch, and me + AI = extradentary result. Logical right?",
      "Content creater at Hoshaan",
      "A 22 years old designer",
      "PJ Distributer - Website redesign for higher conversion to make more sales.",
      "A simple way is to book a call",
      "In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A short 15 min call, big impact.",
    ];
    for (const copy of copies) expect(text.includes(copy), `missing copy invariant: "${copy}"`);
    const experience = "2+ years of experience in the industry";
    expect(text.includes(experience), `missing copy invariant: "${experience}"`);
    if (text.includes(experience)) expect(!text.includes(`${experience}.`), `copy invariant must not end with a period: "${experience}"`);
    const bioMatch = html.match(/<p\b[^>]*\bclass="[^"]*\babout__bio\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
    const bio = bioMatch ? textOf(bioMatch[1]) : "";
    expect(bio.endsWith("that\u2019s why I like it.."), 'About bio must end exactly with "that\u2019s why I like it.." (double period)');
  }],
  ["Testimonials flags, names, positions and avatars", () => {
    expect(count(html, TR) === 1, `expected 1 ${TR} flag, found ${count(html, TR)}`);
    expect(count(html, AF) === 2, `expected 2 ${AF} flags, found ${count(html, AF)}`);
    const expected = [
      { name: "Muhammad Nabi", position: "Founder of codewithnabi.dev", flag: TR, avatarAlt: "Portrait of Muhammad Nabi" },
      { name: "Shekiba Naseri", position: "CEO of Talentforge hub", flag: AF, avatarAlt: null },
      { name: "Rahim Dad Azimi", position: "Content creater at Hoshaan", flag: AF, avatarAlt: "Portrait of Rahim Dad Azimi" },
    ];
    expect(testimonials.length === 3, `expected 3 testimonial regions, found ${testimonials.length}`);
    expected.forEach((item, i) => {
      const region = testimonials[i] ?? "";
      if (!region) { fail(`testimonial ${i + 1} not found`); return; }
      const regionText = textOf(region), imgs = tags(region, "img");
      expect(regionText.includes(item.flag), `testimonial ${i + 1} missing flag ${item.flag}`);
      expect(regionText.includes(item.name), `testimonial ${i + 1} missing name "${item.name}"`);
      expect(regionText.includes(item.position), `testimonial ${i + 1} missing position "${item.position}"`);
      if (item.avatarAlt) expect(imgs.length === 1 && imgs[0].attrs.alt === item.avatarAlt, `testimonial ${i + 1} avatar alt must be "${item.avatarAlt}"`);
      else expect(imgs.length === 0, `testimonial ${i + 1} must not contain an <img> avatar`);
    });
    const avatarAlts = ["Portrait of Muhammad Nabi", "Portrait of Rahim Dad Azimi"];
    const avatarImgs = tags(html, "img").filter((t) => avatarAlts.includes(t.attrs.alt));
    expect(avatarImgs.length === 2, `expected exactly 2 named testimonial avatar <img> elements, found ${avatarImgs.length}`);
    const placeholders = [...html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*\bdata-avatar-placeholder\b[^>]*>([\s\S]*?)<\/\1>/gi)];
    expect(placeholders.length === 1, `expected exactly 1 [data-avatar-placeholder] element, found ${placeholders.length}`);
    for (const m of placeholders) {
      expect(!/<img\b/i.test(m[2]), "[data-avatar-placeholder] must not contain an <img>");
      expect(textOf(m[2]) === "", "[data-avatar-placeholder] must have no text content");
    }
  }],
  ["Local Inter fonts, weight 350 usage and no Google Fonts hosts", () => {
    expect(walk(DIST, [".woff", ".woff2"]).some((f) => /inter/i.test(f.split(/[\\/]/).pop())), "no bundled Inter .woff2/.woff font file in dist");
    let referenced = 0;
    for (const file of cssFiles) for (const ref of cssUrls(file)) if (/\.woff2?(?:[?#].*)?$/i.test(ref) && !localPath(ref, dirname(file))) referenced += 1;
    expect(referenced > 0, "no local CSS url(...) references an existing .woff2/.woff font");
    expect(/font-weight\s*:\s*350\b/.test(cssText), "local CSS does not declare weight 350 usage");
    for (const file of all) { const lower = readFileSync(file, "utf8").toLowerCase(); expect(!lower.includes("fonts.googleapis") && !lower.includes("fonts.gstatic"), `${rel(file)} references Google Fonts host`); }
  }],
  ["SEO metadata and effective origin", () => {
    const title = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => textOf(m[1]))[0] ?? "";
    expect(title.length > 0, "missing non-empty <title>");
    expect((metas.description ?? "").trim().length > 0, "missing non-empty meta description");
    const canonical = links.find((t) => (t.attrs.rel ?? "").toLowerCase().split(/\s+/).includes("canonical"))?.attrs.href;
    const expectedUrl = `${ORIGIN}/`;
    expect(Boolean(canonical), "missing canonical link");
    if (canonical) expect(canonical === expectedUrl, `canonical origin mismatch: expected "${expectedUrl}" (effective origin ${ORIGIN}), found "${canonical}"`);
    for (const key of ["og:title", "og:description", "og:url", "og:image", "twitter:card", "twitter:title", "twitter:description", "twitter:image"]) expect((metas[key] ?? "").trim().length > 0, `missing or empty meta ${key}`);
    expect(metas["og:url"] === expectedUrl, `og:url origin mismatch: expected "${expectedUrl}" (effective origin ${ORIGIN}), found "${metas["og:url"] ?? "(missing)"}"`);
    for (const key of ["og:image", "twitter:image"]) {
      const value = metas[key] ?? "";
      try {
        const url = new URL(value);
        expect(url.origin === ORIGIN, `${key} origin mismatch: expected origin ${ORIGIN}, found ${value}`);
        if (url.origin === ORIGIN) expect(url.pathname.endsWith("/og-image.png"), `${key} must end in /og-image.png: ${value}`);
      } catch { fail(`${key} must be an absolute URL: ${value || "(missing)"}`); }
    }
    const icon = links.find((t) => (t.attrs.rel ?? "").toLowerCase().split(/\s+/).includes("icon"));
    expect(Boolean(icon) && icon.attrs.href === "/favicon.svg", "favicon link must point to /favicon.svg");
  }],
];

let passed = 0;
console.log(`Dist audit - ${DIST}`);
checks.forEach(([title, fn], i) => {
  const before = violations.length;
  try { fn(); } catch (err) { fail(`unexpected error: ${err.message}`); }
  if (violations.length === before) { passed += 1; console.log(`[PASS] ${i + 1}. ${title}`); return; }
  console.log(`[FAIL] ${i + 1}. ${title}`);
  for (const item of violations.slice(before)) console.log(`   - ${item}`);
});
if (violations.length > 0) {
  console.log(`\nFAIL: dist audit failed (${passed}/${checks.length} checks passed, ${violations.length} violation(s))`);
  process.exit(1);
}
console.log(`\nPASS: dist audit passed (${checks.length}/${checks.length} checks) - origin ${ORIGIN}`);
