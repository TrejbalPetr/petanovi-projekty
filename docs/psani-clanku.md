# Psaní článku jako .mdx souboru

Návod pro psaní článku mimo Keystatic, třeba s pomocí AI. Celý tenhle soubor
i [sablona-clanku.mdx](sablona-clanku.mdx) se dají AI předat jako zadání.
Výsledkem je jeden `.mdx` soubor, který se nahraje do `content/posts/`.
Keystatic ho pak zobrazí mezi Články a dá se dál upravovat.

---

## Pravidla pro AI (zadání)

Napiš článek pro blog Peťanovi Projekty jako jeden soubor `.mdx`.
Drž se přesně [sablona-clanku.mdx](sablona-clanku.mdx) a těchto pravidel:

### Název souboru
- `<slug>.mdx`, kde slug je jen malá písmena bez diakritiky, čísla a pomlčky,
  např. `diy-stavba-dreveneho-ponku.mdx`. Ze slugu vzniká adresa článku.
- Stejný slug se používá ve všech cestách k obrázkům a souborům (viz níže).

### Hlavička (mezi řádky `---`)

| Pole | Povinné | Hodnota |
|---|---|---|
| `title` | ano | Název. Obsahuje-li `:` nebo `#`, dej ho do apostrofů `'...'`. |
| `status` | ano | `Koncept` (skrytý, výchozí pro nový článek) nebo `Online` |
| `date` | ano | `RRRR-MM-DD`, např. `2026-12-31` |
| `category` | ano | Přesně `DIY`, `Expedice` nebo `Recenze` |
| `lang` | ano | `cs` nebo `en` |
| `excerpt` | ano | Perex, 2–3 věty |
| `metaDescription` | ne | Popis pro Google, 120–160 znaků |
| `coordinates` | ne | GPS místa, např. `50°01'N 14°26'E` |
| `coverImage` | ne | `/images/posts/<slug>/<soubor>` |
| `ogImage` | ne | `/images/og/<slug>/<soubor>` (obrázek pro sdílení, 1200×630) |
| `updated` | ne | Datum poslední velké úpravy `RRRR-MM-DD` |
| `translationSlug` | ne | Slug stejného článku v druhém jazyce |
| `readingTime` | ne | Minuty — radši vynech, spočítá se samo |
| `downloads` | ne | Seznam souborů / odkazů ke stažení (viz šablona) |

Jiná pole nepoužívej — Keystatic by je smazal.

### Text článku
- Normální Markdown: odstavce, `**tučně**`, `*kurzíva*`, odkazy, odrážky,
  číslované seznamy, tabulky, citace `>`.
- Nadpisy jen `##` a `###` (z `##` se dělá obsah článku vpravo). Nikdy `#`.
- Žádné HTML značky (`<b>`, `<br>`, `<div>`…) přímo v textu.
- Znaky `{`, `}` a `<` v běžném textu napiš jako `\{`, `\}`, `\<`.
- Žádné `import` / `export`.

### Povolené komponenty — jen tyhle, vždy na samostatném řádku

**Obrázek v textu** (text v uvozovkách je popisek pod obrázkem):
```
![Popis obrázku](/images/posts/<slug>/nazev.webp "Popisek pod obrázkem")
```

**Galerie** (pás fotek vedle sebe):
```
<Gallery title="NAZEV_GALERIE">
  <GalleryImage src="/images/gallery/<slug>/foto-1.webp" caption="Popisek" />
  <GalleryImage src="/images/gallery/<slug>/foto-2.webp" caption="Popisek" />
</Gallery>
```

**Mapa trasy z GPX:**
```
<GpxViewer gpxFile="/gpx/<slug>/trasa.gpx" title="Název trasy" />
```

**HTML (video z YouTube, složitá tabulka)** — HTML do apostrofů, uvnitř jen
uvozovky `"`; apostrof uvnitř HTML nepoužívej:
```
<HtmlBlock code='<iframe src="https://www.youtube.com/embed/VIDEO_ID" title="Video" allowfullscreen></iframe>' />
```

Hodnoty atributů vždy v uvozovkách, nikdy `{...}`.

---

## Kam patří soubory

Každý obrázek a soubor musí ležet ve správné složce se slugem článku.
Jinak ho Keystatic při uložení článku ztratí.

| Co | Složka v repozitáři | Cesta v článku |
|---|---|---|
| Náhledový obrázek, obrázky v textu | `public/images/posts/<slug>/` | `/images/posts/<slug>/…` |
| Fotky v galerii | `public/images/gallery/<slug>/` | `/images/gallery/<slug>/…` |
| GPX trasy | `public/gpx/<slug>/` | `/gpx/<slug>/…` |
| Soubory ke stažení | `public/downloads/<slug>/` | `/downloads/<slug>/…` |
| Obrázek pro sdílení | `public/images/og/<slug>/` | `/images/og/<slug>/…` |

Názvy souborů bez mezer a diakritiky (`rezani-hranolu.webp`). Velké fotky
se po nahrání samy zmenší. Keystatic si některé soubory při prvním uložení
článku přejmenuje (např. obálku na `coverImage.webp`) — to je v pořádku.

---

## Jak článek nahrát

**Nejjednodušší cesta:** nech AI napsat jen text a hlavičku bez obrázků
(`status: Koncept`, bez `coverImage`). Soubor nahraj na GitHub a obrázky,
galerii a mapy pak přidej v Keystatic klikáním.

**Přes GitHub na webu**
1. Na github.com v repozitáři otevři složku `content/posts` →
   *Add file → Upload files* → přetáhni `.mdx` → *Commit changes*.
2. Obrázky stejně tak do složek z tabulky výše (složku se slugem vytvoříš
   tak, že ji připíšeš do cesty při *Add file → Create new file*, nebo
   přetáhneš rovnou celou složku).
3. Za chvíli se v záložce **Actions** spustí **Kontrola článků**. Zelená =
   v pořádku. Červená = GitHub pošle e-mail a v detailu akce je napsané, co
   a na kterém řádku opravit.

**Lokálně**
1. Ulož `.mdx` do `content/posts/`, obrázky do složek z tabulky.
2. `npm run check-posts` — vypíše chyby (CHYBA) a doporučení (pozor).
3. Commit a push.

Článek se statusem `Koncept` uvidíš na webu jen jako přihlášený admin.
Až je hotový, přepni v Keystatic Stav na **Online**.
