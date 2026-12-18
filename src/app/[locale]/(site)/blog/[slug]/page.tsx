import { notFound } from "next/navigation";
import type { Post } from "@/lib/types";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { getAllPosts, getPostBySlug, getHomepageSettings } from "@/lib/posts";
import AuthorCard from "@/components/AuthorCard";
import { formatDate, slugify, childrenToText } from "@/lib/utils";
import { colors, mono, sans } from "@/lib/typography";
import TableOfContents from "@/components/TableOfContents";
import DownloadsSection from "@/components/DownloadsSection";
import GpxViewer from "@/components/GpxViewer";
import BlueprintGrid from "@/components/BlueprintGrid";
import { isAdmin } from "@/lib/adminSession";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/lib/site";
import ArticleImage from "@/components/ArticleImage";
import { Gallery, GalleryImage } from "@/components/Gallery";
import Lightbox from "@/components/Lightbox";
import HtmlBlock from "@/components/HtmlBlock";
import type { ReactNode } from "react";

export async function generateStaticParams() {
  const csPosts = getAllPosts("cs").map((post) => ({ locale: "cs", slug: post.slug }));
  const enPosts = getAllPosts("en").map((post) => ({ locale: "en", slug: post.slug }));
  return [...csPosts, ...enPosts];
}

// Publikovaný článek pro každého, koncept jen pro přihlášeného admina (náhled)
async function loadPost(slug: string) {
  return getPostBySlug(slug) ?? getPostBySlug(slug, { includeDrafts: await isAdmin() });
}

// Adresy jazykových verzí článku (hreflang) — jen když existuje zveřejněný překlad
function articleAlternates(post: Post) {
  const lang = post.lang ?? "cs";
  const canonical = `/${lang}/blog/${post.slug}`;
  const translation = post.translationSlug ? getPostBySlug(post.translationSlug) : null;
  if (!translation || (translation.lang ?? "cs") === lang) return { canonical };
  const otherLang = translation.lang ?? "cs";
  const languages: Record<string, string> = {
    [lang]: canonical,
    [otherLang]: `/${otherLang}/blog/${translation.slug}`,
  };
  languages["x-default"] = languages.cs;
  return { canonical, languages };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const post = await loadPost(slug);
  if (!post) return {};
  const description = post.metaDescription || post.excerpt;
  const ogImg = post.ogImage || post.coverImage;
  return {
    title: `${post.title} — Peťanovi Projekty`,
    authors: [{ name: AUTHOR_NAME }],
    ...(post.draft ? { robots: { index: false, follow: false } } : {}),
    description,
    alternates: articleAlternates(post),
    openGraph: {
      type: "article",
      title: post.title,
      description,
      authors: [AUTHOR_NAME],
      publishedTime: post.date,
      ...(post.updated ? { modifiedTime: post.updated } : {}),
      ...(ogImg ? { images: [{ url: ogImg }] } : {}),
    },
  };
}

const mdxComponents = {
  GpxViewer,
  Gallery,
  GalleryImage,
  HtmlBlock,
  img: ArticleImage,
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
  const post = await loadPost(slug);
  if (!post) notFound();
  // Článek existuje jen v jednom jazyce — /en/blog/<český-článek> přesměrujeme na /cs/…
  const postLang = post.lang ?? "cs";
  if (postLang !== locale) redirect({ href: `/blog/${post.slug}`, locale: postLang });
  const tCat = await getTranslations("categories");
  const admin = await isAdmin();
  const editUrl =
    process.env.NODE_ENV === "development"
      ? `/keystatic/collection/posts/item/${post.slug}`
      : `/keystatic/branch/main/collection/posts/item/${post.slug}`;

  // Seznam je seřazený od nejnovějšího — "předchozí" = starší, "další" = novější
  const siblings = getAllPosts(locale);
  const index = siblings.findIndex((p) => p.slug === post.slug);
  const olderPost = index >= 0 ? siblings[index + 1] : undefined;
  const newerPost = index > 0 ? siblings[index - 1] : undefined;
  const author = getHomepageSettings(locale);
  const showUpdated = !!post.updated && post.updated > post.date;

  // Strukturovaná data pro Google (článek, autor, data vydání a úpravy)
  const articleUrl = `${SITE_URL}/${locale}/blog/${post.slug}`;
  const imageUrl = post.ogImage || post.coverImage;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    inLanguage: locale,
    articleSection: post.category,
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    url: articleUrl,
    ...(imageUrl ? { image: `${SITE_URL}${imageUrl}` } : {}),
    author: { "@type": "Person", name: AUTHOR_NAME, url: `${SITE_URL}/${locale}#o-mne` },
    publisher: { "@type": "Person", name: AUTHOR_NAME },
    isPartOf: { "@type": "Blog", name: SITE_NAME, url: `${SITE_URL}/${locale}` },
  };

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
      : colors.orange;

  return (
    <div className="px-4 sm:px-8" style={{ position: "relative", paddingTop: "4rem", paddingBottom: "6rem" }}>
      {!post.draft && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <Lightbox />
      {admin && (
        // Rychlá úprava článku — vidí jen přihlášený admin
        <a href={editUrl} className="edit-fab" aria-label={t("editPost")} title={t("editPost")}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </a>
      )}
      <BlueprintGrid className="blueprint-grid--fade" />
      <div style={{ position: "relative", zIndex: 1, maxWidth: "1000px", margin: "0 auto" }}>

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

        <div className="flex flex-wrap items-center gap-3" style={{ marginBottom: "1.25rem" }}>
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
            {tCat(post.category)}
          </span>
          {post.draft && (
            <span
              className="font-mono"
              style={{
                color: colors.orange,
                border: `1px solid ${colors.orange}`,
                backgroundColor: "rgba(249, 115, 22, 0.12)",
                fontSize: mono.lg,
                letterSpacing: "0.1em",
                padding: "3px 10px",
              }}
            >
              {t("draftBadge")}
            </span>
          )}
        </div>

        <h1 style={{ fontSize: sans.h1, fontWeight: 700, color: colors.textPrimary, letterSpacing: "-0.03em", lineHeight: 1.15, marginBottom: "1.25rem" }}>
          {post.title}
        </h1>

        <div
          className="font-mono flex flex-wrap items-center gap-4"
          style={{ color: colors.blue, fontSize: mono.md, letterSpacing: "0.05em", marginBottom: "2.5rem", paddingBottom: "2rem", borderBottom: `1px solid ${colors.borderMedium}` }}
        >
          <span>{formatDate(post.date)}</span>
          {showUpdated && (
            <span style={{ color: colors.yellow }}>
              {t("updated")} {formatDate(post.updated!)}
            </span>
          )}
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
              <a href={post.coverImage} data-lightbox="" data-caption={post.title} className="zoomable" style={{ position: "absolute", inset: 0 }} aria-label={post.title}>
                <Image src={post.coverImage} alt={post.title} fill style={{ objectFit: "cover" }} sizes="(max-width: 900px) 100vw, 740px" priority />
              </a>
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
              <TableOfContents
                content={post.content}
                extra={post.downloads?.length ? [{ id: "ke-stazeni", text: t("downloads") }] : []}
              />
            </div>
          </aside>

          <article style={{ alignSelf: "start" }}>
            <div className="prose">{content}</div>
            {post.downloads && post.downloads.length > 0 && (
              <DownloadsSection downloads={post.downloads} />
            )}
          </article>
        </div>

        <AuthorCard photo={author.aboutPhoto} bio={author.authorShortBio} />

        {(olderPost || newerPost) && (
          <nav
            aria-label={t("moreArticles")}
            className="grid sm:grid-cols-2"
            style={{ gap: "1rem", marginTop: "1rem" }}
          >
            {olderPost ? (
              <Link href={`/blog/${olderPost.slug}`} className="post-nav-link">
                <span className="font-mono" style={{ color: colors.blue, fontSize: mono.md, letterSpacing: "0.1em" }}>
                  {t("prevPost")}
                </span>
                <span className="post-nav-title" style={{ fontSize: sans.base, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.3 }}>
                  {olderPost.title}
                </span>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}
            {newerPost && (
              <Link href={`/blog/${newerPost.slug}`} className="post-nav-link sm:items-end sm:text-right">
                <span className="font-mono" style={{ color: colors.blue, fontSize: mono.md, letterSpacing: "0.1em" }}>
                  {t("nextPost")}
                </span>
                <span className="post-nav-title" style={{ fontSize: sans.base, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.3 }}>
                  {newerPost.title}
                </span>
              </Link>
            )}
          </nav>
        )}

        <div style={{ marginTop: "3rem", paddingTop: "2rem", borderTop: `1px solid rgba(30,58,95,0.4)` }}>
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
