import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { DownloadFile, Post } from "./types";

export type { Post };
export { formatDate } from "./utils";

const postsDirectory = path.join(process.cwd(), "content/posts");

// YAML načte neuvozené datum jako Date — sjednotíme na "YYYY-MM-DD"
function toIsoDate(value: unknown): string | undefined {
  if (value instanceof Date && !isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === "string" && value.trim()) return value.trim();
  return undefined;
}

// Čas čtení: ručně zadaná hodnota, jinak odhad z počtu slov (~200 slov/min).
// Prázdné pole v Keystatic se může uložit i jako NaN (".nan").
const WORDS_PER_MINUTE = 200;
function resolveReadingTime(value: unknown, content: string): number {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return Math.round(value);
  const text = content
    .replace(/<[^>]*>/g, " ") // MDX komponenty a HTML
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // obrázky
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // odkazy → jen text
    .replace(/[#>*_`~|-]/g, " ");
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

// Položky ke stažení: soubor, nebo odkaz (jen http/https). Prázdné vynecháme.
function normalizeDownloads(value: unknown): DownloadFile[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items = value
    .map((raw): DownloadFile | null => {
      if (!raw || typeof raw !== "object") return null;
      const item = raw as Record<string, unknown>;
      const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
      const url = str(item.url);
      const safeUrl = url && /^https?:\/\//i.test(url) ? url : undefined;
      const file = str(item.file);
      if (!safeUrl && !file) return null;
      return { label: str(item.label), filename: str(item.filename), file, url: safeUrl };
    })
    .filter((d): d is DownloadFile => d !== null);
  return items.length ? items : undefined;
}

export function getAllPosts(locale?: string): Post[] {
  if (!fs.existsSync(postsDirectory)) return [];

  const fileNames = fs.readdirSync(postsDirectory);
  const allPosts = fileNames
    .filter((name) => name.endsWith(".md") || name.endsWith(".mdx"))
    .map((fileName) => {
      const slug = fileName.replace(/\.(md|mdx)$/, "");
      return getPostBySlug(slug);
    })
    .filter((post): post is Post => post !== null);

  const sorted = allPosts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (!locale) return sorted;
  // Posts without lang field are considered Czech (default)
  return sorted.filter((p) => (p.lang ?? "cs") === locale);
}

export function getPostBySlug(
  slug: string,
  { includeDrafts = false }: { includeDrafts?: boolean } = {}
): Post | null {
  try {
    const extensions = [".md", ".mdx"];
    let fileContents: string | null = null;

    for (const ext of extensions) {
      const fullPath = path.join(postsDirectory, `${slug}${ext}`);
      if (fs.existsSync(fullPath)) {
        fileContents = fs.readFileSync(fullPath, "utf8");
        break;
      }
    }

    if (!fileContents) return null;

    const { data, content } = matter(fileContents);

    // Koncepty jsou vidět jen při lokálním vývoji, nebo když o ně explicitně
    // požádáme (náhled pro přihlášeného admina)
    // `draft: true` je starší formát (zaškrtávátko), nové články mají `status`
    const draft = data.status === "Koncept" || data.draft === true;
    if (draft && !includeDrafts && process.env.NODE_ENV === "production") return null;

    return {
      draft,
      slug,
      title: data.title || "",
      date: toIsoDate(data.date) ?? "",
      updated: toIsoDate(data.updated),
      category: data.category === "Documents" ? "DIY" : data.category || "DIY",
      excerpt: data.excerpt || "",
      readingTime: resolveReadingTime(data.readingTime, content),
      coverImage: data.coverImage,
      coordinates: data.coordinates,
      content,
      downloads: normalizeDownloads(data.downloads),
      metaDescription: data.metaDescription || undefined,
      ogImage: data.ogImage || undefined,
      lang: (data.lang as "cs" | "en") || "cs",
      translationSlug: data.translationSlug || undefined,
    };
  } catch {
    return null;
  }
}

// ── Homepage settings ──────────────────────────────────────────────────────────

export type SpecRow = { param: string; value: string; note: string };

export interface HomepageSettings {
  tagline: string;
  aboutHeading: string;
  aboutText: string;
  aboutPhoto: string;
  aboutPhotoCaption: string;
  authorShortBio: string;
  footerDescription: string;
  specRows: SpecRow[];
  contactHeading: string;
  contactDescription: string;
  contactNameLabel: string;
  contactEmailLabel: string;
  contactMessageLabel: string;
  contactConsentLabel: string;
  contactBtnSubmit: string;
  contactSuccessMessage: string;
}

// Keystatic ukládá fotku jako public/images/about/aboutPhoto.<přípona>
const DEFAULT_PHOTO = "/images/about/aboutPhoto.webp";

const DEFAULTS_CS: HomepageSettings = {
  tagline: "DIY · Expedice · Recenze — deník Peťana",
  aboutHeading: "Jsem Petr Trejbal, ale všichni mi říkají Peťan.",
  aboutText:
    "Elektrotechnik, bývalý hokejista a člověk, který neumí sedět v klidu. Když zrovna nejsem na stěně nebo na kole, vyrábím věci, které se mi nechce draze kupovat — nebo které v obchodě prostě nejsou dost dobré.\nSdílím tu konkrétní postupy, které mi chyběly. Všechno jsem vyzkoušel vlastníma rukama v dílně a nohama v terénu, včetně toho, co jsem cestou podělal.",
  aboutPhoto: DEFAULT_PHOTO,
  aboutPhotoCaption: "FIG. 01 — AUTOR // DOLOMITY, CRISTALLO",
  authorShortBio: "DIY, lezení, kolo a věci, které se nechce kupovat. Všechno vyzkoušené v dílně a v terénu.",
  footerDescription: "Projekty zdokumentované, otestované a připravené k replikaci. DIY, 3D tisk a outdoorové výpravy.",
  specRows: [
    { param: "Vzdělání", value: "Elektrotechnik", note: "Vystudováno a otestováno" },
    { param: "Předchozí build", value: "Hokejista", note: "Dvojnásobný vítěz krajské ligy (v nohách to pořád je)" },
    { param: "Palivo", value: "Espresso", note: "Spotřeba PÚ složitosti projektu" },
    { param: "Velikost bot", value: "44⅓ EU", note: "V lezečkách o -3 → řízená bolest" },
    { param: "Altitude židle", value: "218 m n.m.", note: "Dle nastavení pístu u židle" },
  ],
  contactHeading: "Chceš se o něco podělit?",
  contactDescription: "Máš dotaz, nápad, návrh nebo se chceš pochlubit?\nNašel si chybu na webu nebo v mých projektech?\nAni kritika není nežádoucí.\nNapiš a nějak to vyřešíme 😊",
  contactNameLabel: "Jméno / přezdívka",
  contactEmailLabel: "Email (pokud chceš kontaktovat zpět ;)",
  contactMessageLabel: "Zpráva",
  contactConsentLabel: "Tímto souhlasím se zpracováním poskytnutých údajů",
  contactBtnSubmit: "Odeslat →",
  contactSuccessMessage: "Zpráva dorazila — díky! Ozvu se, jakmile to půjde.",
};

const DEFAULTS_EN: HomepageSettings = {
  tagline: "DIY · Expeditions · Reviews — Peťan's logbook",
  aboutHeading: "I'm Petr Trejbal, but everyone calls me Peťan.",
  aboutText:
    "Electrical engineer, former ice hockey player and someone who can't sit still. When I'm not on a climbing wall or a bike, I build things I don't want to pay too much for — or that simply aren't good enough in the shops.\nI share the specific how-tos I was missing myself. Everything here was tested with my own hands in the workshop and my own feet in the field, including the parts I messed up along the way.",
  aboutPhoto: DEFAULT_PHOTO,
  aboutPhotoCaption: "FIG. 01 — AUTHOR // DOLOMITES, CRISTALLO",
  authorShortBio: "DIY, climbing, cycling and things not worth buying. Everything tested in the workshop and in the field.",
  footerDescription: "Projects documented, tested and ready to replicate. DIY, 3D printing and outdoor adventures.",
  specRows: [
    { param: "Education", value: "Electrical Engineer", note: "Studied and tested" },
    { param: "Previous build", value: "Ice hockey player", note: "Two-time regional champion (legs still remember)" },
    { param: "Fuel", value: "Espresso", note: "Consumption ∝ project complexity" },
    { param: "Shoe size", value: "44⅓ EU", note: "Climbing shoes -3 → managed pain" },
    { param: "Chair altitude", value: "218 m a.s.l.", note: "Per chair piston setting" },
  ],
  contactHeading: "Want to share something?",
  contactDescription: "Have a question, idea or suggestion?\nFound a bug on the site or in my projects?\nEven criticism is welcome.\nWrite and we'll figure it out 😊",
  contactNameLabel: "Name / nickname",
  contactEmailLabel: "Email (if you want a reply ;)",
  contactMessageLabel: "Message",
  contactConsentLabel: "I consent to the processing of my personal data",
  contactBtnSubmit: "Send →",
  contactSuccessMessage: "Message received — thanks! I'll get back to you as soon as I can.",
};

export function getHomepageSettings(locale = "cs"): HomepageSettings {
  const defaults = locale === "en" ? DEFAULTS_EN : DEFAULTS_CS;

  const pageKey = locale === "en" ? "homepage-en" : "homepage";
  const page = getPageContent(pageKey) ?? getPageContent("homepage");
  if (!page) return defaults;
  const d = page.data;
  const str = (key: keyof HomepageSettings) => (typeof d[key] === "string" && d[key] ? (d[key] as string) : (defaults[key] as string));

  // Fotka je jen v české verzi — angličtina ji přebírá (sdílený soubor by si jinak přepisovaly)
  const csPhoto = locale === "en" ? getPageContent("homepage")?.data.aboutPhoto : d.aboutPhoto;

  return {
    tagline: str("tagline"),
    aboutHeading: str("aboutHeading"),
    aboutText: str("aboutText"),
    aboutPhoto: typeof csPhoto === "string" && csPhoto ? csPhoto : DEFAULT_PHOTO,
    aboutPhotoCaption: str("aboutPhotoCaption"),
    authorShortBio: str("authorShortBio"),
    footerDescription: str("footerDescription"),
    specRows:
      Array.isArray(d.specRows) && (d.specRows as SpecRow[]).length > 0
        ? (d.specRows as SpecRow[])
        : defaults.specRows,
    contactHeading: str("contactHeading"),
    contactDescription: str("contactDescription"),
    contactNameLabel: str("contactNameLabel"),
    contactEmailLabel: str("contactEmailLabel"),
    contactMessageLabel: str("contactMessageLabel"),
    contactConsentLabel: str("contactConsentLabel"),
    contactBtnSubmit: str("contactBtnSubmit"),
    contactSuccessMessage: str("contactSuccessMessage"),
  };
}

// ── Generic page content ──────────────────────────────────────────────────────

export function getPageContent(pageName: string): { data: Record<string, unknown>; content: string } | null {
  try {
    const fullPath = path.join(process.cwd(), `content/pages/${pageName}.mdx`);
    if (!fs.existsSync(fullPath)) return null;
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);
    return { data: data as Record<string, unknown>, content };
  } catch {
    return null;
  }
}
