// Site data, read from the same content/ files the Gatsby theme used.
import type { ImageMetadata } from "astro";
import settings from "../../content/settings.json";
import heroJson from "../../content/sections/hero/hero.json";
import interestsJson from "../../content/sections/interests/interests.json";
import projectsJson from "../../content/sections/projects/projects.json";
import contactJson from "../../content/sections/contact/contact.json";

export const siteMetadata = settings.siteMetadata;
export const siteConfiguration = settings.siteConfiguration;

// Images are optional everywhere in the section files, as they were in the theme.
export interface ImageRef { src?: string; alt?: string; linkTo?: string }
export const hero = heroJson as typeof heroJson & { heroPhoto?: ImageRef; image?: ImageRef };
export const interests = interestsJson as Omit<typeof interestsJson, "interests"> & {
  // blogCategory: a blog category; the card then links to /blog/ filtered to it.
  interests: { label: string; image?: ImageRef; blogCategory?: string }[];
};
export const projects = projectsJson as Omit<typeof projectsJson, "projects"> & {
  projects: (Omit<(typeof projectsJson)["projects"][number], "image"> & { image?: ImageRef })[];
};
export const contact = contactJson;

// Content files point at images as "../../images/<file>". Resolve them by file name.
// A missing file is skipped with a warning, as the Gatsby theme skipped it silently
// (several section images were removed in "chore: clean up image assets").
const images = import.meta.glob<{ default: ImageMetadata }>(
  "../../content/images/*.{png,jpg,jpeg,webp,gif}",
  { eager: true },
);

const warned = new Set<string>();

export function contentImage(src: string | undefined): ImageMetadata | undefined {
  if (!src) return undefined;
  const name = src.split("/").pop();
  const match = Object.entries(images).find(([path]) => path.endsWith(`/${name}`));
  if (!match) {
    if (!warned.has(src)) console.warn(`[images] Not in content/images, skipped: ${src}`);
    warned.add(src);
    return undefined;
  }
  return match[1].default;
}

export const socialProfileLabels: Record<string, string> = {
  github: "GitHub",
  medium: "Medium",
  linkedin: "LinkedIn",
  mail: "Mail",
};

export function socialProfiles(from: string[]) {
  const social = siteMetadata.social as Record<string, string>;
  return from.map((profile) => {
    const id = profile.toLowerCase();
    if (!(id in socialProfileLabels)) throw new Error(`Unknown social profile ${profile}`);
    return { id, label: socialProfileLabels[id], url: social[id] };
  }).filter((p) => p.url);
}

// "April 26, 2026": the article page format (Gatsby's "MMMM DD, YYYY").
export function formatLongDate(date: Date): string {
  const month = date.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${month} ${day}, ${date.getUTCFullYear()}`;
}

// "Apr 26, 2026": the article card format.
export function formatShortDate(date: Date): string {
  const month = date.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `${month} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

// Internal page links get the trailing slash the site is served with:
// "/blog" -> "/blog/". Anchors ("/#about"), files ("/Hans-Knecht.pdf") and
// external URLs are left alone.
export function pageLink(url: string): string {
  if (!url.startsWith("/") || url.includes("#") || /\.[a-z0-9]+$/i.test(url) || url.endsWith("/")) return url;
  return `${url}/`;
}

export function isExternal(url: string): boolean {
  return /^(https?:)?\/\//.test(url) || url.startsWith("mailto:");
}

// Schema.org description of the author, shared by the homepage and articles.
export const authorSchema = {
  "@type": "Person",
  "@id": `${siteMetadata.siteUrl}/#person`,
  name: siteMetadata.author,
  url: siteMetadata.siteUrl,
  sameAs: Object.values(siteMetadata.social).filter((url) => url.startsWith("http")),
};
