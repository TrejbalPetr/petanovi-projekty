"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { colors, mono, sans } from "@/lib/typography";

const SOCIALS = [
  { name: "Instagram", icon: "/icons/Instagram_logo_2022.svg", href: "https://www.instagram.com/trejbal_petr/" },
  { name: "Strava", icon: "/icons/strava-svgrepo-com.svg", href: "https://www.strava.com/athletes/112294070" },
  { name: "Printables", icon: "/icons/printables-logo.svg", href: "https://www.printables.com/@Trejby_81_191561" },
  { name: "Makerworld", icon: "/icons/maker-world-dark.svg", href: "https://makerworld.com/cs/@trejby_81" },
];

export default function Footer() {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const pathname = usePathname();
  const rssHref = useLocale() === "en" ? "/rss-en.xml" : "/rss.xml";

  function scrollToTopIfHome(e: React.MouseEvent) {
    if (pathname === "/") {
      e.preventDefault();
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
      requestAnimationFrame(() => { document.documentElement.style.scrollBehavior = ""; });
    }
  }

  const linkStyle = { color: colors.textSecondary, fontSize: sans.sm, textDecoration: "none", transition: "color 0.15s ease" };

  return (
    <footer style={{ borderTop: `1px solid ${colors.borderStrong}`, backgroundColor: "rgba(6, 18, 32, 0.5)", marginTop: "6rem" }}>
      <div className="px-4 sm:px-8">
      <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "3rem 0" }}>
        <div className="grid md:grid-cols-[1.5fr_1fr_1fr]" style={{ gap: "2rem" }}>

          {/* Left */}
          <div>
            <Link href="/" onClick={scrollToTopIfHome} className="flex items-center gap-2" style={{ textDecoration: "none", marginBottom: "0.75rem", display: "inline-flex" }}>
              <Image src="/icons/Petanovi-projekty-LOGO-Ikona-Handmade-Figma.svg" alt="Logo" width={30} height={30} />
              <span className="font-bold" style={{ color: colors.textPrimary, fontSize: sans.base, letterSpacing: "-0.01em" }}>
                Peťanovi Projekty
              </span>
            </Link>
            <p style={{ color: colors.textSecondary, fontSize: sans.sm, lineHeight: 1.7, margin: 0 }}>
              {t("description")}
            </p>
          </div>

          {/* Middle — Links */}
          <div>
            <h3 className="font-mono" style={{ color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "1.25rem" }}>
              {t("links")}
            </h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <li><Link href="/" onClick={scrollToTopIfHome} className="nav-link" style={linkStyle}>{tNav("home")}</Link></li>
              <li><Link href="/blog" className="nav-link" style={linkStyle}>{tNav("blog")}</Link></li>
              <li><Link href="/o-projektu" className="nav-link" style={linkStyle}>{tNav("about")}</Link></li>
              <li><Link href="/#kontakt" className="nav-link" style={linkStyle}>{tNav("contact")}</Link></li>
              <li><Link href="/zasady" className="nav-link" style={linkStyle}>{t("privacy")}</Link></li>
            </ul>
          </div>

          {/* Right — Connect */}
          <div>
            <h3 className="font-mono" style={{ color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "1.25rem" }}>
              {t("connect")}
            </h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {SOCIALS.map(({ name, icon, href }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3" style={{ ...linkStyle, display: "flex" }}>
                    <span style={{ width: "28px", height: "28px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Image src={icon} alt={name} width={28} height={28} style={{ objectFit: "contain" }} />
                    </span>
                    {name}
                  </a>
                </li>
              ))}
              <li>
                <a href={rssHref} className="flex items-center gap-3" style={{ ...linkStyle, display: "flex" }}>
                  <span style={{ width: "28px", height: "28px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Image src="/icons/rss.svg" alt="RSS" width={24} height={24} />
                  </span>
                  RSS
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center font-mono" style={{ borderTop: `1px solid ${colors.borderSubtle}`, marginTop: "2.5rem", paddingTop: "1.5rem", gap: "0.5rem" }}>
          <span style={{ color: colors.textSecondary, fontSize: mono.base, letterSpacing: "0.05em" }}>
            {t("copyright")}
          </span>
          <span style={{ color: colors.textSecondary, fontSize: mono.xs, letterSpacing: "0.08em" }}>
            {t("systemStatus")}
          </span>
        </div>
      </div>
      </div>
    </footer>
  );
}
