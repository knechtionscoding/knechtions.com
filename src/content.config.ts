import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Articles stay in content/articles/<slug>/index.md, the same place as under Gatsby.
// The entry id is the folder name, which is also the URL: /<slug>.
const articles = defineCollection({
  loader: glob({
    pattern: "*/index.md",
    base: "./content/articles",
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    categories: z.array(z.string()).default([]),
    keywords: z.array(z.string()).optional(),
  }),
});

// Markdown sections of the home and legal pages (about.md, privacy.md, imprint.md).
const sections = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./content/sections" }),
  schema: z.object({
    imageSrc: z.string().optional(),
    imageAlt: z.string().optional(),
    sectionId: z.string().optional(),
  }),
});

export const collections = { articles, sections };
