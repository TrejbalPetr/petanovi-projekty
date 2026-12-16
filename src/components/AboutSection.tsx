import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { colors, mono, sans } from "@/lib/typography";
import { AUTHOR_NAME } from "@/lib/site";
import type { HomepageSettings } from "@/lib/posts";

export default async function AboutSection({ settings }: { settings: HomepageSettings }) {
  const t = await getTranslations("about");

  return (
    <section
      id="o-mne"
      className="px-4 sm:px-8"
      style={{ paddingTop: "4rem", paddingBottom: "4rem", borderTop: `1px solid ${colors.borderMedium}`, scrollMarginTop: "5rem" }}
    >
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <h2 className="font-mono" style={{ color: colors.textSecondary, fontSize: mono.xs, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "2rem" }}>
          {t("sectionHeader")}
        </h2>

        <div className="grid md:grid-cols-[minmax(0,300px)_1fr]" style={{ gap: "clamp(2rem, 5vw, 3.5rem)", alignItems: "start" }}>
          <figure className="about-figure" style={{ maxWidth: "340px", width: "100%" }}>
            <div style={{ position: "relative", aspectRatio: "4 / 5", overflow: "hidden" }}>
              <Image src={settings.aboutPhoto} alt={AUTHOR_NAME} fill style={{ objectFit: "cover" }} sizes="(max-width: 767px) 90vw, 300px" />
            </div>
            <figcaption className="font-mono" style={{ color: colors.textMuted, fontSize: mono.xs, letterSpacing: "0.08em", marginTop: "0.6rem", textTransform: "uppercase" }}>
              {settings.aboutPhotoCaption}
            </figcaption>
          </figure>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem", minWidth: 0 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h3 style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", fontWeight: 700, color: colors.textPrimary, letterSpacing: "-0.03em", lineHeight: 1.2, margin: 0 }}>
                {settings.aboutHeading}
              </h3>
              {settings.aboutText.split("\n").filter(Boolean).map((line, i) => (
                <p key={i} className="body-text" style={{ color: colors.textSecondary, fontSize: sans.base, margin: 0 }}>
                  {line}
                </p>
              ))}
            </div>

            <div>
              <div className="font-mono" style={{ color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                {t("specTitle")}
              </div>
              <div className="spec-list">
                {settings.specRows.map((row, i) => (
                  <div key={i} className="spec-list-row">
                    <span className="font-mono" style={{ color: colors.blue, fontSize: mono.base, letterSpacing: "0.04em" }}>{row.param}</span>
                    <span style={{ color: colors.textPrimary, fontSize: sans.sm, fontWeight: 600 }}>{row.value}</span>
                    <span style={{ color: colors.textSecondary, fontSize: sans.sm }}>{row.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
