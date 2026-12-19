import fs from "fs";
import path from "path";

// Nastavení webu upravované v Keystatic ("Nastavení webu" → content/settings/site.json)

export type SocialLink = { name: string; href: string; icon: string | null };

// Ikony, které jsou součástí webu — v Keystatic se vybírají ze seznamu
export const PRESET_ICONS: Record<string, string> = {
  instagram: "/icons/Instagram_logo_2022.svg",
  strava: "/icons/strava-svgrepo-com.svg",
  printables: "/icons/printables-logo.svg",
  makerworld: "/icons/maker-world-dark.svg",
};

// Záloha, kdyby soubor s nastavením chyběl nebo byl poškozený
const DEFAULT_SOCIALS: SocialLink[] = [
  { name: "Instagram", icon: PRESET_ICONS.instagram, href: "https://www.instagram.com/trejbal_petr/" },
  { name: "Strava", icon: PRESET_ICONS.strava, href: "https://www.strava.com/athletes/112294070" },
  { name: "Printables", icon: PRESET_ICONS.printables, href: "https://www.printables.com/@Trejby_81_191561" },
  { name: "Makerworld", icon: PRESET_ICONS.makerworld, href: "https://makerworld.com/cs/@trejby_81" },
];

export const DEFAULT_LOGO = "/icons/Petanovi-projekty-LOGO-Ikona-Handmade-Figma.svg";

/** Cesta k logu (v public/) — nahrané v Keystatic, nebo původní, když chybí. */
export function getLogoPath(): string {
  try {
    const file = path.join(process.cwd(), "content/settings/site.json");
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as { logo?: unknown };
    const logo = data.logo;
    if (
      typeof logo === "string" &&
      /^\/images\/logo\/[^?#]+\.(svg|png|webp|jpe?g)$/i.test(logo) &&
      !logo.includes("..") &&
      fs.existsSync(path.join(process.cwd(), "public", logo))
    ) {
      return logo;
    }
  } catch {
    /* použije se původní logo */
  }
  return DEFAULT_LOGO;
}

type RawSocial = { name?: unknown; url?: unknown; icon?: unknown; customIcon?: unknown };

export function getSocials(): SocialLink[] {
  try {
    const file = path.join(process.cwd(), "content/settings/site.json");
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as { socials?: RawSocial[] };
    if (!Array.isArray(data.socials)) return DEFAULT_SOCIALS;

    return data.socials
      .filter((s) => typeof s.name === "string" && s.name.trim() && typeof s.url === "string" && /^https?:\/\//.test(s.url))
      .map((s) => {
        const key = typeof s.icon === "string" ? s.icon : "none";
        const custom = typeof s.customIcon === "string" && s.customIcon ? s.customIcon : null;
        const icon = key === "custom" ? custom : PRESET_ICONS[key] ?? null;
        return { name: (s.name as string).trim(), href: s.url as string, icon };
      });
  } catch {
    return DEFAULT_SOCIALS;
  }
}
