import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const EMAIL = "rahimshah.mandozay@gmail.com";
const MAILTO = `mailto:${EMAIL}`;
const BOOKING_URL = "https://calendly.com/rahimshah-mandozay/15-minute-call";
const CARD_TEXT =
  "In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A short 15 min call, big impact.";

const readText = (relativePath) => readFileSync(resolve(root, relativePath), "utf8");
const decodeEntities = (value) =>
  value
    .replace(/&nbsp;/g, " ")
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
const escapeSelector = (selector) => selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const listFiles = (directory, extensions = null) => {
  if (!existsSync(directory)) return [];
  const files = [];
  for (const entry of readdirSync(directory)) {
    const absolute = resolve(directory, entry);
    if (statSync(absolute).isDirectory()) files.push(...listFiles(absolute, extensions));
    else if (!extensions || extensions.includes(extname(absolute).toLowerCase())) files.push(absolute);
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
  const linked = listFiles(resolve(root, "dist"), [".css"]).map((file) => readFileSync(file, "utf8"));
  return [...linked, ...inline].join("\n").replace(/\s+/g, " ");
};

const mediaBlocks = (css, width) => {
  const blocks = [];
  const re = new RegExp(`@media\\s*\\((?:max-width:\\s*${width}px|width\\s*<=\\s*${width}px)\\)\\s*\\{`, "g");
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

const sectionHtml = (html) => {
  const start = html.search(/<section\b[^>]*\bid=["']contact["'][^>]*>/);
  assert.ok(start >= 0, 'a <section id="contact"> must exist');
  const end = html.indexOf("</section>", start);
  assert.ok(end > start, "contact section must close");
  return html.slice(start, end + "</section>".length);
};

const anchorsIn = (fragment) =>
  [...fragment.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([anchor]) => {
    const tag = anchor.slice(0, anchor.indexOf(">") + 1);
    return {
      href: attr(tag, "href"),
      target: attr(tag, "target"),
      rel: attr(tag, "rel") ?? "",
      label: stripTags(anchor),
    };
  });

const ruleBody = (css, selector) => {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, " ");
  const exact = new RegExp(`^${escapeSelector(selector)}(?:\\[[^\\]]*\\])?$`);
  const bodies = [];
  for (const match of stripped.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(",").map((part) => part.trim());
    if (selectors.some((part) => exact.test(part))) bodies.push(match[2]);
  }
  assert.ok(bodies.length > 0, `CSS rule ${selector} must exist`);
  return bodies.join(";");
};

test("AC1: contact section renders Calendly CTA, mailto line, verbatim copy and no form or booking embed", () => {
  const html = distHtml();
  const section = sectionHtml(html);

  assert.match(section, /<section\b[^>]*\bid=["']contact["'][^>]*>/);
  const h2 = section.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/);
  assert.ok(h2, "contact section must contain an h2");
  assert.equal(stripTags(h2[1]), "Contact me");

  const h3 = section.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/);
  assert.ok(h3, "contact section must contain an h3");
  assert.equal(stripTags(h3[1]), "A simple way is to book a call");

  assert.ok(section.replace(/\s+/g, " ").includes(CARD_TEXT), "verbatim contact description must be present");

  const anchors = anchorsIn(section);
  assert.equal(anchors.length, 2, "contact section must contain exactly two anchors");
  const ctas = anchors.filter((anchor) => anchor.label === "Let’s talk on your project");
  assert.equal(ctas.length, 1, "exactly one primary Contact CTA anchor");
  assert.equal(ctas[0].href, BOOKING_URL);
  assert.equal(ctas[0].target, "_blank");
  assert.deepEqual(ctas[0].rel.split(/\s+/).sort(), ["noopener", "noreferrer"]);

  const emails = anchors.filter((anchor) => anchor.label === EMAIL);
  assert.equal(emails.length, 1, "exactly one email anchor");
  assert.equal(emails[0].href, MAILTO);
  assert.ok(stripTags(section).includes(`Or write me at ${EMAIL}`), "email line must read 'Or write me at' + address");

  assert.doesNotMatch(section, /<(?:form|input|textarea|select|script|iframe)\b/i, "no form controls or embeds in contact");
  assert.doesNotMatch(section, /calendly\.com\/[^"']*(?:widget|script)|assets\.calendly\.com/i, "no embedded Calendly widget");
});

test("AC2: exported 800x800 glow, single decorative img, no mobile glow and no figma.com references", () => {
  const glowPath = resolve(root, "public/images/contact-glow.svg");
  assert.ok(existsSync(glowPath), "public/images/contact-glow.svg must exist");
  const glow = readFileSync(glowPath, "utf8");
  assert.match(glow, /<svg\b[^>]*\bwidth="800"[^>]*\bheight="800"[^>]*\bviewBox="0 0 800 800"/i);
  assert.match(glow, /<circle\b[^>]*\bcx="400"[^>]*\bcy="400"[^>]*\br="200"[^>]*\bfill="#808080"/i);
  assert.match(glow, /stdDeviation="100"/i);
  assert.ok(existsSync(resolve(root, "dist/images/contact-glow.svg")), "glow must be copied into dist");

  assert.ok(!existsSync(resolve(root, "public/images/contact-glow-mobile.svg")), "mobile glow asset must be removed");
  assert.ok(!existsSync(resolve(root, "dist/images/contact-glow-mobile.svg")), "mobile glow must not be copied into dist");

  const section = sectionHtml(distHtml());
  assert.doesNotMatch(section, /<picture\b/i, "contact glow must not use picture/source switching");
  const images = [...section.matchAll(/<img\b[^>]*>/g)].map(([img]) => img);
  assert.equal(images.length, 1, "contact box must render exactly one img");
  assert.equal(attr(images[0], "src"), "/images/contact-glow.svg");
  assert.equal(attr(images[0], "alt"), "");
  assert.equal(attr(images[0], "aria-hidden"), "true");
  assert.equal(attr(images[0], "width"), "800");
  assert.equal(attr(images[0], "height"), "800");
  assert.match(attr(images[0], "class") ?? "", /\bcontact__glow\b/);

  const glowCss = ruleBody(cssText(distHtml()), ".contact__glow");
  assert.match(glowCss, /position:\s*absolute/);
  assert.match(glowCss, /pointer-events:\s*none/);
  assert.match(glowCss, /width:\s*800px/);
  assert.match(glowCss, /height:\s*800px/);
  assert.match(glowCss, /left:\s*50%/);
  assert.match(glowCss, /top:\s*50%/);
  assert.match(glowCss, /transform:\s*translate\(\s*-50%\s*,\s*-50%\s*\)/);

  const scanned = [...listFiles(resolve(root, "src")), ...listFiles(resolve(root, "dist"))];
  for (const file of scanned) {
    if (![".astro", ".ts", ".css", ".js", ".mjs", ".html", ".json", ".svg"].includes(extname(file).toLowerCase())) continue;
    const content = readFileSync(file, "utf8");
    assert.doesNotMatch(content, /figma\.com/i, `${file} must not reference figma.com`);
    assert.doesNotMatch(content, /contact-glow-mobile/i, `${file} must not reference contact-glow-mobile`);
  }
});

test("AC3: desktop CSS matches Figma box sizing, typography and centered absolute glow", () => {
  const css = cssText(distHtml());

  const sectionRule = ruleBody(css, ".contact-section");
  assert.match(sectionRule, /margin-top:\s*(?:var\(--sp-section\)|108px)/);

  const box = ruleBody(css, ".contact");
  assert.match(box, /min-height:\s*558px/);
  assert.match(box, /margin-top:\s*(?:36px|var\(--sp-36\))/);
  assert.match(box, /border-radius:\s*32px/);
  assert.match(box, /padding:\s*64px\s+24px/);
  assert.match(box, /gap:\s*45px/);
  assert.match(box, /background:\s*(?:#141414|var\(--c-dark\))/i);
  assert.match(box, /text-align:\s*center/);

  const heading = ruleBody(css, ".contact__heading");
  assert.match(heading, /font-size:\s*(?:var\(--fs-56\)|56px)/);
  assert.match(heading, /font-weight:\s*500/);
  assert.match(heading, /letter-spacing:\s*-2px/);

  const text = ruleBody(css, ".contact__text");
  assert.match(text, /max-width:\s*960px/);
  assert.match(text, /margin:\s*13px\s+auto\s+58px/);
  assert.match(text, /font-size:\s*(?:var\(--fs-24\)|24px)/);
  assert.match(text, /font-weight:\s*350/);
  assert.match(text, /color:\s*(?:#8C8C8C|var\(--c-muted\))/i);

  const email = ruleBody(css, ".contact__email");
  assert.match(email, /font-size:\s*(?:16px|var\(--fs-16\))/);
  assert.match(email, /color:\s*(?:#8C8C8C|var\(--c-muted\))/i);
  assert.match(css, /\.contact__email\b[^{}]*\ba\b[^{}]*\{[^{}]*color:\s*(?:#FFFFFF|var\(--c-white\))/i);
  assert.match(css, /\.contact__email\b[^{}]*\ba\b[^{}]*\{[^{}]*overflow-wrap:\s*anywhere/);

  assert.match(css, /\.contact__email\b[^{}]*\ba\b[^{}]*:hover/);
  assert.match(css, /\.contact__email\b[^{}]*\ba\b[^{}]*:focus-visible/);
  assert.match(css, /\.contact__cta\b[^{}]*:focus-visible/);
});

test("AC4: <=768px contact box is full-bleed with mobile typography and hidden description", () => {
  const css = cssText(distHtml());
  const mobileBlock = mediaBlocks(css, 768).find((block) => /\.contact__text\b/.test(block));
  assert.ok(mobileBlock, "a <=768px media block for the contact section must exist");

  const box = ruleBody(mobileBlock, ".contact");
  assert.match(box, /border-radius:\s*0/);
  assert.match(box, /margin:[^;]*calc\(\s*-1\s*\*\s*var\(--sp-64\)\s*\)/);
  assert.match(box, /padding:\s*48px\s+24px/);
  assert.match(box, /gap:\s*35px/);

  const heading = ruleBody(mobileBlock, ".contact__heading");
  assert.match(heading, /font-size:\s*(?:32px|var\(--fs-56\))/);
  assert.match(heading, /font-weight:\s*400/);
  assert.match(heading, /letter-spacing:\s*0/);

  assert.match(ruleBody(mobileBlock, ".contact__text"), /display:\s*none/);

  const cta = ruleBody(mobileBlock, ".contact__cta");
  assert.match(cta, /width:\s*100%/);
  assert.match(cta, /height:\s*(?:57px|var\(--button-height\))/);

  const email = ruleBody(mobileBlock, ".contact__email");
  assert.match(email, /font-size:\s*(?:12px|var\(--fs-12\))/);
  assert.match(email, /font-weight:\s*350/);

  const glow = ruleBody(mobileBlock, ".contact__glow");
  assert.match(glow, /width:\s*800px/);
  assert.match(glow, /height:\s*800px/);
});

test("AC5: shared CTA hover is no-shift, email/CTA have hover and focus-visible, reduced motion disables transitions", () => {
  const globalCss = readText("src/styles/global.css");
  const contactSource = readText("src/components/Contact.astro");
  const css = cssText(distHtml());

  const baseButton = ruleBody(globalCss, ".button");
  assert.match(baseButton, /border:\s*2px\s+solid\s+transparent/);

  const hoverPart = globalCss.slice(globalCss.indexOf("@media (hover: hover)"));
  assert.ok(globalCss.includes("@media (hover: hover)"), "hover effects must be gated to hover-capable devices");
  const primaryHover = ruleBody(hoverPart, ".button--primary:hover");
  assert.match(primaryHover, /background:\s*transparent/);
  assert.match(primaryHover, /border-color:\s*(?:#D3FF00|var\(--c-accent\))/i);
  assert.match(primaryHover, /color:\s*(?:#D3FF00|var\(--c-accent\))/i);
  assert.doesNotMatch(contactSource, /--c-accent-hover/, "contact must not override shared primary hover");
  assert.match(contactSource, /\bbutton--primary\b/);

  assert.match(css, /\.contact__email\b[^{}]*\ba\b[^{}]*:hover/);
  assert.match(css, /\.contact__email\b[^{}]*\ba\b[^{}]*:focus-visible/);
  assert.match(css, /\.contact__cta\b[^{}]*:focus-visible/);
  assert.match(css, /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)[\s\S]*?transition:\s*none/);
});

test("AC6: stale contact-mailto test is deleted and Contact is wired with data-driven values", () => {
  assert.ok(!existsSync(resolve(root, "tests/unit/contact-mailto.test.mjs")), "stale contact-mailto test must be removed");
  assert.ok(existsSync(resolve(root, "tests/unit/contact.test.mjs")), "replacement contact test must exist");

  const component = readText("src/components/Contact.astro");
  const index = readText("src/pages/index.astro");

  assert.match(component, /from\s+["']\.\.\/data\/site["']/);
  assert.match(component, /site\.bookingUrl/);
  assert.match(component, /site\.email/);
  assert.match(component, /contact\.glow/);
  assert.match(component, /id=["']contact["']/);
  assert.doesNotMatch(component, /<picture\b/);

  assert.match(index, /import\s+Contact\s+from\s+["']\.\.\/components\/Contact\.astro["']/);
  const workIndex = index.indexOf("<Work");
  const contactIndex = index.indexOf("<Contact");
  assert.ok(workIndex >= 0 && contactIndex > workIndex, "Contact must render after Work");
});
