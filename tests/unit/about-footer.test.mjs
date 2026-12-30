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
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)));
const stripTags = (value) => decodeEntities(value.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
const attr = (tag, name) => {
  const match = tag.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)')`, "i"));
  return match ? decodeEntities(match[1] ?? match[2] ?? "") : null;
};
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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
  return [...linked, ...inline]
    .join("\n")
    .replace(/\[data-astro-cid-[^\]]*\]/g, "")
    .replace(/\s+/g, " ");
};

const mediaBlocks = (css, query) => {
  const blocks = [];
  const re = new RegExp(`@media\\s*\\(\\s*${query}\\s*\\)\\s*\\{`, "gi");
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

const widthBlocks = (css, width) =>
  mediaBlocks(css, `(?:max-width:\\s*${width}px|width\\s*<=\\s*${width}px)`);

const ruleBody = (css, selector) => {
  const re = new RegExp(`(?:^|[{},])\\s*${escapeRegExp(selector)}\\s*\\{([^{}]*)\\}`);
  const match = css.match(re);
  return match ? match[1] : null;
};

const decl = (body, property) => {
  if (!body) return null;
  const match = body.match(new RegExp(`(?:^|;)\\s*${escapeRegExp(property)}\\s*:\\s*([^;]+)`, "i"));
  return match ? match[1].trim() : null;
};

const extractSection = (html, id) => {
  const open = html.match(new RegExp(`<section\\b[^>]*\\bid=["']${id}["'][^>]*>`));
  assert.ok(open, `a <section id="${id}"> must exist`);
  const start = html.indexOf(open[0]);
  const end = html.indexOf("</section>", start);
  assert.ok(end > start, `${id} section must close`);
  return html.slice(start, end + "</section>".length);
};

const extractFooter = (html) => {
  const match = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/);
  assert.ok(match, "a <footer> element must exist");
  return match[0];
};

const extractAnchors = (fragment) =>
  [...fragment.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([anchor]) => ({
    tag: anchor.match(/<a\b[^>]*>/)?.[0] ?? "",
    href: attr(anchor, "href"),
    target: attr(anchor, "target"),
    rel: attr(anchor, "rel"),
    ariaLabel: attr(anchor, "aria-label"),
    label: stripTags(anchor),
    body: anchor,
  }));

const BIO =
  "UI/UX designer since 2024. During my university time, I believed in myself and wanted to be a designer instead of developer. Before becoming designer, I was building mobile apps. Design is a problem-solving skill that’s why I like it..";

test("About renders the verbatim copy, exported SVG portrait and removes the old PNG", () => {
  const html = distHtml();
  const about = extractSection(html, "about");
  const text = stripTags(about);

  const h2 = about.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/);
  assert.ok(h2, "about section must contain an h2");
  assert.equal(stripTags(h2[1]), "More about me");
  assert.match(attr(h2[0], "class") ?? "", /\btitle\b/);

  assert.ok(text.includes("2+ years of experience in the industry"), "subheading must be verbatim");
  assert.doesNotMatch(
    text,
    /2\+ years of experience in the industry\./,
    "subheading must not have a trailing period at any viewport",
  );
  assert.ok(text.includes("A 22 years old designer"), "name line must be verbatim");
  assert.ok(text.includes(BIO), "bio must be verbatim including the double period");
  assert.ok(text.endsWith("it.."), "bio must be the final text and end with a double period");

  const img = about.match(/<img\b[^>]*>/);
  assert.ok(img, "about section must contain the portrait img");
  assert.equal(attr(img[0], "src"), "/images/about-rahim.svg");
  assert.equal(attr(img[0], "alt"), "Rahim Shah in a white T-shirt");

  const svgFile = resolve(root, "public/images/about-rahim.svg");
  assert.ok(existsSync(svgFile), "public/images/about-rahim.svg must exist");
  const svg = readFileSync(svgFile, "utf8");
  assert.match(svg, /<svg\b[^>]*\bwidth="148"/, "about SVG must declare width 148");
  assert.match(svg, /<svg\b[^>]*\bheight="148"/, "about SVG must declare height 148");
  assert.match(svg, /<svg\b[^>]*\bviewBox="0 0 148 148"/, "about SVG must use the exported 148x148 viewBox");
  assert.match(svg, /<rect\b[^>]*\brx="16"/, "about SVG must keep the rounded-16 export box");
  assert.match(svg, /<rect\b[^>]*\bfill="#F4F7F2"/, "about SVG must keep the #F4F7F2 box background");
  assert.ok(existsSync(resolve(root, "dist/images/about-rahim.svg")), "dist portrait SVG must exist");

  assert.ok(!existsSync(resolve(root, "public/images/about-rahim.png")), "old about-rahim.png must be removed");
  assert.ok(!existsSync(resolve(root, "dist/images/about-rahim.png")), "old about-rahim.png must not be emitted");
  for (const file of [
    ...listFiles(resolve(root, "src")),
    ...listFiles(resolve(root, "dist"), [".html", ".css", ".js", ".mjs"]),
  ]) {
    assert.doesNotMatch(
      readFileSync(file, "utf8"),
      /about-rahim\.png/,
      `${file} must not reference the removed about-rahim.png`,
    );
  }
});

test("About CSS matches desktop sizing, hover/reduced-motion and mobile rules", () => {
  const css = cssText(distHtml());

  assert.equal(decl(ruleBody(css, ".about"), "max-width"), "640px");

  const experience = ruleBody(css, ".about__experience");
  assert.equal(decl(experience, "margin-top"), "4px");
  assert.match(decl(experience, "font-size") ?? "", /^(?:32px|var\(--fs-32\))$/);
  assert.equal(decl(experience, "font-weight"), "350");
  assert.match(decl(experience, "color") ?? "", /^(?:#8C8C8C|var\(--c-muted\))$/i);

  const profile = ruleBody(css, ".about__profile");
  assert.equal(decl(profile, "margin-top"), "40px");
  assert.equal(decl(profile, "gap"), "16px");

  const media = ruleBody(css, ".about__media");
  assert.equal(decl(media, "width"), "148px");
  assert.equal(decl(media, "height"), "148px");
  assert.equal(decl(media, "border-radius"), "16px");
  assert.equal(decl(media, "overflow"), "hidden");
  assert.match(decl(media, "background") ?? "", /^(?:#F4F7F2|var\(--c-soft\))$/i);

  const name = ruleBody(css, ".about__name");
  assert.match(decl(name, "font-size") ?? "", /^(?:24px|var\(--fs-24\))$/);
  assert.equal(decl(name, "font-weight"), "500");

  const bio = ruleBody(css, ".about__bio");
  assert.equal(decl(bio, "margin-top"), "6px");
  assert.match(decl(bio, "font-size") ?? "", /^(?:20px|var\(--fs-20\))$/);
  assert.equal(decl(bio, "font-weight"), "350");
  assert.match(decl(bio, "color") ?? "", /^(?:#8C8C8C|var\(--c-muted\))$/i);

  const hoverBlocks = mediaBlocks(css, "hover\\s*:\\s*hover");
  assert.ok(hoverBlocks.length > 0, "About must define a @media (hover: hover) block");
  assert.ok(
    hoverBlocks.some((block) =>
      /\.about__media:hover\s+\.about__photo[^{}]*\{[^{}]*transform:\s*scale\(1\.0[0-9]\)/.test(block),
    ),
    "portrait must scale slightly on hover inside the overflow-hidden frame",
  );

  const reduced = mediaBlocks(css, "prefers-reduced-motion\\s*:\\s*reduce").join("\n");
  assert.match(
    reduced,
    /\.about__media:hover\s+\.about__photo[^{}]*\{[^{}]*transform:\s*none/,
    "portrait hover scale must be disabled under reduced motion",
  );

  const mobileBlocks = widthBlocks(css, 768);
  assert.ok(mobileBlocks.length > 0, "About must define a <=768px media block");
  const mobile = mobileBlocks.join("\n");
  assert.equal(decl(ruleBody(mobile, ".about__experience"), "margin-top"), "9px");
  assert.equal(decl(ruleBody(mobile, ".about__experience"), "font-size"), "20px");
  assert.equal(decl(ruleBody(mobile, ".about__profile"), "margin-top"), "27px");
  assert.equal(decl(ruleBody(mobile, ".about__media"), "width"), "74px");
  assert.equal(decl(ruleBody(mobile, ".about__media"), "height"), "74px");
  assert.equal(decl(ruleBody(mobile, ".about__name"), "font-size"), "20px");
  assert.equal(decl(ruleBody(mobile, ".about__name"), "font-weight"), "350");
  assert.equal(decl(ruleBody(mobile, ".about__bio"), "margin-top"), "8px");
  assert.equal(decl(ruleBody(mobile, ".about__bio"), "font-size"), "16px");
});

test("Footer renders Follow me on socials, external link attributes and back-to-top", () => {
  const html = distHtml();
  const footer = extractFooter(html);
  const text = stripTags(footer);

  assert.ok(text.includes("Follow me on"), "footer must include the label");
  assert.ok(text.includes("LinkedIn, X(Twitter)"), "footer must render the socials line in order");
  assert.doesNotMatch(html, /href\s*=\s*["']#["']/, "no dead href='#' placeholders may exist");

  const anchors = extractAnchors(footer);
  const socials = anchors.filter((anchor) => anchor.href !== "#top");
  assert.deepEqual(
    socials.map(({ href, target, rel, label }) => ({ href, target, rel, label })),
    [
      {
        href: "https://www.linkedin.com/in/rahimshahmandozay",
        target: "_blank",
        rel: "noopener noreferrer",
        label: "LinkedIn",
      },
      {
        href: "https://x.com/rsmandozay",
        target: "_blank",
        rel: "noopener noreferrer",
        label: "X(Twitter)",
      },
    ],
  );

  const backToTop = anchors.find((anchor) => anchor.href === "#top");
  assert.ok(backToTop, "footer must include the back-to-top anchor");
  assert.equal(backToTop.ariaLabel, "Back to top");
  assert.equal(backToTop.target, null, "back-to-top must stay in-tab");
  const arrow = backToTop.body.match(/<img\b[^>]*>/);
  assert.ok(arrow, "back-to-top must contain the local arrow image");
  assert.equal(attr(arrow[0], "src"), "/images/arrow-up.svg");
  assert.equal(attr(arrow[0], "alt"), "", "the back-to-top arrow must be decorative with empty alt");
  assert.doesNotMatch(backToTop.body, /arrow-up-mobile/, "back-to-top must use the single local arrow asset");

  const body = html.match(/<body\b[^>]*>/);
  assert.ok(body, "body must exist");
  assert.equal(attr(body[0], "id"), "top", "the #top target must exist on body");

  assert.ok(existsSync(resolve(root, "public/images/arrow-up.svg")), "arrow-up.svg must exist");
  assert.ok(existsSync(resolve(root, "dist/images/arrow-up.svg")), "dist arrow-up.svg must exist");
});

test("Footer CSS matches responsive typography, spacing, box sizing, states and reduced motion", () => {
  const css = cssText(distHtml());
  const footer = ruleBody(css, ".footer");

  assert.equal(decl(ruleBody(css, ".footer__inner"), "justify-content"), "space-between");
  assert.equal(decl(footer, "margin-top"), "108px");
  assert.equal(decl(footer, "padding-bottom"), "124px");

  const label = ruleBody(css, ".footer__label");
  assert.match(decl(label, "font-size") ?? "", /^(?:24px|var\(--fs-24\))$/);
  assert.equal(decl(label, "font-weight"), "350");
  assert.match(decl(label, "color") ?? "", /^(?:#8C8C8C|var\(--c-muted\))$/i);

  const links = ruleBody(css, ".footer__links");
  assert.match(decl(links, "font-size") ?? "", /^(?:48px|var\(--fs-48\))$/);
  assert.equal(decl(links, "font-weight"), "350");

  const link = ruleBody(css, ".footer__links a");
  assert.equal(decl(link, "text-decoration"), "underline");
  assert.match(decl(link, "color") ?? "", /^(?:#141414|#000000|#000|inherit|var\(--c-dark\))$/i);

  const top = ruleBody(css, ".footer__top");
  assert.equal(decl(top, "width"), "100px");
  assert.equal(decl(top, "height"), "100px");
  assert.equal(decl(top, "border-radius"), "6px");
  assert.match(decl(top, "background") ?? "", /^(?:#F4F7F2|var\(--c-soft\))$/i);

  assert.equal(decl(ruleBody(css, ".footer__arrow"), "width"), "38px");

  const hoverBlocks = mediaBlocks(css, "hover\\s*:\\s*hover");
  assert.ok(hoverBlocks.length > 0, "hover@css must include hover rules");
  assert.match(css, /\.footer__links a:hover[^{}]*\{[^{}]*color:/, "footer links need hover styling");
  assert.match(css, /\.footer__top:hover[^{}]*\{[^{}]*background:/, "back-to-top needs hover styling");
  assert.match(
    css,
    /\.footer__links a:focus-visible[^{}]*\{[^{}]*outline:/,
    "footer links need focus-visible styling",
  );
  assert.match(css, /\.footer__top:focus-visible[^{}]*\{[^{}]*outline:/, "back-to-top needs focus-visible styling");

  const reduced = mediaBlocks(css, "prefers-reduced-motion\\s*:\\s*reduce").join("\n");
  assert.match(
    reduced,
    /\.footer__links a[\s\S]*?transition:\s*none|\.footer__top[\s\S]*?transition:\s*none/,
    "footer transitions must be disabled under reduced motion",
  );

  const tablet = widthBlocks(css, 1024).join("\n");
  assert.equal(decl(ruleBody(tablet, ".footer__label"), "font-size"), "20px");
  assert.equal(decl(ruleBody(tablet, ".footer__links"), "font-size"), "40px");

  const mobile = widthBlocks(css, 768).join("\n");
  assert.equal(decl(ruleBody(mobile, ".footer"), "margin-top"), "58px");
  assert.equal(decl(ruleBody(mobile, ".footer"), "padding-bottom"), "58px");
  assert.equal(decl(ruleBody(mobile, ".footer__label"), "font-size"), "16px");
  assert.equal(decl(ruleBody(mobile, ".footer__links"), "font-size"), "24px");
  assert.equal(decl(ruleBody(mobile, ".footer__top"), "width"), "48px");
  assert.equal(decl(ruleBody(mobile, ".footer__top"), "height"), "48px");
  assert.equal(decl(ruleBody(mobile, ".footer__arrow"), "width"), "18px");
});

test("About/Footer components are data-driven, localized and wired into index.astro", () => {
  const about = readText("src/components/About.astro");
  const footer = readText("src/components/Footer.astro");
  const layout = readText("src/layouts/BaseLayout.astro");
  const index = readText("src/pages/index.astro");

  assert.match(about, /from\s+["']\.\.\/data\/site["']/, "About must read site data");
  assert.match(about, /(?:site\.about|\babout)\.photo\b/, "About photo must come from site.about");
  assert.match(about, /(?:site\.about|\babout)\.photoAlt\b/, "About alt must come from site.about");
  assert.match(about, /\bid="about"/);
  assert.match(about, /\bclass="[^"]*\bcontainer\b[^"]*"/, "About section must use the container class");
  assert.doesNotMatch(about, /figma\.com/i);

  assert.match(footer, /from\s+["']\.\.\/data\/site["']/, "Footer must read site data");
  assert.match(footer, /site\.socials/, "Footer must read site.socials");
  assert.match(footer, /\.url\.trim\(\)/, "Footer must trim social URLs before rendering");
  assert.match(footer, /target="_blank"/);
  assert.match(footer, /rel="noopener noreferrer"/);
  assert.match(footer, /href="#top"/);
  assert.match(footer, /aria-label="Back to top"/);
  assert.match(footer, /arrow-up\.svg/);
  assert.doesNotMatch(footer, /figma\.com/i);

  assert.match(layout, /<body\b[^>]*\bid="top"/, "BaseLayout body must carry id='top'");

  assert.match(index, /import\s+About\s+from\s+["']\.\.\/components\/About\.astro["']/);
  assert.match(index, /import\s+Footer\s+from\s+["']\.\.\/components\/Footer\.astro["']/);
  assert.match(index, /<About\s*\/>/);
  assert.match(index, /<Footer\s*\/>/);
  const aboutIndex = index.indexOf("<About");
  const footerIndex = index.indexOf("<Footer");
  assert.ok(aboutIndex >= 0 && footerIndex > aboutIndex, "Footer must render after About");
});

test("dist has no figma.com references and all localized assets exist", () => {
  for (const file of listFiles(resolve(root, "dist"))) {
    if (![".html", ".css", ".js", ".mjs"].includes(extname(file).toLowerCase())) continue;
    const content = readFileSync(file, "utf8");
    assert.doesNotMatch(content, /figma\.com/i, `${file} must not reference figma.com`);
  }
  for (const image of ["/images/about-rahim.svg", "/images/arrow-up.svg"]) {
    assert.ok(existsSync(resolve(root, `dist${image}`)), `dist${image} must exist`);
  }
});
