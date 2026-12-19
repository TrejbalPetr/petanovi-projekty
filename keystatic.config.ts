import React from "react";
import { config, collection, singleton, fields } from "@keystatic/core";
import { block, repeating } from "@keystatic/core/content-components";
import textsJson from "./content/settings/texts.json";

const baseName = (path: string) => path.split("/").pop() ?? path;

// Název souboru bezpečný pro URL: bez diakritiky, mezer a zvláštních znaků
function safeFileName(name: string): string {
  const base = baseName(name);
  const dot = base.lastIndexOf(".");
  const stem = dot > 0 ? base.slice(0, dot) : base;
  const ext = dot > 0 ? base.slice(dot).toLowerCase() : "";
  const cleanStem = stem
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return (cleanStem || "soubor") + ext.replace(/[^a-z0-9.]/g, "");
}

// fields.file, který ukáže název nahraného souboru a uloží ho pod jeho
// skutečným jménem (Keystatic by ho jinak přejmenoval na "file.pdf")
function namedFile(options: Parameters<typeof fields.file>[0]) {
  const base = fields.file(options);
  return {
    ...base,
    Input(props: Parameters<typeof base.Input>[0]) {
      return React.createElement(
        "div",
        null,
        React.createElement(base.Input, props),
        props.value &&
          React.createElement(
            "div",
            { style: { marginTop: "8px", fontFamily: "monospace", fontSize: "12px", color: "#FBBF24" } },
            `Nahráno: ${baseName(props.value.filename)}`
          )
      );
    },
    serialize(value: Parameters<typeof base.serialize>[0], args: Parameters<typeof base.serialize>[1]) {
      if (!value) return base.serialize(value, args);
      const prefix = args.suggestedFilenamePrefix;
      const dir = prefix ? prefix.split("/").slice(0, -1).join("/") : "";
      const name = safeFileName(value.filename);
      return base.serialize(
        { ...value, filename: dir ? `${dir}/${name}` : name },
        { ...args, suggestedFilenamePrefix: undefined }
      );
    },
  };
}

// ── Texty webu (CS / EN vedle sebe) ─────────────────────────────────────────
// Schéma se skládá z content/settings/texts.json — každý text má pole cs a en.
const TEXT_SECTIONS: Record<string, string> = {
  nav: "Navigace (menu)",
  hero: "Hlavní stránka — nejnovější článek",
  blog: "Blog — výpis článků",
  categories: "Kategorie",
  article: "Článek",
  gpx: "GPX mapa",
  search: "Vyhledávání",
  about: "O mně",
  contact: "Kontaktní formulář",
  footer: "Patička",
  privacy: "Zásady ochrany údajů",
  notFound: "Stránka 404",
  game: "Minihra",
  meta: "SEO — titulky a popisy stránek",
};

// Texty, které se primárně berou odjinud — tady jsou jen jako záloha
const TEXT_NOTES: Record<string, string> = {
  "contact.nameLabel": "Používá se text z Hlavní stránky → Kontakt. Tady je jen záloha.",
  "contact.emailLabel": "Používá se text z Hlavní stránky → Kontakt. Tady je jen záloha.",
  "contact.messageLabel": "Používá se text z Hlavní stránky → Kontakt. Tady je jen záloha.",
  "contact.consentLabel": "Používá se text z Hlavní stránky → Kontakt. Tady je jen záloha.",
  "contact.successMessage": "Používá se text z Hlavní stránky → Kontakt. Tady je jen záloha.",
  "contact.btnSubmit": "Používá se text z Hlavní stránky → Kontakt. Tady je jen záloha.",
  "meta.siteName": "Záloha, když na Hlavní stránce chybí SEO titulek.",
  "meta.siteDescription": "Záloha, když na Hlavní stránce chybí SEO popis.",
};

function textsSchema() {
  const data = textsJson as Record<string, Record<string, { cs: string; en: string }>>;
  const ordered = [
    ...Object.keys(TEXT_SECTIONS).filter((ns) => ns in data),
    ...Object.keys(data).filter((ns) => !(ns in TEXT_SECTIONS)),
  ];
  return Object.fromEntries(
    ordered.map((ns) => [
      ns,
      fields.object(
        Object.fromEntries(
          Object.entries(data[ns]).map(([key, value]) => {
            const hasPlaceholder = /[{}]/.test(value.cs + value.en);
            const notes = [
              TEXT_NOTES[`${ns}.${key}`],
              hasPlaceholder ? "Části ve složených závorkách { } nech beze změny — web do nich doplňuje čísla a jména." : undefined,
            ].filter(Boolean);
            return [
              key,
              fields.object(
                {
                  cs: fields.text({ label: "🇨🇿 Česky", validation: { isRequired: true } }),
                  en: fields.text({ label: "🇬🇧 English", validation: { isRequired: true } }),
                },
                { label: key, description: notes.join(" ") || undefined, layout: [6, 6] }
              ),
            ];
          })
        ),
        { label: TEXT_SECTIONS[ns] ?? ns }
      ),
    ])
  );
}

export default config({
  storage:
    process.env.NODE_ENV === "development"
      ? { kind: "local" }
      : { kind: "github", repo: "TrejbalPetr/petanovi-projekty" },
  collections: {
    posts: collection({
      label: "Články",
      slugField: "title",
      path: "content/posts/*",
      // Tlačítko "Preview" v editoru — koncept uvidí jen přihlášený admin
      previewUrl: "/cs/blog/{slug}",
      format: { contentField: "body" },
      // Sloupce v přehledu článků
      columns: ["status", "date", "category"],
      schema: {
        title: fields.slug({ name: { label: "Název" } }),
        status: fields.select({
          label: "Stav",
          description: "Koncept je na živém webu skrytý (admin ho vidí jako náhled).",
          options: [
            { label: "Online", value: "Online" },
            { label: "Koncept (skrytý)", value: "Koncept" },
          ],
          defaultValue: "Online",
        }),
        date: fields.date({ label: "Datum" }),
        updated: fields.date({
          label: "Aktualizováno (volitelné)",
          description: "Vyplň, když článek podstatně upravíš (nový postup, oprava chyby). Zobrazí se u data vydání.",
        }),
        category: fields.select({
          label: "Kategorie",
          options: [
            { label: "DIY", value: "DIY" },
            { label: "Expedice", value: "Expedice" },
            { label: "Recenze", value: "Recenze" },
          ],
          defaultValue: "DIY",
        }),
        excerpt: fields.text({
          label: "Perex",
          multiline: true,
        }),
        metaDescription: fields.text({
          label: "Meta description (SEO)",
          description: "Popis článku pro vyhledávače a sdílení (doporučeno 120–160 znaků). Pokud nevyplníš, použije se perex.",
          multiline: true,
        }),
        readingTime: fields.number({
          label: "Čas čtení (minuty, volitelné)",
          description: "Nech prázdné a spočítá se automaticky z délky textu.",
        }),
        coordinates: fields.text({
          label: "GPS Souřadnice",
          description: 'Např. "50°01\'N 14°26\'E"',
        }),
        coverImage: fields.image({
          label: "Náhledový obrázek",
          directory: "public/images/posts",
          publicPath: "/images/posts/",
        }),
        ogImage: fields.image({
          label: "OG Image (pro sdílení na sociálních sítích)",
          description: "Obrázek zobrazovaný při sdílení na Facebooku, Twitteru, LinkedIn apod. (doporučeno 1200×630 px). Pokud nevyplníš, použije se náhledový obrázek.",
          directory: "public/images/og",
          publicPath: "/images/og/",
        }),
        body: fields.mdx({
          label: "Obsah",
          options: {
            // Obrázky vložené do textu — po kliknutí se na webu zvětší
            image: {
              directory: "public/images/posts",
              publicPath: "/images/posts/",
              schema: {
                title: fields.text({
                  label: "Popisek (zobrazí se pod obrázkem)",
                  description: "Volitelné. Např. \"Detail svaru patky — MMA, elektroda 2,5 mm\".",
                }),
              },
            },
          },
          components: {
            Gallery: repeating({
              label: "Galerie fotek",
              description: "Pás fotek vedle sebe. Po kliknutí se fotka zvětší a dá se listovat.",
              children: ["GalleryImage"],
              validation: { children: { min: 1 } },
              schema: {
                title: fields.text({
                  label: "Název galerie (volitelné)",
                  description: 'Zobrazí se v popisku pod pásem, např. "FERRATY_2026".',
                }),
              },
            }),
            GalleryImage: block({
              label: "Fotka",
              forSpecificLocations: true,
              schema: {
                src: fields.image({
                  label: "Fotka",
                  directory: "public/images/gallery",
                  publicPath: "/images/gallery/",
                  validation: { isRequired: true },
                }),
                caption: fields.text({ label: "Popisek (volitelné)" }),
              },
              ContentView: ({ value }) =>
                React.createElement(
                  "span",
                  { style: { fontFamily: "monospace", fontSize: "11px", color: "#7A9BB5", letterSpacing: "0.04em" } },
                  value.caption || "(bez popisku)"
                ),
            }),
            GpxViewer: block({
              label: "GPX Mapa",
              description: "Vloží interaktivní mapu trasy s profilem převýšení z GPX souboru.",
              schema: {
                gpxFile: fields.file({
                  label: "GPX Soubor (.gpx)",
                  directory: "public/gpx",
                  publicPath: "/gpx/",
                  description: "Nahrajte GPX soubor trasy přímo sem.",
                }),
                title: fields.text({
                  label: "Název trasy (volitelné)",
                  description: "Zobrazí se v záhlaví mapy, např. 'Malá Fatra — přechod'",
                }),
              },
              ContentView: () =>
                React.createElement(
                  "div",
                  {
                    style: {
                      padding: "12px 16px",
                      background: "#0d2540",
                      border: "1px solid #1E3A5F",
                      borderLeft: "3px solid #FBBF24",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    },
                  },
                  React.createElement(
                    "span",
                    {
                      style: {
                        fontFamily: "monospace",
                        fontSize: "11px",
                        color: "#FBBF24",
                        letterSpacing: "0.1em",
                      },
                    },
                    "[ GPX MAPA ]"
                  ),
                  React.createElement(
                    "span",
                    {
                      style: {
                        fontFamily: "monospace",
                        fontSize: "10px",
                        color: "#7A9BB5",
                        letterSpacing: "0.06em",
                      },
                    },
                    "mapa + profil převýšení"
                  )
                ),
            }),
            HtmlBlock: block({
              label: "HTML kód",
              description: "Vlastní HTML — video z YouTube (iframe), složitější tabulka apod. Na webu se vykreslí tak, jak je napsané (skripty se nespouštějí).",
              schema: {
                code: fields.text({
                  label: "HTML kód",
                  multiline: true,
                  validation: { isRequired: true },
                }),
              },
              ContentView: ({ value }) =>
                React.createElement(
                  "div",
                  {
                    style: {
                      padding: "10px 14px",
                      background: "#0d2540",
                      border: "1px solid #1E3A5F",
                      borderLeft: "3px solid #0796B1",
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontFamily: "monospace", fontSize: "11px", color: "#0796B1", letterSpacing: "0.1em", marginBottom: "6px" } },
                    "[ HTML ]"
                  ),
                  React.createElement(
                    "pre",
                    {
                      style: {
                        margin: 0,
                        fontFamily: "monospace",
                        fontSize: "11px",
                        color: "#C2C2C2",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-all",
                        maxHeight: "120px",
                        overflow: "hidden",
                      },
                    },
                    value.code || "(prázdné)"
                  )
                ),
            }),
          },
        }),
        lang: fields.select({
          label: "Jazyk článku",
          description: "Jazyk, ve kterém je článek napsán.",
          options: [
            { label: "Čeština", value: "cs" },
            { label: "English", value: "en" },
          ],
          defaultValue: "cs",
        }),
        translationSlug: fields.text({
          label: "Slug překladu",
          description: "Slug článku v druhém jazyce (propojí jazykové verze). Např. pro český článek 'diy-rack' zadejte slug anglické verze 'diy-rack-en'.",
        }),
        downloads: fields.array(
          fields.object({
            label: fields.text({
              label: "Popisek",
              description: "Zobrazovaný název (např. 'Výkres rámu'). Nechte prázdné pro použití názvu souboru.",
            }),
            url: fields.text({
              label: "Odkaz místo souboru (volitelné)",
              description: "Např. https://makerworld.com/... nebo https://www.printables.com/... — když vyplníš, zobrazí se odkaz na tu stránku a soubor níž se nepoužije.",
            }),
            filename: fields.text({
              label: "Název souboru ke stažení (volitelné)",
              description: "Jen když chceš jiný název, než má nahraný soubor (např. ram-v2.stl).",
            }),
            file: namedFile({
              label: "Soubor",
              directory: "public/downloads",
              publicPath: "/downloads/",
              description: "PDF, PNG, SVG, STL, OBJ, ZIP...",
            }),
          }),
          {
            label: "Soubory ke stažení",
            itemLabel: (props) =>
              props.fields.label.value ||
              props.fields.url.value ||
              props.fields.filename.value ||
              (props.fields.file.value ? baseName(props.fields.file.value.filename) : "Soubor"),
          }
        ),
      },
    }),
  },
  singletons: {
    napoveda: singleton({
      label: "📖 Nápověda",
      path: "content/settings/napoveda",
      format: { contentField: "body" },
      schema: {
        body: fields.mdx({
          label: "Nápověda k blogu",
          description: "Návod, jak co na webu funguje. Klidně sem dopisuj vlastní poznámky a ulož.",
        }),
      },
    }),
    texts: singleton({
      label: "🌐 Texty webu",
      path: "content/settings/texts",
      format: { data: "json" },
      schema: textsSchema(),
    }),
    siteSettings: singleton({
      label: "⚙️ Nastavení webu",
      path: "content/settings/site",
      format: { data: "json" },
      schema: {
        logo: fields.image({
          label: "Logo webu",
          description:
            "Ideálně SVG, čtvercové. Zobrazí se v hlavičce, v mobilním menu, v patičce a na přihlášení do administrace. Když pole vyprázdníš, vrátí se původní logo.",
          directory: "public/images/logo",
          publicPath: "/images/logo/",
        }),
        socials: fields.array(
          fields.object({
            name: fields.text({ label: "Název", validation: { isRequired: true } }),
            url: fields.url({ label: "Odkaz", validation: { isRequired: true } }),
            icon: fields.select({
              label: "Ikona",
              options: [
                { label: "Instagram", value: "instagram" },
                { label: "Strava", value: "strava" },
                { label: "Printables", value: "printables" },
                { label: "Makerworld", value: "makerworld" },
                { label: "Vlastní (nahraj níže)", value: "custom" },
                { label: "Bez ikony", value: "none" },
              ],
              defaultValue: "custom",
            }),
            customIcon: fields.image({
              label: "Vlastní ikona",
              description: "Jen pokud je výše vybráno „Vlastní“. Ideálně čtvercové SVG nebo PNG.",
              directory: "public/images/social",
              publicPath: "/images/social/",
            }),
          }),
          {
            label: "Sociální sítě a odkazy",
            description: "Zobrazují se v patičce (CONNECT) a v mobilním menu. Pořadí změníš přetažením.",
            itemLabel: (props) => props.fields.name.value || "Odkaz",
          }
        ),
      },
    }),
    homepage: singleton({
      label: "Hlavní stránka",
      path: "content/pages/homepage",
      format: { contentField: "body" },
      schema: {
        metaTitle: fields.text({
          label: "Meta Title",
          description: "Titulek stránky pro vyhledávače (doporučeno do 60 znaků).",
        }),
        metaDescription: fields.text({
          label: "Meta Description (SEO)",
          description: "Popis stránky pro vyhledávače a sdílení (doporučeno 120–160 znaků).",
          multiline: true,
        }),
        ogImage: fields.image({
          label: "OG Image (pro sdílení na sociálních sítích)",
          description: "Obrázek zobrazovaný při sdílení na Facebooku, Twitteru, LinkedIn apod. (doporučeno 1200×630 px).",
          directory: "public/images/og",
          publicPath: "/images/og/",
        }),
        tagline: fields.text({
          label: "Podtitul webu (nad nejnovějším článkem)",
          description: 'Jeden krátký řádek, zobrazuje se velkými písmeny. Např. "DIY · Expedice · Recenze — deník Peťana".',
          defaultValue: "DIY · Expedice · Recenze — deník Peťana",
        }),
        aboutHeading: fields.text({
          label: "O mně — nadpis",
          defaultValue: "Jsem Petr Trejbal, ale všichni mi říkají Peťan.",
        }),
        aboutText: fields.text({
          label: "O mně — text",
          description: "Každý řádek se zobrazí jako samostatný odstavec. Drž to krátké (3–4 věty).",
          multiline: true,
        }),
        aboutPhoto: fields.image({
          label: "O mně — fotka",
          description: "Ideálně na výšku 4:5. Použije se i ve vizitce autora pod každým článkem.",
          directory: "public/images/about",
          publicPath: "/images/about/",
        }),
        aboutPhotoCaption: fields.text({
          label: "O mně — popisek fotky",
          defaultValue: "FIG. 01 — AUTOR // DOLOMITY, CRISTALLO",
        }),
        authorShortBio: fields.text({
          label: "Vizitka autora pod článkem — jedna věta",
          multiline: true,
        }),
        footerDescription: fields.text({
          label: "Patička — popis webu",
          description: "Krátký text vlevo v patičce pod logem.",
          multiline: true,
        }),
        specRows: fields.array(
          fields.object({
            param: fields.text({ label: "Parametr" }),
            value: fields.text({ label: "Hodnota" }),
            note: fields.text({ label: "Poznámka" }),
          }),
          {
            label: "O mně — tabulka specifikací",
            description: "Doporučeno 4–5 řádků.",
            itemLabel: (props) => props.fields.param.value || "Řádek",
          }
        ),
        contactHeading: fields.text({
          label: "Kontakt — nadpis",
          defaultValue: "Chceš se o něco podělit?",
        }),
        contactDescription: fields.text({
          label: "Kontakt — popis",
          description: "Každý řádek se zobrazí jako samostatný odstavec.",
          multiline: true,
          defaultValue: "Máš dotaz, nápad, návrh nebo se chceš pochlubit?\nNašel si chybu na webu nebo v mých projektech?\nAni kritika není nežádoucí.\nNapiš a nějak to vyřešíme 😊",
        }),
        contactNameLabel: fields.text({
          label: "Formulář — label pole Jméno",
          defaultValue: "Jméno / přezdívka",
        }),
        contactEmailLabel: fields.text({
          label: "Formulář — label pole Email",
          defaultValue: "Email (pokud chceš kontaktovat zpět ;)",
        }),
        contactMessageLabel: fields.text({
          label: "Formulář — label pole Zpráva",
          defaultValue: "Zpráva",
        }),
        contactConsentLabel: fields.text({
          label: "Formulář — text souhlasu se zpracováním údajů",
          defaultValue: "Tímto souhlasím se zpracováním poskytnutých údajů",
          multiline: true,
        }),
        contactBtnSubmit: fields.text({
          label: "Formulář — text tlačítka Odeslat",
          defaultValue: "Odeslat →",
        }),
        contactSuccessMessage: fields.text({
          label: "Formulář — zpráva po úspěšném odeslání",
          description: "Text zobrazený po úspěšném odeslání formuláře.",
          defaultValue: "Zpráva dorazila — díky! Ozvu se, jakmile to půjde.",
          multiline: true,
        }),
        body: fields.mdx({ label: "(Nepoužívá se — nech prázdné)", description: "Pole vyžaduje formát souboru, na webu se nezobrazuje." }),
      },
    }),
    zasady: singleton({
      label: "Stránka: Zásady ochrany osobních údajů",
      path: "content/pages/zasady",
      format: { contentField: "body" },
      schema: {
        metaTitle: fields.text({
          label: "Meta Title",
          description: "Titulek stránky pro vyhledávače (doporučeno do 60 znaků).",
        }),
        metaDescription: fields.text({
          label: "Meta Description (SEO)",
          description: "Popis stránky pro vyhledávače a sdílení (doporučeno 120–160 znaků).",
          multiline: true,
        }),
        ogImage: fields.image({
          label: "OG Image (pro sdílení na sociálních sítích)",
          description: "Obrázek zobrazovaný při sdílení na Facebooku, Twitteru, LinkedIn apod. (doporučeno 1200×630 px).",
          directory: "public/images/og",
          publicPath: "/images/og/",
        }),
        body: fields.mdx({ label: "Obsah stránky" }),
      },
    }),

    // ── English versions ──────────────────────────────────────────────────────

    homepageEn: singleton({
      label: "🇬🇧 Homepage (English)",
      path: "content/pages/homepage-en",
      format: { contentField: "body" },
      schema: {
        metaTitle: fields.text({ label: "Meta Title" }),
        metaDescription: fields.text({ label: "Meta Description (SEO)", multiline: true }),
        tagline: fields.text({ label: "Site tagline (above latest post)", defaultValue: "DIY · Expeditions · Reviews — Peťan's logbook" }),
        aboutHeading: fields.text({ label: "About — heading", defaultValue: "I'm Petr Trejbal, but everyone calls me Peťan." }),
        aboutText: fields.text({ label: "About — text", description: "Each line becomes a paragraph.", multiline: true }),
        aboutPhotoCaption: fields.text({ label: "About — photo caption", defaultValue: "FIG. 01 — AUTHOR // DOLOMITES, CRISTALLO" }),
        authorShortBio: fields.text({ label: "Author card under articles — one sentence", multiline: true }),
        footerDescription: fields.text({ label: "Footer — site description", multiline: true }),
        specRows: fields.array(
          fields.object({
            param: fields.text({ label: "Parameter" }),
            value: fields.text({ label: "Value" }),
            note: fields.text({ label: "Note" }),
          }),
          { label: "About — spec table", itemLabel: (props) => props.fields.param.value || "Row" }
        ),
        contactHeading: fields.text({ label: "Contact — heading", defaultValue: "Want to share something?" }),
        contactDescription: fields.text({ label: "Contact — description", multiline: true, defaultValue: "Have a question, idea or suggestion?\nFound a bug on the site or in my projects?\nEven criticism is welcome.\nWrite and we'll figure it out 😊" }),
        contactNameLabel: fields.text({
          label: "Form — Name field label",
          defaultValue: "Name / nickname",
        }),
        contactEmailLabel: fields.text({
          label: "Form — Email field label",
          defaultValue: "Email (if you want a reply ;)",
        }),
        contactMessageLabel: fields.text({
          label: "Form — Message field label",
          defaultValue: "Message",
        }),
        contactConsentLabel: fields.text({
          label: "Form — Consent checkbox text",
          defaultValue: "I consent to the processing of my personal data",
          multiline: true,
        }),
        contactBtnSubmit: fields.text({
          label: "Form — Submit button text",
          defaultValue: "Send →",
        }),
        contactSuccessMessage: fields.text({
          label: "Form — Success message after sending",
          description: "Text shown after the form is successfully submitted.",
          defaultValue: "Message received — thanks! I'll get back to you as soon as I can.",
          multiline: true,
        }),
        body: fields.mdx({ label: "(Not used — leave empty)", description: "Required by the file format, not shown on the site." }),
      },
    }),

    zasadyEn: singleton({
      label: "🇬🇧 Privacy Policy (English)",
      path: "content/pages/zasady-en",
      format: { contentField: "body" },
      schema: {
        metaTitle: fields.text({ label: "Meta Title" }),
        metaDescription: fields.text({ label: "Meta Description (SEO)", multiline: true }),
        ogImage: fields.image({ label: "OG Image", directory: "public/images/og", publicPath: "/images/og/" }),
        body: fields.mdx({ label: "Page content" }),
      },
    }),
  },
});
