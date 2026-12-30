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

const extractTestimonials = (html) =>
  [...html.matchAll(/<figure\b[^>]*\bdata-testimonial\b[^>]*>[\s\S]*?<\/figure>/g)].map((match) => match[0]);

const tokenValue = (css, name) => {
  const match = css.match(new RegExp(`--${name}:\\s*([^;}]+)`));
  return match ? match[1].trim() : null;
};

const resolveVars = (css, value) =>
  value.replace(/var\(\s*--([a-z0-9-]+)(?:\s*,[^)]*)?\)/gi, (_, name) => tokenValue(css, name) ?? `var(--${name})`);

const normalizeCssValue = (value) => value.toLowerCase().replace(/\s+/g, " ").trim();
const normalizeTuple = (value) => value.toLowerCase().replace(/\s*,\s*/g, ",").replace(/\s+/g, " ").trim();

const ruleBodies = (css, selectorRegex) => {
  const bodies = [];
  const re = new RegExp(`(?:^|[{}\\s])${selectorRegex}[^{}]*\\{([^{}]*)\\}`, "g");
  let match;
  while ((match = re.exec(css))) bodies.push(match[1]);
  return bodies;
};

const declaration = (body, property) => {
  const match = body.match(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;}]*)`, "i"));
  return match ? match[1].trim() : null;
};

const findRuleWith = (css, selectorRegex, property, expectedResolver) => {
  for (const body of ruleBodies(css, selectorRegex)) {
    const value = declaration(body, property);
    if (value !== null && expectedResolver(value)) return value;
  }
  return null;
};

const expectDeclaration = (css, selectorRegex, property, expected, { tuple = false } = {}) => {
  const normalize = tuple ? normalizeTuple : normalizeCssValue;
  const want = normalize(expected);
  const found = findRuleWith(css, selectorRegex, property, (value) => normalize(resolveVars(css, value)) === want);
  assert.ok(
    found,
    `${selectorRegex} must declare ${property}: ${expected} (found: ${ruleBodies(css, selectorRegex)
      .map((body) => declaration(body, property))
      .filter(Boolean)
      .join(" | ") || "none"})`,
  );
};

const EXPECTED = [
  {
    name: "Muhammad Nabi",
    flag: "🇹🇷",
    role: "Founder of codewithnabi.dev",
    title: "“Impressed by his work!”",
    quote:
      "“Rahim Shah has a different way of looking at design. He always focus on how things work. He is very attention to detail. I enjoy working with him as he pays attention to the details.”",
    avatar: "/images/avatar-muhammad-nabi.svg",
    alt: "Portrait of Muhammad Nabi",
    placeholder: false,
  },
  {
    name: "Shekiba Naseri",
    flag: "🇦🇫",
    role: "CEO of Talentforge hub",
    title: "“Easy to work with!”",
    quote:
      "“What I appreciate about him is how he understands an idea and turns it into something clear. He listens, asks the right questions, and brings logical solutions to the table.”",
    avatar: null,
    alt: null,
    placeholder: true,
  },
  {
    name: "Rahim Dad Azimi",
    flag: "🇦🇫",
    role: "Content creater at Hoshaan",
    title: "“My honest thought”",
    quote:
      "“Working with Rahim Shah has been a great experience. He has a good eye for details and simple way of solving problems. Pushing every pixel by logic is what he does.”",
    avatar: "/images/avatar-rahim-dad-azimi.svg",
    alt: "Portrait of Rahim Dad Azimi",
    placeholder: false,
  },
];

const testimonialSection = (html) => {
  const sectionMatch = html.match(/<section\b[^>]*\bid="testimonials"[^>]*>/);
  assert.ok(sectionMatch, 'a <section id="testimonials"> must exist');
  const sectionStart = html.indexOf(sectionMatch[0]);
  const sectionEnd = html.indexOf("</section>", sectionStart);
  assert.ok(sectionEnd > sectionStart, "testimonials section must close");
  return html.slice(sectionStart, sectionEnd + "</section>".length);
};

test("TestimonialCard exists and Testimonials renders all entries through it from typed data", () => {
  const cardPath = resolve(root, "src/components/TestimonialCard.astro");
  assert.ok(existsSync(cardPath), "src/components/TestimonialCard.astro must exist");
  const card = readFileSync(cardPath, "utf8");
  for (const field of ["title", "description", "image", "imageAlt", "flag", "name", "position"]) {
    assert.match(card, new RegExp(`\\b${field}\\b`), `TestimonialCard must accept the ${field} field`);
  }
  assert.match(card, /<figure\b[^>]*\bclass=["'][^"']*\bquote\b[^"']*["'][^>]*\bdata-testimonial\b|<figure\b[^>]*\bdata-testimonial\b[^>]*\bclass=["'][^"']*\bquote\b/);
  assert.match(card, /<blockquote\b/);
  assert.match(card, /<figcaption\b/);
  assert.match(card, /<h3\b/);
  assert.match(card, /image\.trim\(\)\.length\s*>\s*0/);
  assert.match(card, /data-avatar-placeholder/);
  assert.match(card, /aria-hidden=["']true["']/);

  const component = readText("src/components/Testimonials.astro");
  const index = readText("src/pages/index.astro");
  assert.match(component, /import\s+TestimonialCard\s+from\s+["']\.\/TestimonialCard\.astro["']/);
  assert.match(component, /from\s+["']\.\.\/data\/testimonials["']/);
  assert.match(component, /testimonials\.map/);
  assert.match(component, /<TestimonialCard\b/);
  assert.match(component, /<section\b[^>]*\bid=["']testimonials["'][^>]*\bclass=["'][^"']*\bcontainer\b[^>]*>/);
  assert.match(component, /<h2\b[^>]*class=["'][^"']*\btitle\b[^"']*["'][^>]*>People interested in my work<\/h2>/);

  assert.match(index, /import\s+Testimonials\s+from\s+["']\.\.\/components\/Testimonials\.astro["']/);
  const workIndex = index.indexOf("<Work");
  const testimonialsIndex = index.indexOf("<Testimonials");
  assert.ok(workIndex >= 0 && testimonialsIndex > workIndex, "Testimonials must render after Work");
});

test("dist renders the section heading and exactly three verbatim testimonial cards with single-flag name lines", () => {
  const html = distHtml();
  const sectionHtml = testimonialSection(html);
  assert.match(sectionHtml, /<section\b[^>]*\bclass=["'][^"']*\bcontainer\b[^"']*["']/, "section must use the container class");

  const h2 = sectionHtml.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/);
  assert.ok(h2, "testimonials section must contain an h2");
  assert.equal(stripTags(h2[1]), "People interested in my work");

  const cards = extractTestimonials(sectionHtml);
  assert.equal(cards.length, 3, "testimonials section must render exactly 3 data-testimonial cards");

  cards.forEach((card, index) => {
    const expected = EXPECTED[index];
    const title = card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/);
    assert.ok(title, `card ${index + 1} must contain an h3 title`);
    assert.equal(stripTags(title[1]), expected.title, `card ${index + 1} title`);

    const body = card.match(/<p\b[^>]*\bclass=["'][^"']*\bquote__text\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/);
    assert.ok(body, `card ${index + 1} must contain a quote__text paragraph`);
    assert.equal(stripTags(body[1]), expected.quote, `card ${index + 1} description must match verbatim`);

    const normalized = stripTags(card);
    assert.ok(normalized.includes(expected.role), `card ${index + 1} must preserve the verbatim role`);
    const nameLine = `${expected.flag} ${expected.name}`;
    assert.ok(normalized.includes(nameLine), `card ${index + 1} must contain the single-flag name line "${nameLine}"`);
  });

  assert.equal(html.split("🇹🇷").length - 1, 1, "dist/index.html must contain 🇹🇷 exactly once");
  assert.equal(html.split("🇦🇫").length - 1, 2, "dist/index.html must contain 🇦🇫 exactly twice");

  const normalizedHtml = html.replace(/\s+/g, " ");
  for (const expected of EXPECTED) {
    const line = `${expected.flag} ${expected.name}`;
    assert.equal(
      normalizedHtml.split(line).length - 1,
      1,
      `whitespace-normalized dist/index.html must contain "${line}" exactly once`,
    );
  }
});

test("avatars use two local SVG exports with exact alts and Shekiba uses the empty placeholder", () => {
  const html = distHtml();
  const sectionHtml = testimonialSection(html);
  const cards = extractTestimonials(sectionHtml);
  assert.equal(cards.length, 3);

  const avatarTags = [...sectionHtml.matchAll(/<img\b[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => (attr(tag, "class") ?? "").split(/\s+/).includes("quote__avatar"));
  assert.equal(avatarTags.length, 2, "exactly two testimonial avatar <img> elements must exist");

  cards.forEach((card, index) => {
    const expected = EXPECTED[index];
    const img = card.match(/<img\b[^>]*>/);
    if (expected.placeholder) {
      assert.equal(img, null, `card ${index + 1} must not contain an avatar <img>`);

      const placeholders = [
        ...card.matchAll(/<span\b[^>]*\bdata-avatar-placeholder\b[^>]*>([\s\S]*?)<\/span>/g),
      ];
      assert.equal(placeholders.length, 1, `card ${index + 1} must contain exactly one [data-avatar-placeholder]`);
      const [full, inner] = placeholders[0];
      const opening = full.slice(0, full.indexOf(">") + 1);
      assert.equal(stripTags(inner), "", "placeholder must contain no text/initials");
      assert.equal(attr(opening, "aria-hidden"), "true", "placeholder must be aria-hidden");
      const classes = (attr(opening, "class") ?? "").split(/\s+/);
      assert.ok(classes.includes("quote__avatar"), "placeholder must share the quote__avatar class");
      assert.ok(classes.includes("quote__avatar--placeholder"), "placeholder must use the placeholder class");
    } else {
      assert.ok(img, `card ${index + 1} must contain an avatar <img>`);
      assert.equal(attr(img[0], "src"), expected.avatar, `card ${index + 1} avatar src`);
      assert.equal(attr(img[0], "alt"), expected.alt, `card ${index + 1} avatar alt`);
      assert.equal(attr(img[0], "width"), "56", `card ${index + 1} avatar width`);
      assert.equal(attr(img[0], "height"), "56", `card ${index + 1} avatar height`);
      assert.ok((attr(img[0], "class") ?? "").split(/\s+/).includes("quote__avatar"));
    }
  });

  assert.equal(sectionHtml.split("data-avatar-placeholder").length - 1, 1, "exactly one placeholder must exist");

  for (const expected of EXPECTED.filter((item) => item.avatar)) {
    const publicFile = resolve(root, `public${expected.avatar}`);
    const distFile = resolve(root, `dist${expected.avatar}`);
    assert.ok(existsSync(publicFile), `public${expected.avatar} must exist`);
    assert.ok(existsSync(distFile), `dist${expected.avatar} must be copied into dist`);
    const svg = readFileSync(publicFile, "utf8");
    assert.match(svg, /<svg\b[^>]*\bwidth=["']56["'][^>]*\bheight=["']56["']/, `${expected.avatar} must be a 56x56 SVG`);
    assert.match(svg, /\bviewBox=["']0 0 56 56["']/, `${expected.avatar} must keep the 56x56 viewBox`);
    assert.ok(svg.length > 100, `${expected.avatar} must not be empty`);
  }

  for (const oldAsset of [
    "public/images/avatar-shekiba-naseri.png",
    "public/images/avatar-muhammad-nabi.png",
    "public/images/avatar-rahim-dad-azimi.png",
    "dist/images/avatar-shekiba-naseri.png",
    "dist/images/avatar-muhammad-nabi.png",
    "dist/images/avatar-rahim-dad-azimi.png",
  ]) {
    assert.ok(!existsSync(resolve(root, oldAsset)), `${oldAsset} must be removed`);
  }

  for (const file of [...listFiles(resolve(root, "src")), ...listFiles(resolve(root, "dist"))]) {
    if (![".astro", ".ts", ".css", ".js", ".mjs", ".html", ".json", ".svg"].includes(extname(file).toLowerCase())) continue;
    const content = readFileSync(file, "utf8");
    for (const staleName of ["avatar-shekiba-naseri.png", "avatar-muhammad-nabi.png", "avatar-rahim-dad-azimi.png"]) {
      assert.ok(!content.includes(staleName), `${file} must not reference the removed asset ${staleName}`);
    }
  }
});

test("emitted desktop CSS defines the three-column grid, card sizing, placeholder circle, and typography", () => {
  const html = distHtml();
  const css = cssText(html);

  expectDeclaration(css, "\\.quotes\\b", "display", "grid");
  expectDeclaration(css, "\\.quotes\\b", "grid-template-columns", "repeat(3,minmax(0,1fr))", { tuple: true });
  expectDeclaration(css, "\\.quotes\\b", "gap", "32px");
  expectDeclaration(css, "\\.quotes\\b", "margin-top", "36px");

  expectDeclaration(css, "\\.quote\\b", "min-height", "425px");
  expectDeclaration(css, "\\.quote\\b", "padding", "30px");
  expectDeclaration(css, "\\.quote\\b", "border", "2px solid #F4F7F2");
  expectDeclaration(css, "\\.quote\\b", "border-radius", "8px");

  expectDeclaration(css, "\\.quote__title\\b", "font-size", "24px");
  expectDeclaration(css, "\\.quote__title\\b", "font-weight", "400");
  expectDeclaration(css, "\\.quote__text\\b", "margin-top", "22px");
  expectDeclaration(css, "\\.quote__text\\b", "font-size", "20px");
  expectDeclaration(css, "\\.quote__text\\b", "font-weight", "350");

  expectDeclaration(css, "\\.quote__avatar\\b", "display", "block");
  expectDeclaration(css, "\\.quote__avatar\\b", "width", "56px");
  expectDeclaration(css, "\\.quote__avatar\\b", "height", "56px");
  expectDeclaration(css, "\\.quote__avatar\\b", "margin-bottom", "10px");
  expectDeclaration(css, "\\.quote__avatar\\b", "border-radius", "50%");
  expectDeclaration(css, "\\.quote__avatar\\b", "object-fit", "cover");
  expectDeclaration(css, "\\.quote__avatar--placeholder\\b", "background", "#F4F7F2");

  expectDeclaration(css, "\\.quote__name\\b", "font-size", "16px");
  expectDeclaration(css, "\\.quote__role\\b", "font-size", "16px");

  for (const tabletBlock of mediaBlocks(css, 1024)) {
    const bodies = ruleBodies(tabletBlock, "\\.quotes\\b");
    for (const body of bodies) {
      const columns = declaration(body, "grid-template-columns");
      if (columns) assert.doesNotMatch(columns, /repeat\(\s*2/i, "tablet tier keeps the desktop 3-column grid");
    }
  }
});

test("mobile <=768px renders a keyboard-focusable horizontal snap strip with hidden scrollbar and no page overflow rule", () => {
  const html = distHtml();
  const css = cssText(html);
  const sectionHtml = testimonialSection(html);

  const stripTag = sectionHtml.match(/<div\b[^>]*\bclass=["'][^"']*\bquotes\b[^"']*["'][^>]*>/);
  assert.ok(stripTag, "testimonial strip wrapper must exist");
  assert.equal(attr(stripTag[0], "tabindex"), "0", "strip wrapper must be keyboard focusable");
  assert.equal(attr(stripTag[0], "role"), "region", "strip wrapper must expose a region role");
  assert.ok((attr(stripTag[0], "aria-label") ?? "").trim().length > 0, "strip wrapper needs an aria-label");

  const mobileBlock = mediaBlocks(css, 768).find((block) => /\.quotes\b/.test(block));
  assert.ok(mobileBlock, "a <=768px media block for .quotes must exist");
  expectDeclaration(mobileBlock, "\\.quotes\\b", "display", "flex");
  expectDeclaration(mobileBlock, "\\.quotes\\b", "gap", "16px");
  expectDeclaration(mobileBlock, "\\.quotes\\b", "margin-top", "26px");
  expectDeclaration(mobileBlock, "\\.quotes\\b", "overflow-x", "auto");
  expectDeclaration(mobileBlock, "\\.quotes\\b", "scroll-snap-type", "x mandatory");
  expectDeclaration(mobileBlock, "\\.quotes\\b", "scrollbar-width", "none");
  expectDeclaration(mobileBlock, "\\.quote\\b", "flex", "0 0 342px");
  expectDeclaration(mobileBlock, "\\.quote\\b", "scroll-snap-align", "start");

  const scrollbarRule = findRuleWith(
    mobileBlock,
    "\\.quotes\\b[^{}]*::-webkit-scrollbar",
    "display",
    (value) => normalizeCssValue(value) === "none",
  );
  assert.ok(scrollbarRule, "mobile strip must hide the webkit scrollbar with display: none");

  for (const file of listFiles(resolve(root, "dist"), [".css"])) {
    const fileCss = readFileSync(file, "utf8").replace(/\s+/g, " ");
    for (const selector of ["body", "html"]) {
      for (const body of ruleBodies(fileCss, `${selector}\\b`)) {
        const overflowX = declaration(body, "overflow-x");
        if (overflowX) assert.doesNotMatch(overflowX, /\b(hidden|clip)\b/i, `${selector} must not clip page-level overflow`);
      }
    }
  }
});

test("dist and src contain no figma.com references and testimonial data module matches the contract", () => {
  for (const file of [...listFiles(resolve(root, "src")), ...listFiles(resolve(root, "dist"))]) {
    if (![".astro", ".ts", ".css", ".js", ".mjs", ".html", ".json", ".svg"].includes(extname(file).toLowerCase())) continue;
    const content = readFileSync(file, "utf8");
    assert.doesNotMatch(content, /figma\.com/i, `${file} must not reference figma.com`);
  }

  const data = readText("src/data/testimonials.ts");
  assert.match(data, /export interface Testimonial\b/);
  assert.match(data, /image:\s*"\/images\/avatar-muhammad-nabi\.svg"/);
  assert.match(data, /image:\s*""/);
  assert.match(data, /image:\s*"\/images\/avatar-rahim-dad-azimi\.svg"/);
  assert.match(data, /position:\s*"Content creater at Hoshaan"/);
});
