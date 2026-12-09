import { getCollection, type CollectionEntry } from "astro:content";
import { siteMetadata } from "./site";

export type Article = CollectionEntry<"articles"> & { readingTime: string; slug: string };

// All articles, newest first, with the theme's reading-time text ("5 min read").
export async function getArticles(): Promise<Article[]> {
  const entries = await getCollection("articles");
  return entries
    .map((entry) => ({
      ...entry,
      slug: `/${entry.id}/`,
      readingTime: readingTime(entry.body ?? ""),
    }))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

// "N min read" at 200 words a minute, rounded up: the same text the
// reading-time package gave, for the Latin-script text this site has.
export function readingTime(text: string): string {
  const words = text.split(/[ \n\r\t]+/).filter(Boolean).length;
  return `${Math.ceil(Number((words / 200).toFixed(2)))} min read`;
}

export interface CardData {
  title: string;
  category: string;
  publishedAt: Date;
  link: string;
  readingTime?: string;
}

interface MediumItem {
  title: string;
  link: string;
  pubDate: string;
  categories: string[];
}

// The theme pulled Medium posts into "Latest Articles" in the visitor's browser.
// Here they are fetched once at build time; if Medium is unreachable the section
// shows blog articles only and the build carries on.
export async function getMediumArticles(): Promise<CardData[]> {
  const feed = `${siteMetadata.social.medium.replace(/\/+$/, "")}/feed`;
  const url = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`;
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { items?: MediumItem[] };
    return (data.items ?? [])
      // Comments have no categories; only keep articles.
      .filter((item) => item.categories.length > 0)
      .map((item) => ({
        title: item.title,
        category: item.categories[0],
        publishedAt: new Date(item.pubDate.replace(" ", "T") + "Z"),
        link: item.link,
      }));
  } catch (error) {
    console.warn(`[articles] Medium feed unavailable, showing blog articles only: ${error}`);
    return [];
  }
}
