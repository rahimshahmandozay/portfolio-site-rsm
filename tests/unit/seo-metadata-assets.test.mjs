import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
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

const metaMap = (html) => {
  const metas = new Map();
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const key = attr(tag, "property") ?? attr(tag, "name");
    if (key) metas.set(key.toLowerCase(), attr(tag, "content"));
  }
  return metas;
};

const linkHref = (html, rel) => {
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    if ((attr(tag, "rel") ?? "").toLowerCase() === rel) return attr(tag, "href");
  }
  return null;
};

const buildInto = (outDir, extraEnv = {}) => {
  const astroBin = resolve(root, "node_modules/astro/bin/astro.mjs");
  assert.ok(existsSync(astroBin), "astro CLI entrypoint must exist");
  const env = { ...process.env };
  delete env.SITE_URL;
  Object.assign(env, extraEnv);
  const result = spawnSync(process.execPath, [astroBin, "build", "--outDir", outDir], {
    cwd: root,
    encoding: "utf8",
    env,
  });
  assert.equal(result.status, 0, `astro build failed:\n${result.stdout}\n${result.stderr}`);
  return join(outDir, "index.html");
};

const withBuild = (extraEnv, run) => {
  const dir = mkdtempSync(join(tmpdir(), "portfolio-seo-"));
  try {
    const htmlPath = buildInto(dir, extraEnv);
    return run({ dir, htmlPath, html: readFileSync(htmlPath, "utf8") });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const assertHeadSeo = (html, expected) => {
  assert.match(html, /<html\b[^>]*\blang="en"/i, "<html lang='en'> must be present");
  assert.match(html, /<body\b[^>]*\bid="top"/i, "<body id='top'> must be present");

  const title = html.match(/<title>([\s\S]*?)<\/title>/i);
  assert.ok(title, "<title> must be present");
  assert.equal(decodeEntities(title[1]).trim(), expected.title);

  const metas = metaMap(html);
  assert.ok((metas.get("description") ?? "").trim().length > 0, "meta description must be non-empty");
  assert.equal(metas.get("description"), expected.description);
  assert.equal(metas.get("og:type"), "website");
  assert.equal(metas.get("og:title"), expected.title);
  assert.equal(metas.get("og:description"), expected.description);
  assert.equal(linkHref(html, "canonical"), `${expected.origin}/`);
  assert.equal(metas.get("og:url"), `${expected.origin}/`);
  assert.equal(metas.get("og:image"), `${expected.origin}/og-image.png`);
  assert.equal(metas.get("twitter:card"), "summary_large_image");
  assert.equal(metas.get("twitter:title"), expected.title);
  assert.equal(metas.get("twitter:description"), expected.description);
  assert.equal(metas.get("twitter:image"), `${expected.origin}/og-image.png`);
  assert.equal(linkHref(html, "icon"), "/favicon.svg");

  const iconTags = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((m) => m[0])
    .filter((t) => (attr(t, "rel") ?? "").toLowerCase() === "icon");
  assert.ok(iconTags.some((t) => attr(t, "type") === "image/svg+xml"), "favicon link must be type image/svg+xml");
};

const EXPECTED = {
  title: "Rahim Shah – UI/UX Designer",
  description:
    "Portfolio of Rahim Shah, a UI/UX and product designer creating thoughtful, clear digital experiences.",
};

test("default build emits complete SEO head tags from the placeholder origin and local assets", () => {
  withBuild({}, ({ dir, html }) => {
    assertHeadSeo(html, { ...EXPECTED, origin: "https://rahimshah.example" });

    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
    for (const [tag] of head.matchAll(/<link\b[^>]*>/gi)) {
      const rel = (attr(tag, "rel") ?? "").toLowerCase();
      if (["stylesheet", "preload", "preconnect", "dns-prefetch", "font"].includes(rel)) {
        const href = attr(tag, "href") ?? "";
        assert.ok(!/^https?:\/\//i.test(href), `head must not reference remote asset: ${tag}`);
      }
    }
    for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) {
      const src = attr(tag, "src");
      if (src) assert.ok(!/^https?:\/\//i.test(src), `script must not reference remote host: ${tag}`);
    }
    for (const host of ["figma.com", "fonts.googleapis.com", "fonts.gstatic.com"]) {
      assert.ok(!html.toLowerCase().includes(host), `built HTML must not contain ${host}`);
    }

    for (const file of ["favicon.svg", "og-image.png", "robots.txt"]) {
      assert.ok(existsSync(join(dir, file)), `dist/${file} must be emitted from public/`);
    }
  });
});

test("local social assets exist, are valid, and are copied into dist", () => {
  for (const file of ["public/favicon.svg", "public/og-image.png", "public/robots.txt"]) {
    assert.ok(existsSync(resolve(root, file)), `${file} must exist`);
  }

  const favicon = readText("public/favicon.svg");
  assert.match(favicon, /<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/i, "favicon must be valid SVG with namespace");
  assert.match(favicon, /<\/svg>\s*$/i, "favicon SVG must close");
  const colors = [...favicon.matchAll(/#[0-9a-f]{3,8}\b/gi)].map((m) => m[0].toLowerCase());
  assert.ok(colors.length > 0, "favicon must declare brand colors");
  assert.ok(colors.every((c) => c === "#141414" || c === "#d3ff00"), `favicon uses non-brand colors: ${colors.join(", ")}`);
  assert.ok(colors.includes("#141414") && colors.includes("#d3ff00"), "favicon must use both brand colors");
  assert.match(favicon, />\s*R\s*</, "favicon must contain an R monogram");

  const og = readFileSync(resolve(root, "public/og-image.png"));
  assert.deepEqual([...og.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], "og-image must be a PNG");
  assert.equal(og.readUInt32BE(16), 1200, "og-image width must be 1200");
  assert.equal(og.readUInt32BE(20), 630, "og-image height must be 630");
  assert.ok(og.length > 1000, "og-image must contain a rendered composition");

  const robots = readText("public/robots.txt");
  assert.match(robots, /^User-agent:\s*\*$/m);
  assert.match(robots, /^Allow:\s*\/$/m);
});

test("SITE_URL with trailing slash yields clean canonical and social URLs", () => {
  withBuild({ SITE_URL: "https://portfolio.example/" }, ({ html }) => {
    assertHeadSeo(html, { ...EXPECTED, origin: "https://portfolio.example" });
    assert.ok(!html.includes("portfolio.example//"), "must not contain double slashes in URLs");
  });
});

test("SITE_URL without trailing slash yields clean canonical and social URLs", () => {
  withBuild({ SITE_URL: "https://portfolio.example" }, ({ html }) => {
    assertHeadSeo(html, { ...EXPECTED, origin: "https://portfolio.example" });
    assert.ok(!html.includes("portfolio.example//"), "must not contain double slashes in URLs");
  });
});

test("no sitemap package or host-specific config exists", () => {
  const pkg = JSON.parse(readText("package.json"));
  const allDeps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  assert.ok(!Object.keys(allDeps).some((name) => /sitemap/i.test(name)), "no sitemap package may be added");
  for (const file of ["vercel.json", "netlify.toml", "wrangler.toml", "firebase.json", "staticwebapp.config.json", "_redirects", "now.json"]) {
    assert.ok(!existsSync(resolve(root, file)), `unexpected host config: ${file}`);
  }
});
