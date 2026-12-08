// Site data, read from the same content/ files the Gatsby theme used.
import type { ImageMetadata } from "astro";
import settings from "../../content/settings.json";
import hero from "../../content/sections/hero/hero.json";
import interests from "../../content/sections/interests/interests.json";
import projects from "../../content/sections/projects/projects.json";
import contact from "../../content/sections/contact/contact.json";

export const siteMetadata = settings.siteMetadata;
export const siteConfiguration = settings.siteConfiguration;
export { hero, interests, projects, contact };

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
