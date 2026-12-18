# Peťanovi Projekty

Technický blog o DIY projektech, expedicích a recenzích. Česky i anglicky.
Živý web: <https://petrtrejbal.com>

## Technologie

- **Next.js 16** (App Router), **TypeScript**, **Tailwind CSS 4**
- **Keystatic**: administrace obsahu na `/keystatic`, obsah se ukládá jako Markdown/MDX do repozitáře
- **next-intl**: dvojjazyčnost, adresy `/cs/…` a `/en/…`
- **Vercel**: hosting. Každý push do `main` se automaticky nasadí.

## Spuštění na počítači

```bash
npm install
npm run dev        # http://localhost:3000
```

Administrace běží na <http://localhost:3000/keystatic>. Při lokálním spuštění ukládá rovnou do souborů v projektu, na živém webu ukládá přes GitHub.

## Kde co je

| Cesta | Obsah |
|---|---|
| `content/posts/` | články (MDX); jazyk určuje pole `lang` |
| `content/pages/` | texty hlavní stránky a zásad ochrany údajů (CS + EN) |
| `content/settings/site.json` | odkazy na sociální sítě |
| `content/settings/texts.json` | texty rozhraní webu, CS i EN (v Keystatic „🌐 Texty webu“) |
| `public/images/` | obrázky (náhledy článků, galerie, OG obrázky) |
| `public/downloads/`, `public/gpx/` | soubory ke stažení a GPX trasy |
| `keystatic.config.ts` | pole a bloky v administraci |
| `src/` | kód webu |

## Psaní článků

- **Stav**: *Online* nebo *Koncept*. Koncept je na živém webu skrytý a přihlášený admin ho vidí jako náhled.
- **Čas čtení**: když pole zůstane prázdné, dopočítá se z délky textu.
- **Bloky v obsahu** (tlačítko **+**): galerie fotek, GPX mapa a HTML kód (iframe s videem, tabulka).
- **Ke stažení**: soubor, nebo odkaz na Makerworld / Printables apod.
- **Překlad**: anglická verze je samostatný článek s `lang: en`. Obě verze propojíš polem *Slug překladu*.
- **Nápověda**: podrobný návod ke všemu (články, mapy, soubory ke stažení, překlady, článek napsaný s AI + šablona) je přímo v Keystatic v položce *📖 Nápověda* (soubor `content/settings/napoveda.mdx`).
- **Kontrola článků**: `npm run check-posts` lokálně, na GitHubu Action *Kontrola článků* po každé změně v `content/posts/`. Hlídá hlavičku, komponenty a jestli obrázky a soubory leží ve správných složkách.

## Obrázky

Velké fotky se zmenšují automaticky na max. 2000 px:
- lokálně při commitu (git hook `.githooks/pre-commit`; jednou nastav `git config core.hooksPath .githooks`)
- na GitHubu po každém nahrání (Action *Zmenšení obrázků*)

Ručně se dá spustit příkazem `npm run optimize-images`.

## Proměnné prostředí

| Proměnná | K čemu |
|---|---|
| `ADMIN_PASSWORD` | heslo do administrace |
| `ADMIN_SECRET` | tajný klíč přihlašovací cookie |
| `RESEND_API_KEY` | odesílání zpráv z kontaktního formuláře |
| `NEXT_PUBLIC_MAPYCZ_API_KEY` | mapové podklady Mapy.cz u GPX tras |
| `NEXT_PUBLIC_SITE_URL` | adresa webu (výchozí `https://petrtrejbal.com`) |
| `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | ukládání z administrace na živém webu přes GitHub |

Lokálně patří do `.env.local`, který se necommituje. Na Vercelu se nastavují v *Settings → Environment Variables*.

## Užitečné příkazy

```bash
npm run build                               # produkční build (kontrola chyb)
npm run lint                                # kontrola kódu
npm run check-posts                         # kontrola článků v content/posts/
node screenshot.mjs http://localhost:3000   # screenshot do "temporary screenshots/"
```
