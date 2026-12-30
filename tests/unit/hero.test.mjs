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
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
const stripTags = (value) => decodeEntities(value.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
const attr = (tag, name) => {
  const match = tag.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)')`, "i"));
  return match ? decodeEntities(match[1] ?? match[2] ?? "") : null;
};
const listFiles = (directory) => {
  if (!existsSync(directory)) return [];
  const files = [];
  for (const entry of readdirSync(directory)) {
    const absolute = resolve(directory, entry);
    if (statSync(absolute).isDirectory()) files.push(...listFiles(absolute));
    else files.push(absolute);
  }
  return files;
};
const distHtml = () => {
  const file = resolve(root, "dist/index.html");
  assert.ok(existsSync(file), "dist/index.html must exist (run npm run build first)");
  return readFileSync(file, "utf8");
};
const ruleBody = (css, selector) => {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `CSS rule ${selector} must exist`);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  return css.slice(open + 1, close);
};

test("hero portrait assets are exported with-shadow SVGs with preserved dimensions", () => {
  const desktop = readText("public/images/hero-rahim-with-shadow.svg");
  const mobile = readText("public/images/hero-rahim-mobile.svg");

  for (const [svg, width, height] of [
    [desktop, "752", "621"],
    [mobile, "342", "227"],
  ]) {
    assert.match(svg, /<svg\b/i);
    assert.match(svg, new RegExp(`viewBox="0 0 ${width} ${height}"`, "i"));
    assert.match(svg, new RegExp(`width="${width}"`, "i"));
    assert.match(svg, new RegExp(`height="${height}"`, "i"));
  }

  assert.ok(!existsSync(resolve(root, "public/images/hero-rahim.png")), "legacy hero-rahim.png must be removed");
});

test("hero source renders marquee, shared buttons, and responsive portraits", () => {
  const hero = readText("src/components/Hero.astro");
  const globalCss = readText("src/styles/global.css");

  assert.match(hero, /from\s+["']\.\.\/data\/site["']/);
  assert.match(hero, /hero\.tags/);
  assert.match(hero, /hero\.photoDesktop/);
  assert.match(hero, /hero\.photoMobile/);
  assert.match(hero, /hero\.photoAlt/);
  assert.match(hero, /aria-hidden="true"/);
  assert.match(hero, /target="_blank"/);
  assert.match(hero, /rel="noopener noreferrer"/);
  assert.doesNotMatch(hero, /href="#"/);

  assert.match(hero, /\.hero__inner\s*\{[^}]*height:\s*728px/);
  assert.match(hero, /\.hero__content\s*\{[^}]*padding:\s*166px[^;]*var\(--sp-64\)|\.hero__content\s*\{[^}]*padding:\s*166px[^;]*64px/);
  assert.match(hero, /width:\s*822px/);
  assert.match(hero, /max-width:\s*100%/);

  assert.match(hero, /\.hero__tags\s*\{[^}]*width:\s*528px[^}]*overflow:\s*hidden|\.hero__tags\s*\{[^}]*overflow:\s*hidden[^}]*width:\s*528px/);
  assert.match(hero, /\.hero__tags::before,[\s\S]*?\.hero__tags::after/);
  assert.match(hero, /width:\s*100px/);
  assert.match(hero, /@keyframes\s+hero-tags-marquee\s*\{[\s\S]*?translateX\(-50%\)/);
  assert.match(hero, /animation:\s*hero-tags-marquee\s+[^;]*linear[^;]*infinite/);

  const pillRule = ruleBody(hero, ".tags__item");
  assert.match(pillRule, /height:\s*40px/);
  assert.match(pillRule, /padding:\s*0\s+20px/);
  assert.match(pillRule, /border-radius:\s*99px/);
  assert.match(pillRule, /background:\s*(?:#1F1F1F|var\(--c-surface\))/i);
  assert.match(pillRule, /font-size:\s*(?:16px|var\(--fs-16\))/);
  assert.match(pillRule, /font-weight:\s*350/);

  assert.match(hero, /@media\s*\(max-width:\s*768px\)[\s\S]*?\.hero__tags\s*\{[^}]*display:\s*none/);
  assert.match(hero, /@media\s*\(max-width:\s*768px\)[\s\S]*?flex-direction:\s*column/);
  assert.match(hero, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.hero__tags-track\s*\{[^}]*animation:\s*none/);
  assert.match(hero, /\.hero__photo\s*\{[^}]*max-width:\s*100%|\.hero__photo[^{]*\{[^}]*max-width:\s*100%/);
  assert.match(hero, /aspect-ratio:\s*752\s*\/\s*621/);
  assert.match(hero, /aspect-ratio:\s*342\s*\/\s*227/);

  // Shared button hover/focus/reduced-motion contract
  const baseButton = ruleBody(globalCss, ".button");
  assert.match(baseButton, /border:\s*2px\s+solid\s+transparent/);
  const hoverStart = globalCss.indexOf("@media (hover: hover)");
  assert.ok(hoverStart >= 0, "hover effects must be gated to (hover: hover)");
  const hoverCss = globalCss.slice(hoverStart);
  const primaryHover = ruleBody(hoverCss, ".button--primary:hover");
  assert.match(primaryHover, /background:\s*transparent/);
  assert.match(primaryHover, /border-color:\s*#D3FF00/i);
  assert.match(primaryHover, /color:\s*#D3FF00/i);
  const secondaryHover = ruleBody(hoverCss, ".button--secondary:hover");
  assert.match(secondaryHover, /background:\s*transparent/);
  assert.match(secondaryHover, /border-color:\s*#1F1F1F/i);
  assert.match(secondaryHover, /color:\s*#FFFFFF/i);
  assert.match(globalCss, /:focus-visible\s*\{[^}]*outline:/);
  assert.match(globalCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?transition:\s*none/);
});

test("built hero has one h1, verbatim copy, duplicated tag track, CTA links, and portraits", () => {
  const html = distHtml();

  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
  assert.equal(h1s.length, 1, "page must render exactly one h1");
  assert.equal(stripTags(h1s[0][1]), "I’m Rahim Shah, I think before design.");
  assert.ok(html.includes("Think, sketch, and me + AI = extradentary result. Logical right?"));

  const tagLists = [...html.matchAll(/<ul\b[^>]*class="[^"]*\btags\b[^"]*"[^>]*>([\s\S]*?)<\/ul>/g)];
  assert.equal(tagLists.length, 2, "hero must render the original and duplicated tag tracks");
  const tagsOf = (list) => [...list[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((match) => stripTags(match[1]));
  const expectedTags = ["UI UX design", "Product design", "Design system", "UX research"];
  assert.deepEqual(tagsOf(tagLists[0]), expectedTags);
  assert.deepEqual(tagsOf(tagLists[1]), expectedTags);
  assert.notEqual(attr(tagLists[0][0], "aria-hidden"), "true");
  assert.equal(attr(tagLists[1][0], "aria-hidden"), "true");

  const anchors = [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([anchor]) => ({
    tag: anchor.slice(0, anchor.indexOf(">") + 1),
    text: stripTags(anchor),
  }));
  const resume = anchors.find((anchor) => anchor.text === "View resume");
  assert.ok(resume, "View resume anchor must exist");
  assert.equal(attr(resume.tag, "href"), "https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing");
  assert.equal(attr(resume.tag, "target"), "_blank");
  assert.deepEqual((attr(resume.tag, "rel") ?? "").split(/\s+/).sort(), ["noopener", "noreferrer"]);

  const primary = anchors.find((anchor) => anchor.text === "Let’s talk on your project");
  assert.ok(primary, "primary Calendly anchor must exist");
  assert.equal(attr(primary.tag, "href"), "https://calendly.com/rahimshah-mandozay/15-minute-call");
  assert.equal(attr(primary.tag, "target"), "_blank");
  assert.deepEqual((attr(primary.tag, "rel") ?? "").split(/\s+/).sort(), ["noopener", "noreferrer"]);

  assert.doesNotMatch(html, /href="#"/, "no dead placeholder links");

  const images = [...html.matchAll(/<img\b[^>]*>/g)].map(([tag]) => ({
    src: attr(tag, "src"),
    alt: attr(tag, "alt"),
  }));
  const expectedAlt = "Portrait of Rahim Shah in a black T-shirt, looking to the side";
  assert.ok(images.some((image) => image.src === "/images/hero-rahim-with-shadow.svg" && image.alt === expectedAlt));
  assert.ok(images.some((image) => image.src === "/images/hero-rahim-mobile.svg" && image.alt === expectedAlt));
  assert.ok(!images.some((image) => image.src === "/images/hero-rahim.png"));
});

test("dist contains local hero assets and no legacy hero png or figma references", () => {
  const files = listFiles(resolve(root, "dist"));
  assert.ok(files.length > 0, "dist must contain build output");
  assert.ok(existsSync(resolve(root, "dist/images/hero-rahim-with-shadow.svg")));
  assert.ok(existsSync(resolve(root, "dist/images/hero-rahim-mobile.svg")));
  assert.ok(!existsSync(resolve(root, "dist/images/hero-rahim.png")));

  for (const file of files) {
    if (![".html", ".css", ".js", ".mjs", ".txt", ".svg"].includes(extname(file).toLowerCase())) continue;
    const content = readFileSync(file, "utf8");
    assert.doesNotMatch(content, /figma\.com/i, `${file} must not reference figma.com`);
  }

  const sourceFiles = listFiles(resolve(root, "src"));
  for (const file of sourceFiles) {
    const content = readFileSync(file, "utf8");
    assert.doesNotMatch(content, /figma\.com/i, `${file} must not reference figma.com`);
  }
});
