import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Post } from "./types";

export type { Post };
export { formatDate } from "./utils";

const postsDirectory = path.join(process.cwd(), "content/posts");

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
    const draft = data.draft === true;
    if (draft && !includeDrafts && process.env.NODE_ENV === "production") return null;

    return {
      draft,
      slug,
      title: data.title || "",
      date: data.date || "",
      category: data.category || "Documents",
      excerpt: data.excerpt || "",
      readingTime: data.readingTime || 5,
      coverImage: data.coverImage,
      coordinates: data.coordinates,
      content,
      downloads: Array.isArray(data.downloads) ? data.downloads : undefined,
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

export interface HomepageSettings {
  heroLabel: string;
  heroHeadline: string;
  heroHeadlineAccent: string;
  heroBodyFocusWords: string[];
  heroDescription: string;
  gpsCoordinates: string;
  contactHeading: string;
  contactDescription: string;
  heroBtnLatest: string;
  heroBtnArchive: string;
  contactNameLabel: string;
  contactEmailLabel: string;
  contactMessageLabel: string;
  contactConsentLabel: string;
  contactBtnSubmit: string;
  contactSuccessMessage: string;
}

export function getHomepageSettings(locale = "cs"): HomepageSettings {
  const defaults: HomepageSettings =
    locale === "en"
      ? {
          heroLabel: "DIGITAL DIARY",
          heroHeadline: "A diary of attempts, failures and",
          heroHeadlineAccent: "adventures.",
          heroBodyFocusWords: ["TRAINING", "DIY", "CLIMBING", "3D PRINTING", "CYCLING", "ELECTRONICS", "VIA FERRATA", "MECHANICS", "SLACKLINING"],
          heroDescription: "DIY projects, 3D printing and outdoor adventures.\nDocumented, tested and ready to replicate.",
          gpsCoordinates: "N 50°05′ E 14°28′",
          contactHeading: "Want to share something?",
          contactDescription: "Have a question, idea or suggestion?\nFound a bug on the site or in my projects?\nEven criticism is welcome.\nWrite and we'll figure it out 😊",
          heroBtnLatest: "› LATEST LOG",
          heroBtnArchive: "ARCHIVE →",
          contactNameLabel: "Name / nickname",
          contactEmailLabel: "Email (if you want a reply ;)",
          contactMessageLabel: "Message",
          contactConsentLabel: "I consent to the processing of my personal data",
          contactBtnSubmit: "Send →",
          contactSuccessMessage: "Message received — thanks! I'll get back to you as soon as I can.",
        }
      : {
          heroLabel: "DIGITÁLNÍ DENÍK",
          heroHeadline: "Deník pokusů, omylů a",
          heroHeadlineAccent: "výprav.",
          heroBodyFocusWords: ["TRÉNINK", "DIY", "LEZENÍ", "3D TISK", "CYKLITIKA", "ELEKTRONIKA", "FERRATY", "MECHANIKA", "SLACKLINING"],
          heroDescription: "DIY projekty, 3D tisk a outdoorové výpravy.\nZdokumentované, otestované a připravené k replikaci.",
          gpsCoordinates: "N 50°05′ E 14°28′",
          contactHeading: "Chceš se o něco podělit?",
          contactDescription: "Máš dotaz, nápad, návrh nebo se chceš pochlubit?\nNašel si chybu na webu nebo v mých projektech?\nAni kritika není nežádoucí.\nNapiš a nějak to vyřešíme 😊",
          heroBtnLatest: "› NEJNOVĚJŠÍ LOG",
          heroBtnArchive: "ARCHIV →",
          contactNameLabel: "Jméno / přezdívka",
          contactEmailLabel: "Email (pokud chceš kontaktovat zpět ;)",
          contactMessageLabel: "Zpráva",
          contactConsentLabel: "Tímto souhlasím se zpracováním poskytnutých údajů",
          contactBtnSubmit: "Odeslat →",
          contactSuccessMessage: "Zpráva dorazila — díky! Ozvu se, jakmile to půjde.",
        };

  const pageKey = locale === "en" ? "homepage-en" : "homepage";
  const page = getPageContent(pageKey) ?? getPageContent("homepage");
  if (!page) return defaults;
  const d = page.data;

  return {
    heroLabel: (d.heroLabel as string) || defaults.heroLabel,
    heroHeadline: (d.heroHeadline as string) || defaults.heroHeadline,
    heroHeadlineAccent: (d.heroHeadlineAccent as string) || defaults.heroHeadlineAccent,
    heroBodyFocusWords:
      Array.isArray(d.heroBodyFocusWords) && d.heroBodyFocusWords.length > 0
        ? (d.heroBodyFocusWords as string[])
        : defaults.heroBodyFocusWords,
    heroDescription: (d.heroDescription as string) || defaults.heroDescription,
    gpsCoordinates: (d.gpsCoordinates as string) || defaults.gpsCoordinates,
    contactHeading: (d.contactHeading as string) || defaults.contactHeading,
    contactDescription: (d.contactDescription as string) || defaults.contactDescription,
    heroBtnLatest: (d.heroBtnLatest as string) || defaults.heroBtnLatest,
    heroBtnArchive: (d.heroBtnArchive as string) || defaults.heroBtnArchive,
    contactNameLabel: (d.contactNameLabel as string) || defaults.contactNameLabel,
    contactEmailLabel: (d.contactEmailLabel as string) || defaults.contactEmailLabel,
    contactMessageLabel: (d.contactMessageLabel as string) || defaults.contactMessageLabel,
    contactConsentLabel: (d.contactConsentLabel as string) || defaults.contactConsentLabel,
    contactBtnSubmit: (d.contactBtnSubmit as string) || defaults.contactBtnSubmit,
    contactSuccessMessage: (d.contactSuccessMessage as string) || defaults.contactSuccessMessage,
  };
}

// ── About page settings ───────────────────────────────────────────────────────

export type SpecRow = { param: string; value: string; note: string };
export type SkillEntry = { label: string; value: number; tag: string };

export interface AboutSettings {
  pageTitle: string;
  pageSubtitle: string;
  specRows: SpecRow[];
  skills: SkillEntry[];
}

const DEFAULT_SPEC_ROWS_CS: SpecRow[] = [
  { param: "Jméno", value: "Peťan", note: "České lidové označení pro Petra" },
  { param: "Vzdělání", value: "Elektrotechnik", note: "Vystudováno a otestováno" },
  { param: "Made in", value: "Czech Republic", note: "@1996" },
  { param: "Předchozí build", value: "Hokejista", note: "Dvojnásobný vítěz krajské ligy (v nohách to pořád je)" },
  { param: "Palivo", value: "Espresso", note: "Spotřeba PÚ složitosti projektu" },
  { param: "Velikost bot", value: "44⅓ EU", note: "V lezečkách o -3 → řízená bolest" },
  { param: "Altitude židle", value: "218 m n.m.", note: "Dle nastavení pístu u židle" },
];

const DEFAULT_SPEC_ROWS_EN: SpecRow[] = [
  { param: "Name", value: "Peťan", note: "Czech nickname for Petr" },
  { param: "Education", value: "Electrical Engineer", note: "Studied and tested" },
  { param: "Made in", value: "Czech Republic", note: "@1996" },
  { param: "Previous build", value: "Ice hockey player", note: "Two-time regional champion (legs still remember)" },
  { param: "Fuel", value: "Espresso", note: "Consumption ∝ project complexity" },
  { param: "Shoe size", value: "44⅓ EU", note: "Climbing shoes -3 → managed pain" },
  { param: "Chair altitude", value: "218 m a.s.l.", note: "Per chair piston setting" },
];

const DEFAULT_SKILLS: SkillEntry[] = [
  { label: "3D Tisk & Prototypování", value: 92, tag: "ADDITIVE_MFG" },
  { label: "DIY Engineering", value: 88, tag: "HANDS_ON" },
  { label: "Lezení", value: 80, tag: "VERTICAL_MOBILITY" },
  { label: "Cyklistika", value: 75, tag: "PEDAL_POWER" },
  { label: "Elektronika", value: 70, tag: "CIRCUIT_WORK" },
  { label: "Espresso Engineering", value: 99, tag: "MISSION_CRITICAL" },
];

export function getAboutSettings(locale = "cs"): AboutSettings {
  const defaultSpecRows = locale === "en" ? DEFAULT_SPEC_ROWS_EN : DEFAULT_SPEC_ROWS_CS;
  const defaults: AboutSettings = {
    pageTitle: locale === "en" ? "About" : "O projektu",
    pageSubtitle:
      locale === "en"
        ? "Who's behind it, what you'll find here, and why it all started."
        : "Kdo za tím stojí, co tu najdeš, a proč to celé vzniklo.",
    specRows: defaultSpecRows,
    skills: DEFAULT_SKILLS,
  };

  const pageKey = locale === "en" ? "o-projektu-en" : "o-projektu";
  const page = getPageContent(pageKey);
  if (!page) return defaults;
  const d = page.data;

  return {
    pageTitle: (d.pageTitle as string) || defaults.pageTitle,
    pageSubtitle: (d.pageSubtitle as string) || defaults.pageSubtitle,
    specRows:
      Array.isArray(d.specRows) && (d.specRows as SpecRow[]).length > 0
        ? (d.specRows as SpecRow[])
        : defaults.specRows,
    skills:
      Array.isArray(d.skills) && (d.skills as SkillEntry[]).length > 0
        ? (d.skills as SkillEntry[])
        : defaults.skills,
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
