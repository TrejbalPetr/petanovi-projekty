import path from "path";
import sharp from "sharp";

export type ImageSize = { width: number; height: number };

const cache = new Map<string, ImageSize | null>();

/** Rozměry obrázku z /public podle jeho veřejné cesty (např. "/images/gallery/x.webp"). */
export async function getImageSize(publicPath: string): Promise<ImageSize | null> {
  if (!publicPath.startsWith("/") || publicPath.startsWith("//")) return null;
  if (cache.has(publicPath)) return cache.get(publicPath)!;

  let size: ImageSize | null = null;
  try {
    const file = path.join(process.cwd(), "public", decodeURIComponent(publicPath));
    // Ochrana proti "../" — jen soubory uvnitř /public
    if (file.startsWith(path.join(process.cwd(), "public"))) {
      const meta = await sharp(file).metadata();
      if (meta.width && meta.height) {
        // EXIF orientace 5–8 = fotka otočená o 90°
        const rotated = (meta.orientation ?? 1) >= 5;
        size = rotated ? { width: meta.height, height: meta.width } : { width: meta.width, height: meta.height };
      }
    }
  } catch {
    size = null;
  }
  cache.set(publicPath, size);
  return size;
}
