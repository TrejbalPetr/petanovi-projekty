import { Link } from "@/i18n/navigation";

// Vlajka Spojeného království (zjednodušený Union Jack), oříznutá do poměru 3:2
function FlagUK() {
  return (
    <svg viewBox="0 0 60 30" width="30" height="20" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <clipPath id="lang-flag-uk-t">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#lang-flag-uk-t)" stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

// Vlajka České republiky
function FlagCZ() {
  return (
    <svg viewBox="0 0 30 20" width="30" height="20" aria-hidden="true">
      <rect width="30" height="10" fill="#fff" />
      <rect y="10" width="30" height="10" fill="#D7141A" />
      <path d="M0,0 L15,10 L0,20 Z" fill="#11457E" />
    </svg>
  );
}

/** Odkaz na jazykovou verzi článku — karta nad Legendou */
export default function LanguageSwitch({
  slug,
  targetLocale,
  label,
}: {
  slug: string;
  targetLocale: "cs" | "en";
  label: string;
}) {
  return (
    <Link
      href={`/blog/${slug}`}
      locale={targetLocale}
      hrefLang={targetLocale}
      className="lang-switch font-mono"
    >
      <span className="lang-switch-flag">{targetLocale === "en" ? <FlagUK /> : <FlagCZ />}</span>
      <span className="lang-switch-text">
        <span className="lang-switch-meta">LANG // {targetLocale.toUpperCase()}</span>
        <span className="lang-switch-label">{label}</span>
      </span>
      <span className="lang-switch-arrow" aria-hidden="true">→</span>
    </Link>
  );
}
