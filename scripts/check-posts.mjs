// Kontrola článků v content/posts/*.mdx — hlavička, komponenty a odkazované soubory.
// Hlídá hlavně to, co rozbije web nebo Keystatic (obrázky mimo jeho složky se při uložení ztratí).
//
// Použití:  npm run check-posts                 (všechny články)
//           node scripts/check-posts.mjs a.mdx  (jen vybrané soubory)
// Chyby vrací exit kód 1, upozornění ne.

import { readFileSync, readdirSync, existsSync, appendFileSync } from "node:fs";
import { join, basename, relative, resolve } from "node:path";
import matter from "gray-matter";
import { compile } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";

const ROOT = process.cwd();
const POSTS_DIR = join(ROOT, "content", "posts");
const PUBLIC_DIR = join(ROOT, "public");
const IN_CI = process.env.GITHUB_ACTIONS === "true";

const CATEGORIES = ["DIY", "Expedice", "Recenze"];
const STATUSES = ["Online", "Koncept"];
const LANGS = ["cs", "en"];
const KNOWN_KEYS = new Set([
  "title", "status", "date", "updated", "category", "excerpt", "metaDescription",
  "readingTime", "coordinates", "coverImage", "ogImage", "lang", "translationSlug", "downloads",
]);
// Komponenty, které web umí vykreslit a Keystatic upravit — a jejich povinné atributy
const COMPONENTS = {
  Gallery: { required: [], allowed: ["title"] },
  GalleryImage: { required: ["src"], allowed: ["src", "caption"] },
  GpxViewer: { required: ["gpxFile"], allowed: ["gpxFile", "title"] },
  HtmlBlock: { required: ["code"], allowed: ["code"] },
};
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------- pomocné ----------

function toDateString(v) {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(0, 10);
  if (typeof v === "string" && DATE_RE.test(v) && !Number.isNaN(Date.parse(v))) return v;
  return null;
}

const isRemote = (p) => /^https?:\/\//i.test(p);

/** Existuje soubor z cesty typu /images/posts/x.webp ve složce public/? */
function publicFileExists(p) {
  const clean = p.split(/[?#]/)[0];
  let decoded = clean;
  try { decoded = decodeURIComponent(clean); } catch { /* necháme původní */ }
  return [clean, decoded].some((c) => existsSync(join(PUBLIC_DIR, c.replace(/^\/+/, ""))));
}

function allPostFiles() {
  return readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"))
    .map((f) => join(POSTS_DIR, f));
}

// ---------- kontrola jednoho článku ----------

async function checkPost(file, slugsByLang) {
  const issues = [];
  const rel = relative(ROOT, file).replace(/\\/g, "/");
  const slug = basename(file).replace(/\.mdx?$/, "");
  const err = (msg, line) => issues.push({ level: "error", msg, line });
  const warn = (msg, line) => issues.push({ level: "warning", msg, line });

  const raw = readFileSync(file, "utf8").replace(/^﻿/, "");
  if (!raw.startsWith("---")) err("Soubor musí začínat hlavičkou mezi řádky ---.", 1);

  let parsed;
  try {
    parsed = matter(raw);
  } catch (e) {
    err(`Hlavičku (YAML) nejde přečíst: ${e.reason || e.message}. Častá příčina: dvojtečka nebo # v textu — dej celý text do uvozovek.`, e.mark?.line != null ? e.mark.line + 2 : 1);
    return { rel, issues };
  }
  const data = parsed.data || {};
  const body = parsed.content;
  // O kolik řádků je tělo posunuté (kvůli číslům řádků v hlášení)
  const lineOffset = raw.slice(0, raw.length - body.length).split("\n").length - 1;

  // --- název souboru = slug = adresa článku
  if (!SLUG_RE.test(slug)) {
    err(`Název souboru "${basename(file)}" musí být jen malá písmena bez diakritiky, čísla a pomlčky (např. diy-stavba-ramu.mdx). Z něj vzniká adresa článku.`);
  }

  // --- hlavička
  for (const key of Object.keys(data)) {
    if (key === "draft") warn('Pole "draft" je staré — použij status: Koncept.');
    else if (!KNOWN_KEYS.has(key)) warn(`Neznámé pole v hlavičce "${key}" — Keystatic ho při uložení smaže.`);
  }

  if (typeof data.title !== "string" || !data.title.trim()) err('Chybí "title" (název článku).');

  if (data.status == null) warn('Chybí "status" — článek bude rovnou Online. Pro jistotu dej status: Koncept.');
  else if (!STATUSES.includes(data.status)) err(`"status" musí být ${STATUSES.join(" nebo ")}, je "${data.status}".`);

  if (data.date == null) err('Chybí "date" (datum ve tvaru 2026-12-31).');
  else if (!toDateString(data.date)) err(`"date" musí být datum ve tvaru 2026-12-31, je "${data.date}".`);
  if (data.updated != null && !toDateString(data.updated)) err(`"updated" musí být datum ve tvaru 2026-12-31, je "${data.updated}".`);

  if (data.category == null) err(`Chybí "category" (${CATEGORIES.join(" / ")}).`);
  else if (!CATEGORIES.includes(data.category)) err(`"category" musí být přesně jedna z: ${CATEGORIES.join(", ")} — je "${data.category}".`);

  if (data.lang == null) warn('Chybí "lang" — článek se bere jako český (cs).');
  else if (!LANGS.includes(data.lang)) err(`"lang" musí být cs nebo en, je "${data.lang}".`);

  if (typeof data.excerpt !== "string" || !data.excerpt.trim()) warn('Chybí "excerpt" (perex) — na kartě článku bude prázdné místo.');
  if (typeof data.metaDescription === "string" && data.metaDescription.length > 170) {
    warn(`"metaDescription" má ${data.metaDescription.length} znaků — Google zobrazí jen ~160.`);
  }
  if (data.readingTime != null && (typeof data.readingTime !== "number" || !(data.readingTime > 0))) {
    err('"readingTime" musí být kladné číslo (minuty), nebo ho vynech a spočítá se samo.');
  }
  for (const k of ["title", "excerpt", "metaDescription", "coordinates", "translationSlug"]) {
    if (data[k] != null && typeof data[k] !== "string") err(`"${k}" musí být text — dej ho do uvozovek.`);
  }

  // --- překlad
  if (data.translationSlug) {
    const target = data.translationSlug;
    const otherLang = slugsByLang.get(target);
    if (otherLang === undefined) err(`"translationSlug" odkazuje na článek "${target}", který neexistuje.`);
    else if (otherLang === (data.lang || "cs")) warn(`Překlad "${target}" je ve stejném jazyce (${otherLang}) jako tento článek.`);
  }

  // --- obrázky a soubory v hlavičce
  checkAsset(data.coverImage, `/images/posts/${slug}/`, '"coverImage"', err);
  if (!data.coverImage) warn('Chybí "coverImage" (náhledový obrázek) — karta článku bude bez fotky.');
  checkAsset(data.ogImage, `/images/og/${slug}/`, '"ogImage"', err);

  if (data.downloads != null) {
    if (!Array.isArray(data.downloads)) err('"downloads" musí být seznam (položky začínají "- ").');
    else data.downloads.forEach((d, i) => {
      const n = `"downloads" položka ${i + 1}`;
      if (!d || typeof d !== "object") return err(`${n} má špatný tvar.`);
      for (const k of Object.keys(d)) {
        if (!["label", "url", "filename", "file"].includes(k)) warn(`${n}: neznámé pole "${k}".`);
      }
      if (d.url) {
        if (!isRemote(d.url)) err(`${n}: "url" musí začínat https://`);
      } else if (d.file) {
        checkAsset(d.file, `/downloads/${slug}/`, n, err);
      } else {
        err(`${n} nemá ani "url", ani "file".`);
      }
    });
  }

  // --- tělo článku (MDX)
  const found = [];
  const collect = () => (tree) => walk(tree, null, found);
  try {
    await compile(body, { remarkPlugins: [remarkGfm, collect] });
  } catch (e) {
    const line = e.line ?? e.place?.line ?? e.place?.start?.line;
    err(`Text článku nejde zpracovat: ${e.reason || e.message}. Typicky neuzavřená značka <...>, nebo znaky { } < mimo komponentu (napiš je jako \\{ \\} \\<).`, line ? line + lineOffset : undefined);
    return { rel, issues };
  }

  for (const n of found) {
    const line = n.line ? n.line + lineOffset : undefined;
    switch (n.kind) {
      case "esm":
        err("import/export v článku nejde použít — komponenty jsou k dispozici automaticky.", line);
        break;
      case "expression":
        err("Výraz ve složených závorkách { } web nevykreslí. Pokud jde o obyčejný text, napiš \\{ a \\}.", line);
        break;
      case "h1":
        warn("Nadpis 1. úrovně (# ...) — název článku už je H1, používej ## a ###.", line);
        break;
      case "image":
        if (isRemote(n.url)) warn(`Obrázek z cizího webu (${n.url}) — radši ho stáhni a nahraj, Keystatic s ním neumí pracovat.`, line);
        else checkAsset(n.url, `/images/posts/${slug}/`, `Obrázek ${n.url}`, (m) => err(m, line));
        break;
      case "jsx": {
        if (!n.name) { err("Prázdná značka <>...</> není podporovaná.", line); break; }
        const spec = COMPONENTS[n.name];
        if (!spec) {
          if (/^[a-z]/.test(n.name)) err(`HTML značka <${n.name}> přímo v textu — Keystatic ji neumí. Zabal HTML do <HtmlBlock code='...' />.`, line);
          else err(`Neznámá komponenta <${n.name}>. Použít jde jen: ${Object.keys(COMPONENTS).join(", ")}.`, line);
          break;
        }
        if (n.inline) err(`<${n.name}> musí být na samostatném řádku (oddělený prázdným řádkem), ne uvnitř odstavce.`, line);
        for (const a of n.attrs) {
          if (a.spread) { err(`<${n.name}>: atributy typu {...x} nejdou použít.`, line); continue; }
          if (!spec.allowed.includes(a.name)) warn(`<${n.name}>: neznámý atribut "${a.name}" — Keystatic ho smaže.`, line);
          if (a.kind !== "string") err(`<${n.name} ${a.name}=...>: hodnota musí být text v uvozovkách, ne {…}.`, line);
        }
        for (const r of spec.required) {
          const a = n.attrs.find((x) => x.name === r);
          if (!a || a.kind !== "string" || !String(a.value).trim()) err(`<${n.name}> potřebuje atribut ${r}="...".`, line);
        }
        const val = (k) => n.attrs.find((x) => x.name === k && x.kind === "string")?.value;
        if (n.name === "GalleryImage") {
          if (n.parent !== "Gallery") err("<GalleryImage> musí být uvnitř <Gallery>…</Gallery>.", line);
          const src = val("src");
          if (src && isRemote(src)) err(`<GalleryImage src>: fotka musí být nahraná na webu, ne odkaz (${src}).`, line);
          else checkAsset(src, `/images/gallery/${slug}/`, `<GalleryImage src="${src}">`, (m) => err(m, line));
        }
        if (n.name === "Gallery") {
          if (n.badChildren) err("<Gallery> smí obsahovat jen <GalleryImage />, každou na vlastním řádku.", line);
          if (!n.imageCount) err("<Gallery> je prázdná — přidej aspoň jednu <GalleryImage />.", line);
        }
        if (n.name === "GpxViewer") {
          const g = val("gpxFile");
          if (g && !/\.gpx$/i.test(g)) warn(`<GpxViewer gpxFile="${g}">: soubor by měl mít příponu .gpx.`, line);
          checkAsset(g, `/gpx/${slug}/`, `<GpxViewer gpxFile="${g}">`, (m) => err(m, line));
        }
        if (n.name === "HtmlBlock" && /<script/i.test(val("code") || "")) {
          warn("<HtmlBlock> obsahuje <script> — skripty se na webu nespustí.", line);
        }
        break;
      }
    }
  }

  return { rel, issues };
}

/** Odkazovaný soubor musí ležet ve složce, kterou pro článek spravuje Keystatic, a musí existovat. */
function checkAsset(value, expectedPrefix, what, report) {
  if (value == null || value === "") return;
  if (typeof value !== "string") return report(`${what}: cesta musí být text.`);
  if (isRemote(value)) return report(`${what}: musí to být soubor nahraný na webu, ne odkaz (${value}).`);
  if (!value.startsWith(expectedPrefix)) {
    return report(`${what}: soubor "${value}" musí ležet ve složce public${expectedPrefix} — jinak ho Keystatic při uložení článku ztratí.`);
  }
  if (!publicFileExists(value)) report(`${what}: soubor public${value} neexistuje — nahraj ho tam.`);
}

/** Projde MDX strom a posbírá, co potřebujeme zkontrolovat. */
function walk(node, parentJsx, out) {
  const line = node.position?.start?.line;
  switch (node.type) {
    case "mdxjsEsm":
      out.push({ kind: "esm", line });
      return;
    case "mdxFlowExpression":
    case "mdxTextExpression":
      out.push({ kind: "expression", line });
      return;
    case "heading":
      if (node.depth === 1) out.push({ kind: "h1", line });
      break;
    case "image":
      out.push({ kind: "image", url: node.url, line });
      break;
    case "mdxJsxFlowElement":
    case "mdxJsxTextElement": {
      const attrs = (node.attributes || []).map((a) =>
        a.type === "mdxJsxExpressionAttribute"
          ? { spread: true }
          : {
              name: a.name,
              kind: a.value == null ? "bool" : typeof a.value === "string" ? "string" : "expression",
              value: a.value,
            }
      );
      const entry = { kind: "jsx", name: node.name, attrs, parent: parentJsx, inline: node.type === "mdxJsxTextElement", line };
      if (node.name === "Gallery") {
        const kids = (node.children || []).filter((c) => !(c.type === "text" && !c.value.trim()));
        entry.imageCount = kids.filter((c) => c.type === "mdxJsxFlowElement" && c.name === "GalleryImage").length;
        entry.badChildren = kids.length !== entry.imageCount;
      }
      out.push(entry);
      for (const c of node.children || []) walk(c, node.name, out);
      return;
    }
  }
  for (const c of node.children || []) walk(c, parentJsx, out);
}

// ---------- spuštění ----------

const args = process.argv.slice(2);
const files = args.length ? args.map((f) => resolve(ROOT, f)) : allPostFiles();

// Slugy a jazyky všech článků (kvůli kontrole translationSlug)
const slugsByLang = new Map();
for (const f of allPostFiles()) {
  let lang = "cs";
  try { lang = matter(readFileSync(f, "utf8")).data.lang || "cs"; } catch { /* nahlásí se u článku */ }
  slugsByLang.set(basename(f).replace(/\.mdx?$/, ""), lang);
}

let errors = 0;
let warnings = 0;
const summary = [];

for (const file of files) {
  if (!existsSync(file)) {
    console.log(`\n✗ ${relative(ROOT, file)} — soubor neexistuje`);
    errors++;
    continue;
  }
  const { rel, issues } = await checkPost(file, slugsByLang);
  const e = issues.filter((i) => i.level === "error").length;
  const w = issues.length - e;
  errors += e;
  warnings += w;
  console.log(`\n${e ? "✗" : w ? "!" : "✓"} ${rel}${issues.length ? "" : " — v pořádku"}`);
  for (const i of issues) {
    const where = i.line ? ` (řádek ${i.line})` : "";
    console.log(`  ${i.level === "error" ? "CHYBA" : "pozor"}${where}: ${i.msg}`);
    if (IN_CI) {
      const msg = i.msg.replace(/%/g, "%25").replace(/\r?\n/g, "%0A");
      console.log(`::${i.level} file=${rel}${i.line ? `,line=${i.line}` : ""}::${msg}`);
    }
  }
  summary.push(`| ${e ? "❌" : w ? "⚠️" : "✅"} | \`${rel}\` | ${e} | ${w} |`);
}

console.log(`\nZkontrolováno článků: ${files.length} · chyb: ${errors} · upozornění: ${warnings}`);

if (IN_CI && process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    ["## Kontrola článků", "", "| | Článek | Chyby | Upozornění |", "|---|---|---|---|", ...summary, ""].join("\n")
  );
}

process.exit(errors ? 1 : 0);
