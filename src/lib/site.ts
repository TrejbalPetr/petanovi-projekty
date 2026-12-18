export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://petanovi-projekty.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "Peťanovi Projekty";
export const AUTHOR_NAME = "Petr Trejbal";

// Kanonická adresa + odkazy na jazykové verze stránky (hreflang) pro Google.
// `path` je cesta bez jazyka, např. "" nebo "/blog".
export function localeAlternates(locale: string, path = "") {
  return {
    canonical: `/${locale}${path}`,
    languages: { cs: `/cs${path}`, en: `/en${path}`, "x-default": `/cs${path}` },
  };
}
// Sociální sítě se upravují v Keystatic → "Nastavení webu" (viz lib/siteSettings.ts)
