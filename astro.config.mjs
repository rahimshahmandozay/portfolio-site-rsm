import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";

const FALLBACK_SITE = "https://rahimshah.example";
const projectRoot = fileURLToPath(new URL(".", import.meta.url));

function resolveSiteOrigin(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return FALLBACK_SITE;

  const candidates = /^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? [raw] : [`https://${raw}`];
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      if (url.protocol === "http:" || url.protocol === "https:") {
        return url.origin;
      }
    } catch {
      // Fall through to the placeholder origin.
    }
  }
  return FALLBACK_SITE;
}

const env = loadEnv(process.env.NODE_ENV ?? "production", projectRoot, "");

export default defineConfig({
  output: "static",
  site: resolveSiteOrigin(env.SITE_URL),
  base: env.BASE_PATH || "/",
  integrations: [],
});
