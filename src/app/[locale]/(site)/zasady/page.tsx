import { getTranslations } from "next-intl/server";
import { getPageContent } from "@/lib/posts";
import { colors, mono, sans } from "@/lib/typography";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import type { Metadata } from "next";
import { localeAlternates } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const pageKey = locale === "en" ? "zasady-en" : "zasady";
  const page = getPageContent(pageKey) ?? getPageContent("zasady");
  const title = (page?.data.metaTitle as string) ?? (locale === "en" ? "Privacy Policy — Peťanovi Projekty" : "Zásady ochrany osobních údajů — Peťanovi Projekty");
  const description = (page?.data.metaDescription as string) ?? "Informace o zpracování osobních údajů na blogu Peťanovi Projekty.";
  const ogImage = page?.data.ogImage as string | undefined;
  return {
    title,
    description,
    alternates: localeAlternates(locale, "/zasady"),
    openGraph: { title, description, ...(ogImage ? { images: [{ url: ogImage }] } : {}) },
  };
}

export default async function ZasadyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("privacy");

  const pageKey = locale === "en" ? "zasady-en" : "zasady";
  const page = getPageContent(pageKey) ?? getPageContent("zasady");

  return (
    <div className="px-4 sm:px-8" style={{ paddingTop: "5rem", paddingBottom: "8rem" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>

        <span className="font-mono" style={{ color: colors.blue, fontSize: mono.base, letterSpacing: "0.1em", display: "block", marginBottom: "1rem" }}>
          {t("tag")}
        </span>

        <h1 style={{ fontSize: sans.h1, fontWeight: 700, color: colors.textPrimary, letterSpacing: "-0.03em", lineHeight: 1.15, marginBottom: "3rem" }}>
          {t("title")}
        </h1>

        {page ? (
          <MarkdownRenderer content={page.content} />
        ) : (
          <p style={{ color: colors.textSecondary }}>{t("noContent")}</p>
        )}

      </div>
    </div>
  );
}
