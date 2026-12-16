import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";

const STATIC_PAGES = ["", "/blog", "/zasady"];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = routing.locales.flatMap((locale) =>
    STATIC_PAGES.map((page) => ({
      url: `${SITE_URL}/${locale}${page}`,
      changeFrequency: "weekly" as const,
      priority: page === "" ? 1 : 0.7,
    }))
  );

  const posts = routing.locales.flatMap((locale) =>
    getAllPosts(locale).map((post) => ({
      url: `${SITE_URL}/${locale}/blog/${post.slug}`,
      lastModified: post.updated || post.date ? new Date(post.updated || post.date) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }))
  );

  return [...pages, ...posts];
}
