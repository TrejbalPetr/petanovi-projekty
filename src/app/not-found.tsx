import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { colors, mono } from "@/lib/typography";

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations("notFound");
  const item = { color: colors.textPrimary, fontSize: mono.base };
  const bullet = <span style={{ color: colors.yellow }} aria-hidden="true">• </span>;

  return (
    <div
      className="blueprint-grid"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        backgroundColor: colors.bg,
      }}
    >
      <div
        className="font-mono"
        style={{
          width: "100%",
          maxWidth: "620px",
          border: `2px dashed ${colors.yellow}`,
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "1rem",
            padding: "0.5rem 1rem",
            borderBottom: `1px dashed ${colors.yellow}`,
          }}
        >
          <span style={{ color: colors.yellow, fontSize: mono.base }}>[Peťanovi Projekty]</span>
          <span style={{ color: colors.yellow, fontSize: mono.base }}>{t("status")}</span>
        </div>

        {/* Body */}
        <div style={{ padding: "2rem" }}>
          <h1
            style={{
              color: colors.yellow,
              fontSize: "1.4rem",
              fontWeight: 700,
              letterSpacing: "0.05em",
              marginBottom: "2rem",
            }}
          >
            {t("title")}
          </h1>

          <p style={{ color: colors.yellow, fontSize: mono.base, marginBottom: "0.75rem" }}>
            {t("log")}
          </p>

          <ul
            style={{
              listStyle: "none",
              padding: "0 0 0 1rem",
              margin: "0 0 2rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.4rem",
            }}
          >
            <li style={item}>
              {bullet}
              {t("statusLabel")} <span style={{ color: "#ef4444" }}>{t("statusValue")}</span>
            </li>
            <li style={item}>
              {bullet}
              {t("codeLabel")} <span style={{ color: colors.orange }}>404_PAGE_NOT_FOUND</span>
            </li>
            <li style={item}>
              {bullet}
              {t("subject")}
            </li>
            <li style={item}>
              {bullet}
              {t("reason")}
            </li>
          </ul>

          <p style={{ color: colors.yellow, fontSize: mono.base, marginBottom: "0.75rem" }}>
            {t("fixTitle")}
          </p>

          <div
            style={{
              padding: "0 0 0 1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.6rem",
            }}
          >
            <p style={{ ...item, margin: 0 }}>{t("fix1")}</p>
            <p style={{ ...item, margin: 0 }}>{t("fix2")}</p>
          </div>
        </div>

        {/* Buttons */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            borderTop: `1px dashed ${colors.yellow}`,
          }}
        >
          <Link href={`/${locale}`} className="btn-primary" style={{ width: "100%", padding: "1.1rem", fontSize: mono.lg, letterSpacing: "0.1em" }}>
            {t("home")}
          </Link>
          <Link href={`/${locale}/game`} className="btn-secondary" style={{ width: "100%", padding: "1.1rem", fontSize: mono.lg, letterSpacing: "0.1em", borderLeft: "none", borderTop: "none", borderBottom: "none" }}>
            {t("game")}
          </Link>
        </div>
      </div>
    </div>
  );
}
