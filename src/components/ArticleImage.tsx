import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getImageSize } from "@/lib/imageSize";

// Obrázek vložený do textu článku (Markdown ![alt](src "popisek")).
// Odkaz na originál funguje i bez JS; s JS ho otevře Lightbox.
// Pozn.: Markdown obaluje obrázek do <p>, proto span místo figure.
export default async function ArticleImage({ src, alt, title }: { src?: string; alt?: string; title?: string }) {
  if (!src) return null;
  const t = await getTranslations("article");
  const size = await getImageSize(src);
  const caption = title?.trim() || undefined;

  return (
    <span className="article-figure">
      <a href={src} data-lightbox="" data-caption={caption ?? alt ?? ""} className="zoomable" aria-label={caption || alt || t("zoomImage")}>
        {size ? (
          <Image src={src} alt={alt ?? ""} width={size.width} height={size.height} sizes="(max-width: 899px) 100vw, 740px" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt ?? ""} loading="lazy" />
        )}
      </a>
      {caption && <span className="article-figure-caption font-mono">{caption}</span>}
    </span>
  );
}
