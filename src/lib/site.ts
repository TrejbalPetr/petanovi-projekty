export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://petanovi-projekty.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "Peťanovi Projekty";
export const AUTHOR_NAME = "Petr Trejbal";

export const SOCIALS = [
  { name: "Instagram", icon: "/icons/Instagram_logo_2022.svg", href: "https://www.instagram.com/trejbal_petr/" },
  { name: "Strava", icon: "/icons/strava-svgrepo-com.svg", href: "https://www.strava.com/athletes/112294070" },
  { name: "Printables", icon: "/icons/printables-logo.svg", href: "https://www.printables.com/@Trejby_81_191561" },
  { name: "Makerworld", icon: "/icons/maker-world-dark.svg", href: "https://makerworld.com/cs/@trejby_81" },
];
