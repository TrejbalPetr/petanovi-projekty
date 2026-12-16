"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { colors, mono, sans } from "@/lib/typography";
import SearchBox from "@/components/SearchBox";

export default function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Úvod je pod logem — menu drží jen to podstatné
  const NAV_LINKS: { href: string; label: string; home?: boolean }[] = [
    { href: "/blog", label: t("blog") },
    { href: "/#o-mne", label: t("about") },
    { href: "/#kontakt", label: t("contact") },
  ];

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  function scrollToTopIfHome(e: React.MouseEvent) {
    if (pathname === "/") {
      e.preventDefault();
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
      requestAnimationFrame(() => { document.documentElement.style.scrollBehavior = ""; });
    }
  }

  function switchLocale() {
    const next = locale === "cs" ? "en" : "cs";
    router.replace(pathname, { locale: next });
  }

  return (
    <>
      <header
        className="sticky top-0"
        style={{
          zIndex: 50,
          borderBottom: `1px solid rgba(255,255,255,0.06)`,
          backgroundColor: "rgba(12, 28, 52, 0.95)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      >
        <div style={{ padding: "0 2rem" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
          <div className="flex items-center justify-between" style={{ padding: "1rem 0" }}>

            {/* Logo */}
            <Link href="/" onClick={scrollToTopIfHome} className="flex items-center gap-3" style={{ textDecoration: "none" }}>
              <Image src="/icons/Petanovi-projekty-LOGO-Ikona-Handmade-Figma.svg" alt="Logo" width={36} height={36} />
              <div className="flex flex-col gap-0.5">
                <span className="font-bold" style={{ color: colors.textPrimary, fontSize: sans.lg, letterSpacing: "-0.02em", lineHeight: 1 }}>
                  Peťanovi Projekty
                </span>
                <span className="font-mono" style={{ color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.05em" }}>
                  Sheet 1 of 1 / REV A.01
                </span>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map(({ href, label, home }) =>
                home ? (
                  <Link key={href} href={href} onClick={scrollToTopIfHome} className="nav-link">{label}</Link>
                ) : (
                  <Link key={href} href={href} className="nav-link">{label}</Link>
                )
              )}
              <button className="icon-btn" aria-label={t("search")} onClick={() => setSearchOpen(true)}>
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
              {/* Language switcher */}
              <button
                onClick={switchLocale}
                className="font-mono"
                style={{
                  color: colors.textSecondary,
                  background: "none",
                  border: `1px solid ${colors.border}`,
                  fontSize: mono.xs,
                  letterSpacing: "0.1em",
                  padding: "3px 8px",
                  cursor: "pointer",
                  transition: "color 0.15s ease, border-color 0.15s ease",
                }}
                aria-label="Switch language"
              >
                {locale === "cs" ? "EN" : "CS"}
              </button>
            </nav>

            {/* Mobile hamburger */}
            <button
              className="flex md:hidden icon-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
              style={{ padding: "6px", color: colors.textPrimary }}
            >
              {menuOpen ? (
                <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>

          </div>
        </div>
        </div>
      </header>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          className="flex md:hidden flex-col"
          style={{
            position: "fixed",
            top: 0, left: 0, right: 0, bottom: 0,
            zIndex: 60,
            backgroundColor: "rgba(12, 28, 52, 0.98)",
            backdropFilter: "blur(12px)",
            overflowY: "auto",
          }}
        >
          {/* Hlavička overlaye */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 2rem", borderBottom: `1px solid ${colors.borderStrong}`, flexShrink: 0 }}>
            <Link href="/" onClick={(e) => { setMenuOpen(false); scrollToTopIfHome(e); }} className="flex items-center gap-3" style={{ textDecoration: "none" }}>
              <Image src="/icons/Petanovi-projekty-LOGO-Ikona-Handmade-Figma.svg" alt="Logo" width={36} height={36} />
              <div className="flex flex-col gap-0.5">
                <span className="font-bold" style={{ color: colors.textPrimary, fontSize: sans.lg, letterSpacing: "-0.02em", lineHeight: 1 }}>
                  Peťanovi Projekty
                </span>
                <span className="font-mono" style={{ color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.05em" }}>
                  Sheet 1 of 1 / REV A.01
                </span>
              </div>
            </Link>
            <button onClick={() => setMenuOpen(false)} aria-label={t("closeMenu")} style={{ padding: "6px", color: colors.textPrimary, background: "none", border: "none", cursor: "pointer" }}>
              <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Obsah menu */}
          <div style={{ padding: "2rem 1.5rem", display: "flex", flexDirection: "column", flex: 1 }}>
            <nav style={{ display: "flex", flexDirection: "column", gap: "0" }}>
              {NAV_LINKS.map(({ href, label, home }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={(e) => { setMenuOpen(false); if (home) scrollToTopIfHome(e); }}
                  style={{ color: colors.textPrimary, textDecoration: "none", fontSize: sans.xl, fontWeight: 600, padding: "1rem 0", borderBottom: `1px solid ${colors.borderSubtle}`, letterSpacing: "-0.01em", transition: "color 0.15s ease" }}
                >
                  {label}
                </Link>
              ))}
              <button
                onClick={() => { setMenuOpen(false); setSearchOpen(true); }}
                style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: colors.textPrimary, background: "none", border: "none", borderBottom: `1px solid ${colors.borderSubtle}`, fontSize: sans.xl, fontWeight: 600, padding: "1rem 0", cursor: "pointer", letterSpacing: "-0.01em", width: "100%", textAlign: "left", transition: "color 0.15s ease" }}
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {t("search")}
              </button>
              {/* Language switcher in mobile menu */}
              <button
                onClick={() => { setMenuOpen(false); switchLocale(); }}
                style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: colors.yellow, background: "none", border: "none", borderBottom: `1px solid ${colors.borderSubtle}`, fontSize: sans.xl, fontWeight: 600, padding: "1rem 0", cursor: "pointer", letterSpacing: "-0.01em", width: "100%", textAlign: "left", transition: "color 0.15s ease" }}
              >
                {locale === "cs" ? "🇬🇧 English" : "🇨🇿 Čeština"}
              </button>
            </nav>

            {/* Sociální sítě v menu */}
            <div style={{ marginTop: "2.5rem" }}>
              <span className="font-mono" style={{ color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.12em", display: "block", marginBottom: "1rem" }}>
                CONNECT
              </span>
              <div style={{ display: "flex", gap: "1.5rem" }}>
                {[
                  { href: "https://www.instagram.com/trejbal_petr/", icon: "/icons/Instagram_logo_2022.svg", label: "Instagram" },
                  { href: "https://www.strava.com/athletes/112294070", icon: "/icons/strava-svgrepo-com.svg", label: "Strava" },
                  { href: "https://www.printables.com/@Trejby_81_191561", icon: "/icons/printables-logo.svg", label: "Printables" },
                  { href: "https://makerworld.com/cs/@trejby_81", icon: "/icons/maker-world-dark.svg", label: "Makerworld" },
                ].map(({ href, icon, label }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    <Image src={icon} alt={label} width={28} height={28} style={{ objectFit: "contain" }} />
                  </a>
                ))}
              </div>
            </div>

            <div style={{ marginTop: "auto", paddingTop: "2rem" }}>
              <span className="font-mono" style={{ color: colors.textMuted, fontSize: mono.xs, letterSpacing: "0.08em" }}>
                Sheet 1 of 1 / REV A.01
              </span>
            </div>
          </div>
        </div>
      )}

      <SearchBox open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
