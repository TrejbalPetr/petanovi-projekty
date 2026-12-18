export type DownloadFile = {
  label?: string;
  filename?: string;
  file?: string;
  /** Odkaz na externí stránku (Makerworld, Printables…) místo souboru */
  url?: string;
};

export type Post = {
  slug: string;
  title: string;
  date: string;
  /** Datum poslední podstatné úpravy (YYYY-MM-DD), pokud se liší od data vydání */
  updated?: string;
  category: "DIY" | "Expedice" | "Recenze";
  excerpt: string;
  readingTime: number;
  coverImage?: string;
  coordinates?: string;
  content: string;
  downloads?: DownloadFile[];
  metaDescription?: string;
  ogImage?: string;
  lang?: "cs" | "en";
  translationSlug?: string;
  draft?: boolean;
};
