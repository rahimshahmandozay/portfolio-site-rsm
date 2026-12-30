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
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `CSS rule ${selector} must exist`);
  return match[1];
};
const sectionHtml = (html) => {
  const match = html.match(/<section\b[^>]*aria-label="Worked with"[^>]*>[\s\S]*?<\/section>/);
  assert.ok(match, "built page must contain the client logo strip landmark");
  return match[0];
};
const extractTracks = (section) => {
  const matches = [
    ...section.matchAll(
      /<(ul|div)\b[^>]*class="[^"]*\blogos__list\b[^"]*"[^>]*>[\s\S]*?<\/\1>/g,
    ),
  ];
  return matches.map((match) => match[0]);
};
const innerMarkup = (element) => {
  const openEnd = element.indexOf(">");
  const closeStart = element.lastIndexOf("</");
  return element.slice(openEnd + 1, closeStart).replace(/\s+/g, " ").trim();
};

test("client logo SVGs are exported with preserved viewBoxes and legacy PNGs are removed", () => {
  const expected = [
    ["public/images/logo-talent-forge.svg", "116", "40"],
    ["public/images/logo-al-habib-habibi.svg", "161", "40"],
  ];

  for (const [relativePath, width, height] of expected) {
    const svg = readText(relativePath);
    assert.match(svg, /<svg\b/i);
    assert.match(svg, new RegExp(`viewBox="0 0 ${width} ${height}"`, "i"));
    assert.match(svg, new RegExp(`width="${width}"`, "i"));
    assert.match(svg, new RegExp(`height="${height}"`, "i"));
  }

  for (const legacy of [
    "public/images/logo-talent-forge.png",
    "public/images/logo-al-habib-habibi.png",
  ]) {
    assert.ok(!existsSync(resolve(root, legacy)), `${legacy} must be removed`);

    const legacyName = legacy.split("/").pop();
    for (const file of listFiles(resolve(root, "src"))) {
      const content = readFileSync(file, "utf8");
      assert.ok(!content.includes(legacyName), `${file} must not reference ${legacyName}`);
    }
  }
});

test("ClientLogos source is data-driven, CSS-only, and matches the marquee contract", () => {
  const component = readText("src/components/ClientLogos.astro");
  const packageJson = JSON.parse(readText("package.json"));

  assert.match(component, /from\s+["']\.\.\/data\/clients["']/);
  assert.match(component, /clients\.map/);
  assert.match(component, /Worked with →/);
  assert.match(component, /<img\b[^>]*src=\{client\.logo\}/);
  assert.match(component, /alt=\{client\.alt\}/);
  assert.match(component, /width=\{client\.width\}/);
  assert.match(component, /height=\{client\.height\}/);
  assert.doesNotMatch(component, /<script\b/i, "logo marquee must be CSS-only with no JavaScript");
  assert.doesNotMatch(component, /\btabindex=|\brole="group"/, "logo strip must not add focus targets");

  const dependencyNames = [
    ...Object.keys(packageJson.dependencies ?? {}),
    ...Object.keys(packageJson.devDependencies ?? {}),
  ];
  for (const name of dependencyNames) {
    assert.doesNotMatch(
      name,
      /swiper|slick|embla|marquee|carousel|flickity|splide|keen-slider/i,
      `unexpected third-party marquee dependency: ${name}`,
    );
  }

  // Fixed label sits outside the clipped viewport and animated track; label styling matches Figma.
  assert.ok(component.indexOf("logos__label") < component.indexOf("logos__viewport"));
  assert.match(
    component,
    /<p\b[^>]*class="logos__label"[^>]*>Worked with →<\/p>[\s\S]*?<div\b[^>]*class="logos__viewport"[\s\S]*?<div\b[^>]*class="logos__track"[\s\S]*?aria-hidden="true"/,
  );

  const logosRule = ruleBody(component, ".logos");
  assert.match(logosRule, /height:\s*100px/);
  assert.match(logosRule, /overflow:\s*hidden/);

  const labelRule = ruleBody(component, ".logos__label");
  assert.match(labelRule, /font-size:\s*(?:20px|var\(--fs-20\))/);
  assert.match(labelRule, /font-weight:\s*400/);
  assert.match(labelRule, /color:\s*(?:#8C8C8C|var\(--c-muted\))/i);

  const viewportRule = ruleBody(component, ".logos__viewport");
  assert.match(viewportRule, /overflow:\s*hidden/);

  const trackRule = ruleBody(component, ".logos__track");
  assert.match(trackRule, /animation:\s*logos-marquee\s+[^;]*linear[^;]*infinite/);
  assert.match(component, /@keyframes\s+logos-marquee\s*\{[\s\S]*?translateX\(-50%\)/);

  const listRule = ruleBody(component, ".logos__list");
  assert.match(listRule, /gap:\s*120px/);

  const logoRule = ruleBody(component, ".logos__logo");
  assert.match(logoRule, /height:\s*40px/);

  const mobileStart = component.indexOf("@media (max-width: 768px)");
  assert.ok(mobileStart >= 0, "<=768px media query must exist");
  const mobileCss = component.slice(mobileStart);
  assert.match(mobileCss, /\.logos__label\s*\{[^}]*display:\s*none/);
  assert.match(ruleBody(mobileCss, ".logos__list"), /gap:\s*40px/);
  assert.match(ruleBody(mobileCss, ".logos__inner"), /padding:\s*0/);
  assert.match(ruleBody(mobileCss, ".logos__inner"), /max-width:\s*none/);

  const reducedStart = component.indexOf("@media (prefers-reduced-motion: reduce)");
  assert.ok(reducedStart >= 0, "prefers-reduced-motion rule must exist");
  assert.match(component.slice(reducedStart), /\.logos__track\s*\{[^}]*animation:\s*none/);
});

test("built client logo strip has fixed label, two identical tracks, exact alt text, and local 40px logos", () => {
  const html = distHtml();
  const section = sectionHtml(html);

  assert.ok(section.includes("Worked with →"), "Worked with label must be rendered verbatim");
  assert.match(section, /<section\b[^>]*\bclass="[^"]*\blogos\b[^"]*"/);
  assert.match(section, /<p\b[^>]*class="[^"]*\blogos__label\b[^"]*"[^>]*>Worked with →<\/p>/);

  const labelIndex = section.indexOf("logos__label");
  const trackIndex = section.indexOf("logos__track");
  assert.ok(labelIndex >= 0 && trackIndex > labelIndex, "fixed label must sit outside the animated track");

  const tracks = extractTracks(section);
  assert.equal(tracks.length, 2, "strip must render original and duplicated tracks");
  assert.equal(innerMarkup(tracks[0]), innerMarkup(tracks[1]), "both logo tracks must be identical");
  assert.notEqual(attr(tracks[0], "aria-hidden"), "true");
  assert.equal(attr(tracks[1], "aria-hidden"), "true");

  const expectedClients = [
    { src: "/images/logo-talent-forge.svg", alt: "Talent Forge logo", width: "116", height: "40" },
    { src: "/images/logo-al-habib-habibi.svg", alt: "Al Habib Habibi logo", width: "161", height: "40" },
  ];

  for (const track of tracks) {
    const images = [...track.matchAll(/<img\b[^>]*>/g)].map(([tag]) => ({
      src: attr(tag, "src"),
      alt: attr(tag, "alt"),
      width: attr(tag, "width"),
      height: attr(tag, "height"),
    }));
    assert.deepEqual(images, expectedClients);
  }

  assert.doesNotMatch(
    tracks[1],
    /<(?:a|button|input|select|textarea)\b|\btabindex=|\bhref=/i,
    "duplicate track must not contain focusable elements",
  );
  assert.doesNotMatch(
    section,
    /<(?:a|button|input|select|textarea)\b|\btabindex=/i,
    "logo strip must not expose focusable controls",
  );
});

test("built CSS emits marquee, responsive, and reduced-motion rules; legacy logo PNGs are absent", () => {
  const html = distHtml();
  const cssFiles = listFiles(resolve(root, "dist")).filter((file) => extname(file) === ".css");
  const inlineStyles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((match) => match[1]);
  const css = [...cssFiles.map((file) => readFileSync(file, "utf8")), ...inlineStyles].join("\n");

  assert.match(css, /@keyframes\s+logos-marquee\s*\{[\s\S]*?translateX?\(-50%\)/);
  const builtTrack = css.match(/\.logos__track[^{}]*\{([^}]*)\}/);
  assert.ok(builtTrack, "built CSS must contain the logo track rule");
  assert.match(builtTrack[1], /logos-marquee/);
  assert.match(builtTrack[1], /linear/);
  assert.match(builtTrack[1], /infinite/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.logos__viewport[^{}]*\{[^}]*overflow:\s*hidden/);
  assert.match(css, /\.logos__label[^{}]*\{[^}]*color:\s*(?:#8C8C8C|var\(--c-muted\))/i);

  const legacyNames = ["logo-talent-forge.png", "logo-al-habib-habibi.png"];
  for (const legacy of legacyNames) {
    assert.ok(!existsSync(resolve(root, "dist/images", legacy)), `dist/images/${legacy} must be absent`);
    for (const file of listFiles(resolve(root, "dist"))) {
      if (![".html", ".css", ".js", ".mjs"].includes(extname(file).toLowerCase())) continue;
      const content = readFileSync(file, "utf8");
      assert.ok(!content.includes(legacy), `${legacy} must be unreferenced in ${file}`);
    }
  }

  assert.ok(existsSync(resolve(root, "dist/images/logo-talent-forge.svg")));
  assert.ok(existsSync(resolve(root, "dist/images/logo-al-habib-habibi.svg")));
});
