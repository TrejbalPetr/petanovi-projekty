import { getTranslations } from "next-intl/server";
import { getAllPosts } from "@/lib/posts";
import { colors, mono } from "@/lib/typography";
import ArticleFilter from "@/components/ArticleFilter";

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("blog");
  const posts = getAllPosts(locale);

  return (
    <div className="px-5 py-8 sm:px-8 sm:py-14">
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{ marginBottom: "4rem" }}>
          <div className="font-mono" style={{ color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.15em", marginBottom: "1rem", textTransform: "uppercase" }}>
            {t("sectionLabel")}
          </div>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", fontWeight: 700, color: colors.textPrimary, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
            {t("title")}
          </h1>
          <div style={{ borderTop: `1px solid ${colors.border}`, marginTop: "2rem" }} />
        </div>
        <ArticleFilter posts={posts} />
      </div>
    </div>
  );
}
