import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CARD_1_TITLE =
  "Agrimate AI - AI-powered mobile app to manage crops easier and specific.";
const CARD_2_TITLE =
  "PJ Distributer - Website redesign for higher conversion to make more sales.";
const CARD_1_IMAGE = "/images/work-agrimate-ai.svg";
const CARD_2_IMAGE = "/images/work-pj-distributer.svg";
const SEE_LIVE = "See live";
const CASE_STUDY = "Read case study →";
const COMING_SOON = "Coming soon";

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
const stripTags = (value) =>
  decodeEntities(value.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
const textWithSpaces = (value) =>
  decodeEntities(value.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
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

const cssText = (html) => {
  const inline = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(
    (match) => match[1],
  );
  const linked = listFiles(resolve(root, "dist"))
    .filter((file) => extname(file).toLowerCase() === ".css")
    .map((file) => readFileSync(file, "utf8"));
  return [...linked, ...inline].join("\n").replace(/\s+/g, " ");
};

const extractMediaBlocks = (css, conditionPattern) => {
  const blocks = [];
  const re = new RegExp(`@media\\s*\\(${conditionPattern}\\)\\s*\\{`, "g");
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
  extractMediaBlocks(
    css,
    `(?:max-width:\\s*${width}px|width\\s*<=\\s*${width}px)`,
  );

const extractCards = (html) =>
  [
    ...html.matchAll(
      /<article\b[^>]*\bdata-project-card\b[^>]*>[\s\S]*?<\/article>/g,
    ),
  ].map((match) => match[0]);

const extractAnchors = (fragment) =>
  [...fragment.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([anchor]) => ({
    href: attr(anchor, "href"),
    target: attr(anchor, "target"),
    rel: attr(anchor, "rel"),
    label: stripTags(anchor),
  }));

const extractLinksRow = (card) => {
  const match = card.match(
    /<div\b[^>]*class="[^"]*\bproject-card__links\b[^"]*"[^>]*>([\s\S]*?)<\/div>/,
  );
  assert.ok(match, "each project card must contain a project-card__links row");
  return match[1];
};

const buildTo = (outDir) => {
  const astroBin = resolve(root, "node_modules/astro/bin/astro.mjs");
  assert.ok(existsSync(astroBin), "astro CLI entrypoint must exist");
  const result = spawnSync(process.execPath, [astroBin, "build", "--outDir", outDir], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(
    result.status,
    0,
    `astro build failed:\n${result.stdout}\n${result.stderr}`,
  );
  return readFileSync(join(outDir, "index.html"), "utf8");
};

test("work showcase renders the section, heading, two data-driven cards and local SVG assets", () => {
  const html = distHtml();
  const sectionMatch = html.match(/<section\b[^>]*\bid="work"[^>]*>/);
  assert.ok(sectionMatch, 'a <section id="work"> must exist');
  assert.match(
    sectionMatch[0],
    /\bclass="[^"]*\bcontainer\b[^"]*"/,
    "work section must use the shared container class",
  );

  const sectionStart = html.indexOf(sectionMatch[0]);
  const sectionEnd = html.indexOf("</section>", sectionStart);
  assert.ok(sectionEnd > sectionStart, "work section must close");
  const sectionHtml = html.slice(
    sectionStart,
    sectionEnd + "</section>".length,
  );

  const h2 = sectionHtml.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/);
  assert.ok(h2, "work section must contain an h2");
  assert.equal(stripTags(h2[1]), "My recent showcase");
  assert.match(h2[0], /\bclass="[^"]*\btitle\b[^"]*"/, "h2 must use the shared title class");

  const cards = extractCards(sectionHtml);
  assert.equal(cards.length, 2, "work section must render exactly 2 project cards");

  const expected = [
    { title: CARD_1_TITLE, image: CARD_1_IMAGE, typeClass: "project-card--case-study" },
    { title: CARD_2_TITLE, image: CARD_2_IMAGE, typeClass: "project-card--coming-soon" },
  ];
  cards.forEach((card, index) => {
    const img = card.match(/<img\b[^>]*>/);
    assert.ok(img, `card ${index + 1} must contain an img`);
    assert.equal(attr(img[0], "src"), expected[index].image);
    assert.ok(attr(img[0], "alt"), `card ${index + 1} image must have alt text`);
    assert.equal(attr(img[0], "width"), "640");
    assert.equal(attr(img[0], "height"), "640");
    assert.match(card, new RegExp(`\\b${expected[index].typeClass}\\b`));

    const title = card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/);
    assert.ok(title, `card ${index + 1} must contain an h3 title`);
    assert.equal(stripTags(title[1]), expected[index].title);
  });

  for (const relative of [
    "public/images/work-agrimate-ai.svg",
    "public/images/work-pj-distributer.svg",
    "dist/images/work-agrimate-ai.svg",
    "dist/images/work-pj-distributer.svg",
  ]) {
    const file = resolve(root, relative);
    assert.ok(existsSync(file), `${relative} must exist`);
    const svg = readFileSync(file, "utf8");
    const openTag = svg.match(/<svg\b[^>]*>/)?.[0];
    assert.ok(openTag, `${relative} must contain an svg root`);
    assert.equal(attr(openTag, "width"), "640", `${relative} width must be 640`);
    assert.equal(attr(openTag, "height"), "640", `${relative} height must be 640`);
    assert.equal(
      attr(openTag, "viewBox"),
      "0 0 640 640",
      `${relative} viewBox must be 640x640`,
    );
    const embedded = svg.match(/<image\b[^>]*\bhref="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/);
    assert.ok(embedded, `${relative} must embed a local web-friendly raster frame`);
    const bytes = Buffer.from(embedded[1], "base64");
    assert.equal(bytes.subarray(0, 4).toString("ascii"), "RIFF");
    assert.equal(bytes.subarray(8, 12).toString("ascii"), "WEBP");
    assert.doesNotMatch(
      svg,
      /\b(?:href|src)\s*=\s*["'](?:https?:)?\/\//i,
      `${relative} must not reference remote URLs`,
    );
  }

  for (const relative of [
    "public/images/agrimate-field.png",
    "public/images/agrimate-phone.png",
    "dist/images/agrimate-field.png",
    "dist/images/agrimate-phone.png",
  ]) {
    assert.equal(existsSync(resolve(root, relative)), false, `${relative} must be removed`);
  }
  for (const file of [
    ...listFiles(resolve(root, "src")),
    ...listFiles(resolve(root, "dist")).filter((path) =>
      [".html", ".css", ".js", ".mjs"].includes(extname(path).toLowerCase()),
    ),
  ]) {
    const content = readFileSync(file, "utf8");
    assert.doesNotMatch(content, /agrimate-field|agrimate-phone/, `${file} references an old crop`);
  }
});

test("launch cards render visible labels as plain text with static grey Coming soon and zero link anchors", () => {
  const html = distHtml();
  const cards = extractCards(html);
  assert.equal(cards.length, 2);

  const [card1, card2] = cards;

  const card1Row = extractLinksRow(card1);
  assert.equal(textWithSpaces(card1Row), `${SEE_LIVE} ${CASE_STUDY}`);
  assert.deepEqual(extractAnchors(card1), [
    {
      href: "https://www.behance.net/gallery/260436873/Agrimate-AI-a-better-way-to-manage-crops",
      target: "_blank",
      rel: "noopener noreferrer",
      label: CASE_STUDY,
    },
  ]);
  assert.ok(!card1.includes(COMING_SOON), "card 1 must not contain Coming soon");

  const card2Row = extractLinksRow(card2);
  assert.equal(textWithSpaces(card2Row), `${SEE_LIVE} ${COMING_SOON}`);
  assert.equal(extractAnchors(card2).length, 0, "card 2 must render no anchors");
  const comingSoonMatches = [...card2.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].filter(
    (match) => stripTags(match[1]) === COMING_SOON,
  );
  assert.equal(comingSoonMatches.length, 1, "card 2 must show exactly one static Coming soon");
  assert.equal((html.match(/Coming soon/g) ?? []).length, 1);
  assert.doesNotMatch(html, /href\s*=\s*["']#["']/, "no dead # hrefs may exist");

  const css = cssText(html);
  assert.match(
    css,
    /\.project-card__note\b[^{}]*\{[^{}]*color:\s*(?:#8C8C8C|var\(--c-muted\))/i,
    "Coming soon must be grey",
  );
  assert.match(css, /--c-muted:\s*#8C8C8C/i, "muted token must resolve to #8C8C8C");

  const cardSource = readText("src/components/ProjectCard.astro");
  assert.match(
    cardSource,
    /project\.type === "case-study" &&[\s\S]*Read case study →/,
    "card 1 case-study label must be rendered as plain text when its URL is empty",
  );
});

test("CSS defines the responsive grid, square clipped image frame, hover scale and reduced-motion guard", () => {
  const html = distHtml();
  const css = cssText(html);

  assert.match(
    css,
    /\.work\b[^{}]*\{[^{}]*grid-template-columns:\s*repeat\(\s*2\s*,\s*minmax\(\s*0\s*,\s*1fr\s*\)\s*\)/,
    "desktop .work grid must be 2 columns",
  );
  assert.match(css, /\.work\b[^{}]*\{[^{}]*gap:\s*32px/);
  assert.match(css, /\.work\b[^{}]*\{[^{}]*margin-top:\s*36px/);

  const mobileWork = widthBlocks(css, 768).find((block) => /\.work\b/.test(block));
  assert.ok(mobileWork, "a <=768px media block for .work must exist");
  assert.match(
    mobileWork,
    /grid-template-columns:\s*(?:minmax\(\s*0\s*,\s*1fr\s*\)|1fr|repeat\(\s*1\b)/,
    "<=768px .work grid must collapse to 1 column",
  );
  assert.match(mobileWork, /gap:\s*28px/);
  assert.match(mobileWork, /margin-top:\s*26px/);

  assert.match(css, /\.project-card__frame\b[^{}]*\{[^{}]*aspect-ratio:\s*1/);
  assert.match(css, /\.project-card__frame\b[^{}]*\{[^{}]*overflow:\s*hidden/);
  assert.match(css, /\.project-card__title\b[^{}]*\{[^{}]*font-size:\s*var\(--fs-32\)/);
  assert.match(css, /\.project-card__title\b[^{}]*\{[^{}]*font-weight:\s*400/);

  const hoverBlocks = extractMediaBlocks(css, "hover:\\s*hover");
  assert.ok(
    hoverBlocks.some((block) =>
      /\.project-card\b[^{}]*:hover\s+\.project-card__image\b[^{}]*\{[^{}]*transform:\s*scale\(1\.03\)/.test(
        block,
      ),
    ),
    "card image must scale(1.03) inside @media (hover: hover)",
  );
  assert.match(
    css,
    /\.project-card__image\b[^{}]*\{[^{}]*transition:\s*transform/,
    "card image must define a short transform transition",
  );

  const reducedBlocks = extractMediaBlocks(css, "prefers-reduced-motion:\\s*reduce");
  assert.ok(
    reducedBlocks.some((block) =>
      /\.project-card\b[^{}]*:hover\s+\.project-card__image\b[^{}]*\{[^{}]*transform:\s*none/.test(
        block,
      ),
    ),
    "reduced motion must disable the hover scale",
  );

  const cardSource = readText("src/components/ProjectCard.astro");
  const scaleMatches = cardSource.match(/scale\(/g) ?? [];
  assert.equal(scaleMatches.length, 1, "only the card image may scale on hover");
  assert.match(cardSource, /\.project-card__link:focus-visible\b[^{}]*\{/);
});

test("ProjectCard source gates anchors on trimmed URLs and launch data has exact two entries", () => {
  const card = readText("src/components/ProjectCard.astro");
  const work = readText("src/components/Work.astro");
  const projects = readText("src/data/projects.ts");
  const index = readText("src/pages/index.astro");

  assert.match(work, /from\s+["']\.\.\/data\/projects["']/);
  assert.match(work, /from\s+["'](?:\.\.\/components|\.)\/ProjectCard\.astro["']/);
  assert.match(work, /projects\.map/);
  assert.match(work, /\bid="work"/);
  assert.match(work, /My recent showcase/);

  assert.match(card, /project\.liveUrl\.trim\(\)/);
  assert.match(card, /project\.caseStudyUrl\.trim\(\)/);
  assert.match(card, /project\.liveUrl\.trim\(\)\.length\s*>\s*0/);
  assert.match(card, /project\.caseStudyUrl\.trim\(\)\.length\s*>\s*0/);
  assert.match(card, /See live/);
  assert.match(card, /Read case study →/);
  assert.match(card, /target="_blank"/);
  assert.match(card, /rel="noopener noreferrer"/);
  assert.match(card, /\bdata-project-card\b/);
  assert.match(card, /project\.type === "coming-soon"/);
  assert.doesNotMatch(card, /href\s*=\s*["']#["']/);

  assert.equal((projects.match(/id:\s*"/g) ?? []).length, 2, "launch data has two projects");
  assert.equal((projects.match(/liveUrl:\s*""/g) ?? []).length, 2, "both liveUrl fields launch empty");
  assert.equal(
    (projects.match(/caseStudyUrl:\s*""/g) ?? []).length,
    1,
    "only the PJ Distributer caseStudyUrl launches empty",
  );
  assert.ok(projects.includes(CARD_1_TITLE));
  assert.ok(projects.includes(CARD_2_TITLE));
  assert.ok(projects.includes(CARD_1_IMAGE));
  assert.ok(projects.includes(CARD_2_IMAGE));
  assert.match(projects, /id:\s*"agrimate-ai"[\s\S]*?type:\s*"case-study"/);
  assert.match(projects, /id:\s*"pj-distributer"[\s\S]*?type:\s*"coming-soon"/);
  assert.match(
    projects,
    /id:\s*"agrimate-ai"[\s\S]*?caseStudyUrl:\s*"https:\/\/www\.behance\.net\/gallery\/260436873\/Agrimate-AI-a-better-way-to-manage-crops"/,
  );

  assert.match(index, /import\s+Work\s+from\s+["']\.\.\/components\/Work\.astro["']/);
  const clientIndex = index.indexOf("<ClientLogos");
  const workIndex = index.indexOf("<Work");
  assert.ok(clientIndex >= 0 && workIndex > clientIndex, "Work must render after ClientLogos");
});

test("sample URLs activate anchors independently and a third data entry adds a third card with no .astro edits", () => {
  const projectsPath = resolve(root, "src/data/projects.ts");
  const original = readFileSync(projectsPath, "utf8");
  const originalHash = createHash("sha256").update(original).digest("hex");
  const outSample = mkdtempSync(join(tmpdir(), "cwn-work-sample-"));
  const outRestored = mkdtempSync(join(tmpdir(), "cwn-work-restored-"));

  const setField = (source, id, field, value) => {
    const pattern = new RegExp(`(id:\\s*"${id}"[\\s\\S]*?${field}:\\s*)"[^"]*"`);
    assert.match(source, pattern, `could not locate ${field} for ${id}`);
    return source.replace(pattern, `$1"${value}"`);
  };

  try {
    let sampleSource = original;
    sampleSource = setField(
      sampleSource,
      "agrimate-ai",
      "liveUrl",
      "https://example.com/agrimate-live",
    );
    sampleSource = setField(
      sampleSource,
      "agrimate-ai",
      "caseStudyUrl",
      "https://example.com/agrimate-case",
    );
    sampleSource = setField(
      sampleSource,
      "pj-distributer",
      "liveUrl",
      "https://example.com/pj-live",
    );
    sampleSource = setField(
      sampleSource,
      "pj-distributer",
      "caseStudyUrl",
      "https://example.com/pj-should-not-render",
    );
    sampleSource = sampleSource.replace(
      /\n\];\s*$/,
      `\n  {\n    id: "third-sample",\n    title: "Third sample project",\n    image: "/images/work-agrimate-ai.svg",\n    imageAlt: "Third sample image",\n    type: "case-study",\n    liveUrl: "   ",\n    caseStudyUrl: "",\n  },\n];\n`,
    );
    assert.match(sampleSource, /id:\s*"third-sample"/);
    writeFileSync(projectsPath, sampleSource, "utf8");

    const sampleCards = extractCards(buildTo(outSample));
    assert.equal(sampleCards.length, 3, "adding a third project must render a third card");
    assert.equal(
      stripTags(sampleCards[2].match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)[1]),
      "Third sample project",
    );
    assert.deepEqual(extractAnchors(sampleCards[2]), [], "whitespace-only URL stays plain text");

    assert.deepEqual(extractAnchors(sampleCards[0]), [
      {
        href: "https://example.com/agrimate-live",
        target: "_blank",
        rel: "noopener noreferrer",
        label: SEE_LIVE,
      },
      {
        href: "https://example.com/agrimate-case",
        target: "_blank",
        rel: "noopener noreferrer",
        label: CASE_STUDY,
      },
    ]);
    assert.deepEqual(extractAnchors(sampleCards[1]), [
      {
        href: "https://example.com/pj-live",
        target: "_blank",
        rel: "noopener noreferrer",
        label: SEE_LIVE,
      },
    ]);
    assert.ok(
      !sampleCards[1].includes(CASE_STUDY),
      "coming-soon cards never render Read case study",
    );
    assert.ok(sampleCards[1].includes(COMING_SOON), "coming-soon note stays static");

    writeFileSync(projectsPath, original, "utf8");
    assert.equal(
      createHash("sha256").update(readFileSync(projectsPath)).digest("hex"),
      originalHash,
      "projects.ts must be restored byte-identically",
    );

    const restoredHtml = buildTo(outRestored);
    const restoredCards = extractCards(restoredHtml);
    assert.equal(restoredCards.length, 2, "restoring data restores exactly two cards");
    assert.deepEqual(extractAnchors(restoredCards[0]), [
      {
        href: "https://www.behance.net/gallery/260436873/Agrimate-AI-a-better-way-to-manage-crops",
        target: "_blank",
        rel: "noopener noreferrer",
        label: CASE_STUDY,
      },
    ]);
    assert.deepEqual(extractAnchors(restoredCards[1]), []);
    assert.ok(restoredHtml.includes(SEE_LIVE), "See live label stays visible as plain text");
    assert.ok(restoredHtml.includes(CASE_STUDY), "Read case study link stays visible");
    assert.equal((restoredHtml.match(/Coming soon/g) ?? []).length, 1);
  } finally {
    writeFileSync(projectsPath, original, "utf8");
    rmSync(outSample, { recursive: true, force: true });
    rmSync(outRestored, { recursive: true, force: true });
  }
});

test("source and built output contain no figma.com references and keep images local", () => {
  const html = distHtml();
  const css = cssText(html);

  for (const file of [
    ...listFiles(resolve(root, "src")),
    ...listFiles(resolve(root, "dist")).filter((path) =>
      [".html", ".css", ".js", ".mjs", ".svg"].includes(extname(path).toLowerCase()),
    ),
  ]) {
    const content = readFileSync(file, "utf8");
    assert.doesNotMatch(content, /figma\.com/i, `${file} must not reference figma.com`);
  }
  assert.doesNotMatch(css, /url\(\s*["']?https?:\/\//i, "no remote CSS assets");
  assert.doesNotMatch(html, /<img\b[^>]*\bsrc=["'](?:https?:)?\/\//i, "no remote images");

  const imgSources = [...html.matchAll(/<img\b[^>]*>/g)].map(([tag]) => attr(tag, "src") ?? "");
  const workSources = imgSources.filter((source) => source.startsWith("/images/work-"));
  assert.deepEqual(workSources, [CARD_1_IMAGE, CARD_2_IMAGE]);
});
