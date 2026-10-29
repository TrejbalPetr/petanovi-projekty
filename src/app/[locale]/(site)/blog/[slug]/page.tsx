import { notFound } from "next/navigation";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { formatDate, slugify, childrenToText } from "@/lib/utils";
import { colors, mono, sans } from "@/lib/typography";
import TableOfContents from "@/components/TableOfContents";
import DownloadsSection from "@/components/DownloadsSection";
import GpxViewer from "@/components/GpxViewer";
import type { ReactNode } from "react";

export async function generateStaticParams() {
  const csPosts = getAllPosts("cs").map((post) => ({ locale: "cs", slug: post.slug }));
  const enPosts = getAllPosts("en").map((post) => ({ locale: "en", slug: post.slug }));
  return [...csPosts, ...enPosts];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  const description = post.metaDescription || post.excerpt;
  const ogImg = post.ogImage || post.coverImage;
  return {
    title: `${post.title} — Peťanovi Projekty`,
    description,
    openGraph: {
      title: post.title,
      description,
      ...(ogImg ? { images: [{ url: ogImg }] } : {}),
    },
  };
}

const mdxComponents = {
  GpxViewer,
  h2: ({ children }: { children: ReactNode }) => {
    const id = slugify(childrenToText(children));
    return <h2 id={id}>{children}</h2>;
  },
  h3: ({ children }: { children: ReactNode }) => {
    const id = slugify(childrenToText(children));
    return <h3 id={id}>{children}</h3>;
  },
};

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t = await getTranslations("article");
  const tBlog = await getTranslations("blog");
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const { content } = await compileMDX({
    source: post.content,
    options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
    components: mdxComponents,
  });

  const categoryColor =
    post.category === "DIY"
      ? colors.yellow
      : post.category === "Expedice"
      ? colors.blue
      : colors.textSecondary;

  return (
    <div className="px-4 sm:px-8" style={{ paddingTop: "4rem", paddingBottom: "6rem" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>

        <nav
          className="font-mono flex items-center gap-2"
          style={{ color: colors.textSecondary, fontSize: mono.base, marginBottom: "3rem", letterSpacing: "0.05em" }}
        >
          <Link href="/" style={{ color: colors.blue, textDecoration: "none" }}>{t("breadcrumbHome")}</Link>
          <span style={{ color: colors.textMuted }}>/</span>
          <Link href="/blog" style={{ color: colors.blue, textDecoration: "none" }}>Blog</Link>
          <span style={{ color: colors.textMuted }}>/</span>
          <span>{post.slug}</span>
        </nav>

        {/* Language switcher */}
        {post.translationSlug && (
          <div style={{ marginBottom: "1.5rem" }}>
            <Link
              href={`/blog/${post.translationSlug}`}
              locale={locale === "cs" ? "en" : "cs"}
              className="font-mono"
              style={{
                color: colors.blue,
                border: `1px solid ${colors.blue}`,
                fontSize: mono.base,
                letterSpacing: "0.08em",
                padding: "4px 12px",
                textDecoration: "none",
                display: "inline-block",
                transition: "background-color 0.15s ease",
              }}
            >
              {locale === "cs" ? t("switchToEn") : t("switchToCs")}
            </Link>
          </div>
        )}

        <div style={{ marginBottom: "1.25rem" }}>
          <span
            className="font-mono"
            style={{
              color: categoryColor,
              border: `1px solid ${categoryColor}`,
              fontSize: mono.lg,
              letterSpacing: "0.1em",
              padding: "3px 10px",
              textTransform: "uppercase",
            }}
          >
            {post.category}
          </span>
        </div>

        <h1 style={{ fontSize: sans.h1, fontWeight: 700, color: colors.textPrimary, letterSpacing: "-0.03em", lineHeight: 1.15, marginBottom: "1.25rem" }}>
          {post.title}
        </h1>

        <div
          className="font-mono flex flex-wrap items-center gap-4"
          style={{ color: colors.blue, fontSize: mono.md, letterSpacing: "0.05em", marginBottom: "2.5rem", paddingBottom: "2rem", borderBottom: `1px solid ${colors.borderMedium}` }}
        >
          <span>{formatDate(post.date)}</span>
          <span style={{ color: colors.border }}>—</span>
          <span>{post.readingTime} {tBlog("minRead")}</span>
          {post.coordinates && (
            <>
              <span style={{ color: colors.border }}>—</span>
              <span>{post.coordinates}</span>
            </>
          )}
        </div>

        <div className="article-layout">
          <div
            className="article-cover"
            style={{ position: "relative", aspectRatio: "3/2", border: `1px solid ${colors.border}`, overflow: "hidden" }}
          >
            {post.coverImage ? (
              <Image src={post.coverImage} alt={post.title} fill style={{ objectFit: "cover" }} sizes="(max-width: 900px) 100vw, 740px" priority />
            ) : (
              <div style={{ width: "100%", height: "100%", backgroundColor: colors.surface, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span className="font-mono" style={{ color: colors.textMuted, fontSize: mono.base, letterSpacing: "0.1em" }}>
                  COVER_IMAGE // {post.slug.toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <aside>
            <div className="toc-sticky">
              <TableOfContents content={post.content} />
            </div>
          </aside>

          <article style={{ alignSelf: "start" }}>
            <div className="prose">{content}</div>
            {post.downloads && post.downloads.length > 0 && (
              <DownloadsSection downloads={post.downloads} />
            )}
          </article>
        </div>

        <div style={{ marginTop: "4rem", paddingTop: "2rem", borderTop: `1px solid rgba(30,58,95,0.4)` }}>
          <Link
            href="/blog"
            className="font-mono"
            style={{ color: colors.textSecondary, textDecoration: "none", fontSize: mono.base, letterSpacing: "0.08em" }}
          >
            {tBlog("back")}
          </Link>
        </div>
      </div>
    </div>
  );
}
