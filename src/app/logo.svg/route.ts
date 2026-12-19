import fs from "fs";
import path from "path";
import { getLogoPath } from "@/lib/siteSettings";

// Logo webu na stálé adrese /logo.svg — vrací logo nahrané v Keystatic
// ("Nastavení webu" → Logo), jinak původní. Vygeneruje se při buildu;
// každé uložení v Keystatic spustí nové nasazení, takže je vždy aktuální.
export const dynamic = "force-static";

const TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

export function GET() {
  const logo = getLogoPath();
  const file = path.join(process.cwd(), "public", logo);
  const body = fs.readFileSync(file);
  return new Response(body, {
    headers: {
      "Content-Type": TYPES[path.extname(file).toLowerCase()] ?? "image/svg+xml",
      // Prohlížeč se vždy zeptá, jestli se logo nezměnilo
      "Cache-Control": "public, max-age=0, must-revalidate",
      // Nahrané SVG se nesmí chovat jako stránka (skripty apod.)
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
