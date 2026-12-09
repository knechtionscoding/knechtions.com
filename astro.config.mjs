// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { rehypeFigureCaptions } from "./src/lib/rehype-figure-captions.mjs";
import { utmLinks } from "./src/lib/utm-links.mjs";

export default defineConfig({
  site: "https://knechtions.com",
  // Keep Gatsby's folder layout so Cloudflare Pages needs no settings change:
  // static assets live in static/, the built site goes to public/.
  publicDir: "./static",
  outDir: "./public",
  server: { port: 8000 },
  // Gatsby served and linked every page with a trailing slash (/blog/).
  trailingSlash: "always",
  integrations: [sitemap(), utmLinks()],
  // Links marked data-astro-prefetch (articles and site navigation, never the
  // PDFs or external links) start loading their page on hover or focus.
  prefetch: { defaultStrategy: "hover" },
  markdown: {
    // The remark/rehype pipeline, like gatsby-transformer-remark: GFM on,
    // no smart quotes, and image titles rendered as captions.
    processor: unified({ gfm: true, smartypants: false, rehypePlugins: [rehypeFigureCaptions] }),
    // Prism, with the old theme's token colours in src/styles/prism.css.
    syntaxHighlight: "prism",
  },
});
