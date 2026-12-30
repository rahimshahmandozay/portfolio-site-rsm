import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const readText = (relativePath) => readFileSync(resolve(root, relativePath), "utf8");
const decodeEntities = (value) =>
  value
    .replace(/&nbsp;/g, " ")
    .replace(/&rarr;/g, "→")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)));
const stripTags = (value) => decodeEntities(value.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
const attr = (tag, name) => {
  const match = tag.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)')`, "i"));
  return match ? decodeEntities(match[1] ?? match[2] ?? "") : null;
};

const listDistFiles = (directory = resolve(root, "dist")) => {
  if (!existsSync(directory)) return [];
  const files = [];
  for (const entry of readdirSync(directory)) {
    const absolute = resolve(directory, entry);
    if (statSync(absolute).isDirectory()) files.push(...listDistFiles(absolute));
    else files.push(absolute);
  }
  return files;
};

const distHtml = () => {
  const file = resolve(root, "dist/index.html");
  assert.ok(existsSync(file), "dist/index.html must exist (run npm run build first)");
  return readFileSync(file, "utf8");
};

const cssText = (html) => {
  const inline = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]);
  const linked = listDistFiles()
    .filter((file) => extname(file).toLowerCase() === ".css")
    .map((file) => readFileSync(file, "utf8"));
  return [...linked, ...inline].join("\n").replace(/\s+/g, " ");
};

const mediaBlocks = (css, queryPattern) => {
  const blocks = [];
  const re = new RegExp(`@media\\s*\\(${queryPattern}\\)\\s*\\{`, "g");
  let match;
  while ((match = re.exec(css))) {
    let depth = 0;
    let index = re.lastIndex - 1;
    for (; index < css.length; index++) {
      if (css[index] === "{") depth++;
      else if (css[index] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    blocks.push(css.slice(match.index, index + 1));
    re.lastIndex = index + 1;
  }
  return blocks;
};

const rules = (css) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body: body.trim(),
  }));

const hasRule = (css, selectorPattern, bodyPattern) =>
  rules(css).some(({ selector, body }) => selectorPattern.test(selector) && bodyPattern.test(body));

const PINNED = String.raw`\[data-pinned=(?:"true"|'true'|true)\]`;

test("built header renders status, ordered desktop nav links, CTA, and no menu controls", () => {
  const html = distHtml();
  const headerMatch = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/);
  assert.ok(headerMatch, "a <header> element must exist");
  const header = headerMatch[0];

  const headerTag = header.match(/^<header\b[^>]*>/)[0];
  assert.match(attr(headerTag, "class") ?? "", /\bheader\b/, "header must keep the .header class");

  const navTag = header.match(/<nav\b[^>]*>/);
  assert.ok(navTag, "header must contain a <nav>");
  assert.equal(attr(navTag[0], "aria-label"), "Main");

  const images = [...header.matchAll(/<img\b[^>]*>/g)].map(([tag]) => tag);
  assert.equal(images.length, 1, "header must contain only the availability dot image");
  const dot = images[0];
  assert.equal(attr(dot, "src"), "/images/green-dot.svg");
  assert.equal(attr(dot, "alt"), "");
  assert.equal(attr(dot, "aria-hidden"), "true");
  assert.equal(attr(dot, "width"), "10");
  assert.equal(attr(dot, "height"), "10");
  const statusMatch = header.match(/<p\b[^>]*class="[^"]*\bnav__status\b[^"]*"[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(statusMatch, "status element must exist");
  assert.equal(stripTags(statusMatch[1]), "Available", "status must read Available");

  const listMatch = header.match(/<ul\b[^>]*class="[^"]*\bnav__list\b[^"]*"[^>]*>([\s\S]*?)<\/ul>/);
  assert.ok(listMatch, "desktop nav list must exist");
  const navLinks = [...listMatch[1].matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([anchor]) => ({
    href: attr(anchor, "href"),
    label: stripTags(anchor),
  }));
  assert.deepEqual(navLinks, [
    { href: "#work", label: "Work" },
    { href: "#testimonials", label: "Testimonials" },
    { href: "#contact", label: "Contact" },
    { href: "#about", label: "About" },
  ]);

  const anchors = [...header.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([anchor]) => ({
    href: attr(anchor, "href"),
    label: stripTags(anchor),
  }));
  assert.deepEqual(anchors.at(-1), { href: "#contact", label: "Let’s talk →" }, "CTA must be the last header anchor");
  assert.equal(
    anchors.filter((anchor) => anchor.label === "Let’s talk →").length,
    1,
    "header must contain exactly one CTA",
  );

  assert.doesNotMatch(header, /<button\b/i, "header must not contain a hamburger/toggle button");
  assert.doesNotMatch(header, /aria-controls/i);
  assert.doesNotMatch(header, /aria-expanded/i);
  assert.doesNotMatch(header, /\bid=["']menu["']/i);
  assert.doesNotMatch(header, /nav__toggle/i);
  assert.doesNotMatch(header, /nav__menu/i);
  assert.doesNotMatch(header, /status-dot/i);
  assert.doesNotMatch(header, /<picture\b/i);
});

test("green dot asset matches the export and old status-dot assets are removed and unreferenced", () => {
  const greenDot = resolve(root, "public/images/green-dot.svg");
  assert.ok(existsSync(greenDot), "public/images/green-dot.svg must exist");
  const svg = readFileSync(greenDot, "utf8");
  assert.match(svg, /<svg\b/i);
  assert.match(svg, /\bwidth="10"/);
  assert.match(svg, /\bheight="10"/);
  assert.match(svg, /\bviewBox="0 0 10 10"/);
  assert.match(svg, /<circle\b[^>]*\bcx="5"[^>]*\bcy="5"[^>]*\br="4\.25"/);
  assert.match(svg, /fill="#00FF26"/i);
  assert.ok(existsSync(resolve(root, "dist/images/green-dot.svg")), "green-dot.svg must be copied into dist");

  for (const old of [
    "public/images/status-dot.svg",
    "public/images/status-dot-mobile.svg",
    "dist/images/status-dot.svg",
    "dist/images/status-dot-mobile.svg",
  ]) {
    assert.ok(!existsSync(resolve(root, old)), `${old} must be removed`);
  }

  for (const file of listDistFiles()) {
    if (![".html", ".css", ".js", ".mjs"].includes(extname(file).toLowerCase())) continue;
    assert.doesNotMatch(readFileSync(file, "utf8"), /status-dot/, `${file} must not reference status-dot`);
  }
  for (const file of ["src/components/Header.astro", "src/layouts/BaseLayout.astro", "src/pages/index.astro"]) {
    assert.doesNotMatch(readText(file), /status-dot/, `${file} must not reference status-dot`);
  }
});

test("emitted CSS hides nav links at <=768px, sizes header/padding, and offsets anchors", () => {
  const css = cssText(distHtml());

  assert.ok(
    hasRule(css, /\.header\b/, /background:\s*#141414/i),
    "in-flow .header must have a #141414 background",
  );
  assert.ok(
    hasRule(css, /\.header\b/, /color:\s*(?:#fff(?:fff)?|white)/i),
    "in-flow .header must have white text",
  );
  assert.ok(hasRule(css, /\.header\b/, /min-height:\s*72px/), ".header must be at least 72px tall on desktop");
  assert.ok(hasRule(css, /\.nav\b/, /max-width:\s*1440px/), ".nav must be capped at 1440px");
  assert.ok(hasRule(css, /\.nav\b/, /padding:\s*0 64px/), ".nav must use 64px side padding on desktop");

  const mobileBlocks = mediaBlocks(css, String.raw`max-width:\s*768px|width\s*<=\s*768px`);
  assert.ok(mobileBlocks.length > 0, "a <=768px media block must exist");
  const mobileCss = mobileBlocks.join("\n");

  assert.ok(
    hasRule(mobileCss, /\.nav__list\b/, /display:\s*none/),
    "<=768px must hide the nav link list",
  );
  assert.ok(
    !hasRule(css, /\.nav__status\b/, /display:\s*none/),
    "status must never be hidden",
  );
  assert.ok(
    !hasRule(css, /\.nav__cta\b/, /display:\s*none/),
    "CTA must never be hidden",
  );
  assert.ok(
    hasRule(mobileCss, /\.header\b/, /min-height:\s*83px/),
    "<=768px .header min-height must be 83px",
  );
  assert.ok(
    hasRule(mobileCss, /\.nav\b/, /padding:\s*0 24px/),
    "<=768px .nav must use 24px side padding",
  );

  assert.ok(
    hasRule(css, /\.nav__status\b/, /font-size:\s*(?:20px|var\(--fs-20\))/),
    "status must be 20px on desktop",
  );
  assert.ok(
    hasRule(mobileCss, /\.nav__status\b/, /font-size:\s*(?:16px|var\(--fs-16\))/),
    "status must be 16px on mobile",
  );
  assert.ok(hasRule(css, /\.nav__dot\b/, /width:\s*10px/), "dot must be 10px on desktop");
  assert.ok(hasRule(mobileCss, /\.nav__dot\b/, /width:\s*7px/), "dot must be 7px on mobile");
  assert.ok(hasRule(css, /\.nav__list\b/, /font-size:\s*(?:16px|var\(--fs-16\))/));
  assert.ok(hasRule(css, /\.nav__cta\b/, /font-size:\s*(?:16px|var\(--fs-16\))/));

  assert.ok(
    hasRule(css, /#work\s*,\s*#testimonials\s*,\s*#contact\s*,\s*#about/, /scroll-margin-top:\s*72px/),
    "anchor sections must offset by 72px on desktop",
  );
  assert.ok(
    hasRule(mobileCss, /#work\s*,\s*#testimonials\s*,\s*#contact\s*,\s*#about/, /scroll-margin-top:\s*83px/),
    "anchor sections must offset by 83px on mobile",
  );
});

test("Header.astro contains a vanilla pinned-state script evaluating load, rAF scroll, and resize", () => {
  const source = readText("src/components/Header.astro");
  const html = distHtml();
  const distScripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  const distScript = distScripts.find((code) => code.includes("data-pinned"));
  assert.ok(distScript, "built page must include the inline pinned-state script");

  const sourceScript = source.match(/<script\b[^>]*>([\s\S]*?)<\/script>/);
  assert.ok(sourceScript, "Header.astro must contain the pinned-state script");
  assert.doesNotMatch(source, /import\s+[^;]*(?:react|vue|svelte|solid)/i, "no UI framework imports");
  assert.doesNotMatch(source, /nav__toggle|aria-controls|aria-expanded|id=["']menu["']|nav__menu/);

  for (const [label, code] of [
    ["source", sourceScript[1]],
    ["dist", distScript],
  ]) {
    assert.match(
      code,
      /(?:getElementById\(["']work["']\)|querySelector\(["']#work["']\))/,
      `${label} script must find #work`,
    );
    assert.match(code, /querySelector\(["']\.header["']\)/, `${label} script must find the header`);
    assert.match(code, /getBoundingClientRect\(\)\.top\s*<=\s*headerHeight/, `${label} pinned condition`);
    assert.match(code, /header\.offsetHeight/, `${label} header height measurement`);
    assert.match(code, /requestAnimationFrame/, `${label} script must use rAF throttling`);
    assert.match(code, /addEventListener\(["']scroll["']/, `${label} script must listen to scroll`);
    assert.match(code, /addEventListener\(["']resize["']/, `${label} script must listen to resize`);
    assert.match(code, /setAttribute\(["']data-pinned["'],\s*["']true["']\)/, `${label} pinned setter`);
    assert.match(code, /removeAttribute\(["']data-pinned["']\)/, `${label} pinned remover`);
    assert.match(
      code,
      /(?:DOMContentLoaded|readyState|\bupdate\(\)\s*;)/,
      `${label} script must evaluate on initial load`,
    );
  }
});

test("pinned CSS fixes the header to a white light surface without shifting layout", () => {
  const css = cssText(distHtml());

  assert.ok(
    hasRule(css, new RegExp(`\\.header\\b[^{}]*${PINNED}`), /position:\s*fixed/),
    "pinned header must be position: fixed",
  );
  const pinnedBody = rules(css)
    .filter(({ selector }) => new RegExp(`\\.header\\b[^{}]*${PINNED}`).test(selector))
    .map(({ body }) => body)
    .join(";");
  assert.match(pinnedBody, /\btop:\s*0\b/);
  assert.match(pinnedBody, /\bleft:\s*0\b/);
  assert.match(pinnedBody, /\bright:\s*0\b/);
  assert.match(pinnedBody, /\bz-index:\s*50\b/);
  assert.match(pinnedBody, /background:\s*(?:#fff(?:fff)?|white)/i);
  assert.match(pinnedBody, /color:\s*#141414/i);

  assert.ok(
    hasRule(css, /\.header\b[^{}]*\[data-pinned/, /color:\s*#141414/i),
    "pinned header links/CTA must be dark",
  );

  assert.ok(
    hasRule(css, /\.header\b[^{}]*\[data-pinned[^{}]*\+\s*main\b/, /padding-top:\s*72px/),
    "pinned state must reserve the 72px header height on main so layout does not shift",
  );
  const mobileBlocks = mediaBlocks(css, String.raw`max-width:\s*768px|width\s*<=\s*768px`).join("\n");
  assert.ok(
    hasRule(mobileBlocks, /\.header\b[^{}]*\[data-pinned[^{}]*\+\s*main\b/, /padding-top:\s*83px/),
    "pinned state must reserve 83px on main at <=768px",
  );
});

test("hover, focus-visible, and reduced-motion styles cover dark and pinned-light states", () => {
  const css = cssText(distHtml());
  const reducedBlocks = mediaBlocks(css, String.raw`prefers-reduced-motion:\s*reduce`).join("\n");

  assert.ok(
    hasRule(css, /\.nav__list\b[^{}]*:hover|:hover[^{}]*\.nav__list\b/, /color:/),
    "dark nav links need hover styling",
  );
  assert.ok(hasRule(css, /\.nav__cta\b[^{}]*:hover/, /color:/), "dark CTA needs hover styling");
  assert.ok(
    hasRule(
      css,
      new RegExp(`${PINNED}[^{}]*\\.nav__list\\b[^{}]*:hover|${PINNED}[^{}]*:hover[^{}]*\\.nav__list\\b`),
      /(?:color|opacity|text-decoration):/,
    ),
    "pinned nav links need hover styling",
  );
  assert.ok(
    hasRule(css, new RegExp(`${PINNED}[^{}]*\\.nav__cta\\b[^{}]*:hover`), /(?:color|opacity|text-decoration):/),
    "pinned CTA needs hover styling",
  );
  assert.ok(
    hasRule(css, /\.nav__list\b[^{}]*:focus-visible/, /outline/),
    "dark nav links need focus-visible styling",
  );
  assert.ok(hasRule(css, /\.nav__cta\b[^{}]*:focus-visible/, /outline/), "dark CTA needs focus-visible styling");
  assert.ok(
    hasRule(css, new RegExp(`${PINNED}[^{}]*\\.nav__list\\b[^{}]*:focus-visible`), /outline/),
    "pinned nav links need focus-visible styling",
  );
  assert.ok(
    hasRule(css, new RegExp(`${PINNED}[^{}]*\\.nav__cta\\b[^{}]*:focus-visible`), /outline/),
    "pinned CTA needs focus-visible styling",
  );

  assert.match(reducedBlocks, /\.nav__list\b/, "reduced motion must cover nav links");
  assert.match(reducedBlocks, /\.nav__cta\b/, "reduced motion must cover the CTA");
  assert.match(reducedBlocks, /transition:\s*none/, "reduced motion must disable transitions");
});
