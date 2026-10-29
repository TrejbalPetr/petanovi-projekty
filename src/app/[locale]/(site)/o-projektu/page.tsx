import { getTranslations } from "next-intl/server";
import { getPageContent, getAboutSettings } from "@/lib/posts";
import { colors, mono, sans } from "@/lib/typography";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import SkillMatrix from "@/components/SkillMatrix";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const pageKey = locale === "en" ? "o-projektu-en" : "o-projektu";
  const page = getPageContent(pageKey) ?? getPageContent("o-projektu");
  const title = (page?.data.metaTitle as string) ?? (locale === "en" ? "About — Peťanovi Projekty" : "O projektu — Peťanovi Projekty");
  const description = (page?.data.metaDescription as string) ?? "Peťanovi Projekty je technický blog o DIY projektech, expedičních zápiscích a vychytávkách.";
  const ogImage = page?.data.ogImage as string | undefined;
  return {
    title,
    description,
    openGraph: { title, description, ...(ogImage ? { images: [{ url: ogImage }] } : {}) },
  };
}

export default async function OProjektuPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("about");
  const about = getAboutSettings(locale);

  const pageKey = locale === "en" ? "o-projektu-en" : "o-projektu";
  const page = getPageContent(pageKey) ?? getPageContent("o-projektu");

  return (
    <div className="px-4 sm:px-8" style={{ paddingTop: "5rem", paddingBottom: "8rem" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>

        <span className="font-mono" style={{ color: colors.blue, fontSize: mono.base, letterSpacing: "0.1em", display: "block", marginBottom: "1rem" }}>
          {t("tag")}
        </span>

        <h1 style={{ fontSize: sans.h1, fontWeight: 700, color: colors.textPrimary, letterSpacing: "-0.03em", lineHeight: 1.15, marginBottom: "0.75rem" }}>
          {about.pageTitle}
        </h1>
        <p style={{ color: colors.textSecondary, fontSize: sans.lg, lineHeight: 1.6, marginBottom: "3.5rem" }}>
          {about.pageSubtitle}
        </p>

        <section style={{ marginBottom: "3.5rem" }}>
          <h2 className="font-mono" style={{ color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "1.25rem" }}>
            {t("specTitle")}
          </h2>
          <div style={{ border: `1px solid ${colors.border}`, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: sans.sm }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${colors.yellow}`, backgroundColor: "rgba(251,191,36,0.07)" }}>
                  <th className="font-mono" style={{ padding: "0.75rem 1rem", textAlign: "left", color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.08em", textTransform: "uppercase", border: `1px solid ${colors.border}` }}>{t("colParam")}</th>
                  <th className="font-mono" style={{ padding: "0.75rem 1rem", textAlign: "left", color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.08em", textTransform: "uppercase", border: `1px solid ${colors.border}` }}>{t("colValue")}</th>
                  <th className="font-mono" style={{ padding: "0.75rem 1rem", textAlign: "left", color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.08em", textTransform: "uppercase", border: `1px solid ${colors.border}` }}>{t("colNote")}</th>
                </tr>
              </thead>
              <tbody>
                {about.specRows.map((row, i) => (
                  <tr key={i} style={{ backgroundColor: i % 2 === 0 ? "transparent" : "rgba(17,45,74,0.4)", transition: "background-color 0.15s ease" }} className="spec-row">
                    <td className="font-mono" style={{ padding: "0.65rem 1rem", color: colors.blue, fontSize: mono.base, border: `1px solid ${colors.border}`, whiteSpace: "nowrap" }}>{row.param}</td>
                    <td style={{ padding: "0.65rem 1rem", color: colors.textPrimary, fontWeight: 600, border: `1px solid ${colors.border}` }}>{row.value}</td>
                    <td style={{ padding: "0.65rem 1rem", color: colors.textSecondary, border: `1px solid ${colors.border}` }}>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <SkillMatrix skills={about.skills} />

        {page && page.content.trim() && (
          <div style={{ marginTop: "3.5rem" }}>
            <MarkdownRenderer content={page.content} />
          </div>
        )}

      </div>
    </div>
  );
}
