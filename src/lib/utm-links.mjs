// Adds UTM parameters to outbound links in every built HTML file, after the build.
// Ported unchanged in behaviour from the old gatsby-node.js onPostBuild hook.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const UTM_DEFAULTS = {
  utm_source: process.env.UTM_SOURCE || "knechtions.com",
  utm_medium: process.env.UTM_MEDIUM || "article",
  utm_campaign: process.env.UTM_CAMPAIGN || "blog",
};

const INCLUDE_INTERNAL = process.env.UTM_INCLUDE_INTERNAL === "true";
const SITE_HOST = (() => {
  try {
    return new URL(process.env.SITE_URL || "https://knechtions.com").hostname;
  } catch {
    return "knechtions.com";
  }
})();

function shouldSkipHref(href) {
  return (
    !href ||
    href.startsWith("#") ||
    href.startsWith("/") ||
    href.startsWith("./") ||
    href.startsWith("../") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  );
}

export function withUtm(href) {
  if (shouldSkipHref(href)) return href;

  let parsed;
  try {
    parsed = new URL(href);
  } catch {
    return href;
  }

  if (!["http:", "https:"].includes(parsed.protocol)) return href;
  if (!INCLUDE_INTERNAL && parsed.hostname === SITE_HOST) return href;

  Object.entries(UTM_DEFAULTS).forEach(([key, value]) => {
    if (!parsed.searchParams.has(key) && value) {
      parsed.searchParams.set(key, value);
    }
  });

  return parsed.toString();
}

function getHtmlFiles(dirPath) {
  const files = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const absolutePath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) files.push(...getHtmlFiles(absolutePath));
    else if (entry.isFile() && absolutePath.endsWith(".html")) files.push(absolutePath);
  }
  return files;
}

export function rewriteHtmlAnchors(html) {
  let modifiedCount = 0;
  const rewrittenHtml = html.replace(
    /(<a\b[^>]*\bhref\s*=\s*)(["'])([^"']+)\2/gi,
    (fullMatch, prefix, quote, href) => {
      // Attribute values are HTML-encoded (Astro writes & as &#x26;): decode before
      // parsing the URL, and encode & again when writing a changed link back.
      const decoded = href.replace(/&(amp|#38|#x26);/gi, "&");
      const rewritten = withUtm(decoded);
      if (rewritten === decoded) return fullMatch;
      modifiedCount += 1;
      return `${prefix}${quote}${rewritten.replace(/&/g, "&amp;")}${quote}`;
    },
  );
  return { rewrittenHtml, modifiedCount };
}

export function utmLinks() {
  return {
    name: "utm-links",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        let touchedFiles = 0;
        let modifiedLinks = 0;
        for (const filePath of getHtmlFiles(outDir)) {
          const original = fs.readFileSync(filePath, "utf8");
          const { rewrittenHtml, modifiedCount } = rewriteHtmlAnchors(original);
          if (modifiedCount > 0) {
            fs.writeFileSync(filePath, rewrittenHtml, "utf8");
            touchedFiles += 1;
            modifiedLinks += modifiedCount;
          }
        }
        logger.info(`UTM link rewrite complete: updated ${modifiedLinks} links in ${touchedFiles} HTML files.`);
      },
    },
  };
}
