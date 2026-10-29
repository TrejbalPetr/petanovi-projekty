import React from "react";
import { config, collection, singleton, fields } from "@keystatic/core";
import { block } from "@keystatic/core/content-components";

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
      schema: {
        title: fields.slug({ name: { label: "Název" } }),
        draft: fields.checkbox({
          label: "Koncept (nepublikovat)",
          description: "Zaškrtnutý článek se na živém webu nezobrazí. Lokálně (npm run dev) je vidět jako náhled.",
          defaultValue: false,
        }),
        date: fields.date({ label: "Datum" }),
        category: fields.select({
          label: "Kategorie",
          options: [
            { label: "DIY", value: "DIY" },
            { label: "Expedice", value: "Expedice" },
            { label: "Documents", value: "Documents" },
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
          label: "Čas čtení (minuty)",
          defaultValue: 5,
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
          components: {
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
            filename: fields.text({
              label: "Název souboru ke stažení",
              description: "Přesný název včetně přípony (např. ram-v2.stl). Prohlížeč soubor stáhne pod tímto jménem.",
            }),
            file: fields.file({
              label: "Soubor",
              directory: "public/downloads",
              publicPath: "/downloads/",
              description: "PDF, PNG, SVG, STL, OBJ, ZIP...",
            }),
          }),
          {
            label: "Soubory ke stažení",
            itemLabel: (props) => props.fields.label.value || "Soubor",
          }
        ),
      },
    }),
  },
  singletons: {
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
        heroLabel: fields.text({
          label: "Popisek nad nadpisem",
          description: 'Zobrazuje se jako "// DIGITÁLNÍ DENÍK".',
          defaultValue: "DIGITÁLNÍ DENÍK",
        }),
        heroHeadline: fields.text({
          label: "Nadpis — první část",
          description: 'Text nadpisu před zvýrazněným slovem, např. "Deník pokusů, omylů a".',
          defaultValue: "Deník pokusů, omylů a",
        }),
        heroHeadlineAccent: fields.text({
          label: "Nadpis — zvýrazněné slovo (žlutě)",
          description: 'Slovo na konci nadpisu zobrazené žlutě, např. "výprav.".',
          defaultValue: "výprav.",
        }),
        heroBodyFocusWords: fields.array(
          fields.text({ label: "Slovo" }),
          {
            label: "BODY ZÁJMU — seznam slov (střídají se každé 2 s)",
            description: 'Slova se budou cyklicky střídat každé 2 sekundy. Zobrazuje se jako "BODY ZÁJMU: TRÉNINK_".',
            itemLabel: (props) => props.value || "Slovo",
          }
        ),
        heroDescription: fields.text({
          label: "Krátký popis webu",
          description: "Pár vět pod nadpisem v hero sekci.",
          multiline: true,
          defaultValue: "DIY projekty, 3D tisk a outdoorové výpravy.\nZdokumentované, otestované a připravené k replikaci.",
        }),
        gpsCoordinates: fields.text({
          label: "GPS souřadnice (status bar)",
          description: 'Souřadnice zobrazené vedle hodin, např. "N 50°05′ E 14°28′".',
          defaultValue: "N 50°05′ E 14°28′",
        }),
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
        heroBtnLatest: fields.text({
          label: "Tlačítko — nejnovější příspěvek",
          description: 'Text odkazu na nejnovější článek, např. "› NEJNOVĚJŠÍ LOG".',
          defaultValue: "› NEJNOVĚJŠÍ LOG",
        }),
        heroBtnArchive: fields.text({
          label: "Tlačítko — archiv",
          description: 'Text odkazu na seznam všech článků, např. "ARCHIV →".',
          defaultValue: "ARCHIV →",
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
        body: fields.mdx({ label: "Doplňkový obsah (volitelné)" }),
      },
    }),
    oProjektu: singleton({
      label: "Stránka: O projektu",
      path: "content/pages/o-projektu",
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
        pageTitle: fields.text({
          label: "Název stránky",
          defaultValue: "O projektu",
        }),
        pageSubtitle: fields.text({
          label: "Podtitul stránky",
          defaultValue: "Kdo za tím stojí, co tu najdeš, a proč to celé vzniklo.",
          multiline: true,
        }),
        specRows: fields.array(
          fields.object({
            param: fields.text({ label: "Parametr" }),
            value: fields.text({ label: "Hodnota" }),
            note: fields.text({ label: "Poznámka" }),
          }),
          {
            label: "Tech Spec tabulka",
            description: "Řádky v tabulce pod nadpisem. Pokud je prázdné, použije se výchozí obsah z kódu.",
            itemLabel: (props) => props.fields.param.value || "Řádek",
          }
        ),
        skills: fields.array(
          fields.object({
            label: fields.text({ label: "Název dovednosti" }),
            value: fields.number({ label: "Hodnota (0–100)", defaultValue: 80 }),
            tag: fields.text({ label: "Technický tag (monospace, např. ADDITIVE_MFG)" }),
          }),
          {
            label: "Skill Matrix",
            description: "Sloupcový seznam dovedností s procentuální hodnotou.",
            itemLabel: (props) => props.fields.label.value || "Skill",
          }
        ),
        body: fields.mdx({ label: "Obsah stránky (volitelný dodatek)" }),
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
        heroLabel: fields.text({ label: "Label above headline", defaultValue: "DIGITAL DIARY" }),
        heroHeadline: fields.text({ label: "Headline — first part", defaultValue: "A diary of attempts, failures and" }),
        heroHeadlineAccent: fields.text({ label: "Headline — accented word (yellow)", defaultValue: "adventures." }),
        heroBodyFocusWords: fields.array(
          fields.text({ label: "Word" }),
          { label: "FOCUS WORDS — cycling list", itemLabel: (props) => props.value || "Word" }
        ),
        heroDescription: fields.text({ label: "Short site description", multiline: true, defaultValue: "DIY projects, 3D printing and outdoor adventures.\nDocumented, tested and ready to replicate." }),
        gpsCoordinates: fields.text({ label: "GPS coordinates (status bar)", defaultValue: "N 50°05′ E 14°28′" }),
        contactHeading: fields.text({ label: "Contact — heading", defaultValue: "Want to share something?" }),
        contactDescription: fields.text({ label: "Contact — description", multiline: true, defaultValue: "Have a question, idea or suggestion?\nFound a bug on the site or in my projects?\nEven criticism is welcome.\nWrite and we'll figure it out 😊" }),
        heroBtnLatest: fields.text({
          label: "Button — latest post",
          defaultValue: "› LATEST LOG",
        }),
        heroBtnArchive: fields.text({
          label: "Button — archive",
          defaultValue: "ARCHIVE →",
        }),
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
        body: fields.mdx({ label: "Additional content (optional)" }),
      },
    }),

    oProjektuEn: singleton({
      label: "🇬🇧 About page (English)",
      path: "content/pages/o-projektu-en",
      format: { contentField: "body" },
      schema: {
        metaTitle: fields.text({ label: "Meta Title" }),
        metaDescription: fields.text({ label: "Meta Description (SEO)", multiline: true }),
        ogImage: fields.image({ label: "OG Image", directory: "public/images/og", publicPath: "/images/og/" }),
        pageTitle: fields.text({ label: "Page title", defaultValue: "About" }),
        pageSubtitle: fields.text({ label: "Page subtitle", defaultValue: "Who's behind it, what you'll find here, and why it all started.", multiline: true }),
        specRows: fields.array(
          fields.object({
            param: fields.text({ label: "Parameter" }),
            value: fields.text({ label: "Value" }),
            note: fields.text({ label: "Note" }),
          }),
          {
            label: "Tech Spec table",
            description: "Rows in the spec table. Leave empty to use the default content from code.",
            itemLabel: (props) => props.fields.param.value || "Row",
          }
        ),
        skills: fields.array(
          fields.object({
            label: fields.text({ label: "Skill name" }),
            value: fields.number({ label: "Value (0–100)", defaultValue: 80 }),
            tag: fields.text({ label: "Technical tag (monospace, e.g. ADDITIVE_MFG)" }),
          }),
          {
            label: "Skill Matrix",
            description: "Bar chart of skills with percentage values.",
            itemLabel: (props) => props.fields.label.value || "Skill",
          }
        ),
        body: fields.mdx({ label: "Page content (optional addition)" }),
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
