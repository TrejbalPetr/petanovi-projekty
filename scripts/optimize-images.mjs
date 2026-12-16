// Zmenší nahrané fotky, aby v gitu nezabíraly zbytečně místo.
//
// Použití:
//   node scripts/optimize-images.mjs                 → projde celé public/images
//   node scripts/optimize-images.mjs a.jpg b.webp    → jen zadané soubory
//
// Soubor zůstává pod stejným názvem a ve stejném formátu (odkazy v článcích
// se nemění). Přepíše se jen tehdy, když je výsledek opravdu menší.
// Volá ho GitHub Action (.github/workflows/optimize-images.yml)
// i lokální pre-commit hook (.githooks/pre-commit).

import { readdir, readFile, writeFile, stat } from "fs/promises";
import { extname, join, relative } from "path";
import sharp from "sharp";

const MAX_SIDE = 2000; // delší strana v px — víc web nikde nepotřebuje
const MIN_BYTES = 400 * 1024; // menší soubory nechá být, pokud nejsou přerostlé
const ROOT = "public/images";
const EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

async function optimize(file) {
  const ext = extname(file).toLowerCase();
  if (!EXTENSIONS.has(ext)) return null;

  const input = await readFile(file);
  const meta = await sharp(input).metadata();
  const longest = Math.max(meta.width ?? 0, meta.height ?? 0);
  if (longest <= MAX_SIDE && input.length <= MIN_BYTES) return null;

  // rotate() bez argumentu = otočení podle EXIF (fotky z mobilu), pak se EXIF zahodí
  let pipeline = sharp(input).rotate().resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true });
  if (ext === ".jpg" || ext === ".jpeg") pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
  else if (ext === ".webp") pipeline = pipeline.webp({ quality: 80 });
  else if (ext === ".png") pipeline = pipeline.png({ compressionLevel: 9, effort: 8 });

  const output = await pipeline.toBuffer();
  // Opakovaná ztrátová komprese kvůli pár procentům by jen zhoršila kvalitu
  if (output.length > input.length * 0.9) return null;

  await writeFile(file, output);
  return { before: input.length, after: output.length };
}

const args = process.argv.slice(2);
const files = args.length ? args : await walk(ROOT);

let saved = 0;
let count = 0;
for (const file of files) {
  try {
    await stat(file);
  } catch {
    continue; // smazaný soubor
  }
  try {
    const result = await optimize(file);
    if (!result) continue;
    count++;
    saved += result.before - result.after;
    const kb = (n) => `${Math.round(n / 1024)} kB`;
    console.log(`  ${relative(process.cwd(), file)}: ${kb(result.before)} → ${kb(result.after)}`);
  } catch (err) {
    console.warn(`  ! ${file}: ${err.message}`);
  }
}

console.log(count ? `Zmenšeno ${count} obrázků, ušetřeno ${Math.round(saved / 1024)} kB.` : "Žádný obrázek není potřeba zmenšovat.");
