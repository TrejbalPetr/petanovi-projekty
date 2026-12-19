import { Children, isValidElement, type ReactNode } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getImageSize } from "@/lib/imageSize";

// Pás fotek vedle sebe bez mezer. Každá fotka dostane flex-grow podle svého
// poměru stran → všechny mají stejnou výšku a pás vyplní celou šířku.
// Na mobilu (< 768 px) z něj je karusel se scroll-snapem (viz globals.css).
export function Gallery({ title, children }: { title?: string; children?: ReactNode }) {
  const count = Children.toArray(children).filter(isValidElement).length;
  const label = (title?.trim() || "GALLERY").toUpperCase().replace(/\s+/g, "_");

  return (
    <figure className="gallery">
      <div className="gallery-strip">{children}</div>
      <figcaption className="gallery-caption font-mono">
        SECTION: {label} <span aria-hidden="true">{"//"}</span> {String(count).padStart(2, "0")} IMG <span aria-hidden="true">{"//"}</span> STATUS: ACTIVE
      </figcaption>
    </figure>
  );
}

export async function GalleryImage({ src, caption }: { src?: string; caption?: string }) {
  if (!src) return null;
  const t = await getTranslations("article");
  const size = (await getImageSize(src)) ?? { width: 4, height: 3 };
  const ratio = size.width / size.height;

  return (
    <a
      href={src}
      data-lightbox=""
      data-caption={caption ?? ""}
      className="gallery-item zoomable"
      aria-label={caption || t("zoomPhoto")}
      style={{ flexGrow: ratio, aspectRatio: `${size.width} / ${size.height}`, ["--ratio" as string]: ratio }}
    >
      <Image src={src} alt={caption ?? ""} fill sizes="(max-width: 767px) 85vw, 400px" style={{ objectFit: "cover" }} />
    </a>
  );
}
