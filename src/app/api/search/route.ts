import { getAllPosts } from "@/lib/posts";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";

export const dynamic = "force-dynamic";

function stripMarkdown(text: string): string {
  return text
    .replace(/<HtmlBlock\s+code="[^"]*"\s*\/>/g, "") // vlastní HTML do vyhledávání nepatří
    .replace(/<\/?[A-Za-z][^>]*>/g, " ") // MDX komponenty (galerie, mapy…)
    .replace(/```[\s\S]*?```/g, "")
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")
    .replace(/>\s+/g, "")
    .replace(/---+/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function GET(request: NextRequest) {
  // Jen články v jazyce, ve kterém čtenář web prohlíží
  const param = request.nextUrl.searchParams.get("locale");
  const locale = routing.locales.includes(param as "cs" | "en") ? param! : routing.defaultLocale;
  const posts = getAllPosts(locale);
  const index = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    date: post.date,
    readingTime: post.readingTime,
    content: stripMarkdown(post.content),
  }));
  return NextResponse.json(index);
}
