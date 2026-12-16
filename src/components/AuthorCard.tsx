import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { colors, mono, sans } from "@/lib/typography";
import { AUTHOR_NAME } from "@/lib/site";

// Vizitka autora pod článkem — většina čtenářů přijde z vyhledávače rovnou
// na článek a homepage se sekcí "O mně" nikdy neuvidí.
export default async function AuthorCard({ photo, bio }: { photo: string; bio: string }) {
  const t = await getTranslations("about");

  return (
    <aside
      className="flex items-start gap-4 sm:gap-5"
      style={{ marginTop: "4rem", padding: "1.25rem", border: `1px solid ${colors.border}`, backgroundColor: colors.surfaceCard }}
    >
      <div style={{ position: "relative", width: "72px", height: "72px", flexShrink: 0, overflow: "hidden", border: `1px solid ${colors.border}` }}>
        <Image src={photo} alt={AUTHOR_NAME} fill style={{ objectFit: "cover", objectPosition: "45% 25%" }} sizes="72px" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", minWidth: 0 }}>
        <span className="font-mono" style={{ color: colors.blue, fontSize: mono.xs, letterSpacing: "0.12em", textTransform: "uppercase" }}>
          {t("authorLabel")}
        </span>
        <span style={{ color: colors.textPrimary, fontSize: sans.base, fontWeight: 700, letterSpacing: "-0.01em" }}>
          {AUTHOR_NAME}
        </span>
        <p style={{ color: colors.textSecondary, fontSize: sans.sm, lineHeight: 1.6, margin: 0 }}>
          {bio}
        </p>
        <Link href="/#o-mne" className="font-mono author-link" style={{ fontSize: mono.lg, letterSpacing: "0.08em", textDecoration: "none", marginTop: "0.25rem", alignSelf: "flex-start" }}>
          {t("moreAbout")}
        </Link>
      </div>
    </aside>
  );
}
