// The RSS feed of the articles on this site (Medium posts have their own feed).
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getArticles } from "../lib/articles";
import { siteMetadata } from "../lib/site";

export async function GET(context: APIContext) {
  const articles = await getArticles();
  return rss({
    title: `${siteMetadata.siteName}: Articles`,
    description: siteMetadata.description,
    site: context.site ?? siteMetadata.siteUrl,
    trailingSlash: true,
    customData: `<language>${siteMetadata.language}</language>`,
    items: articles.map((article) => ({
      title: article.data.title,
      description: article.data.description,
      pubDate: article.data.date,
      link: article.slug,
      categories: article.data.categories,
    })),
  });
}
