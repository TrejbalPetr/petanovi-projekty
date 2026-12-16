"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";

type Item = { src: string; caption: string };

// Místní obrázky posíláme přes optimalizaci Next.js (zmenšení + WebP/AVIF),
// jinak by se stahoval originál z mobilu v plné velikosti.
function optimized(src: string): string {
  if (!src.startsWith("/") || src.startsWith("//") || src.endsWith(".svg")) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=75`; // q musí být v images.qualities (výchozí [75])
}

// Zvětšení obrázků v článku. Reaguje na kliknutí na jakýkoli <a data-lightbox>
// na stránce (obrázky v textu, galerie, cover) a listuje mezi nimi v pořadí na stránce.
export default function Lightbox() {
  const locale = useLocale();
  const [items, setItems] = useState<Item[]>([]);
  const [index, setIndex] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const open = index !== null;
  const labels = locale === "en"
    ? { close: "Close", prev: "Previous image", next: "Next image", dialog: "Image preview" }
    : { close: "Zavřít", prev: "Předchozí obrázek", next: "Další obrázek", dialog: "Náhled obrázku" };

  // Otevření kliknutím na libovolný [data-lightbox] odkaz
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-lightbox]");
      if (!link) return;
      e.preventDefault();
      const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-lightbox]"));
      setItems(links.map((a) => ({ src: a.getAttribute("href") ?? "", caption: a.dataset.caption ?? "" })));
      returnFocusRef.current = link;
      setIndex(Math.max(0, links.indexOf(link)));
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const close = useCallback(() => {
    setVisible(false);
    setTimeout(() => {
      setIndex(null);
      returnFocusRef.current?.focus();
    }, 180);
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i === null || items.length === 0 ? i : (i + dir + items.length) % items.length)),
    [items.length]
  );

  // Klávesnice, zámek scrollu, fokus
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => setVisible(true));
    closeBtnRef.current?.focus();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [open, close, step]);

  if (!open || index === null) return null;
  const item = items[index];
  const multiple = items.length > 1;
  const counter = `${String(index + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;

  return (
    <div
      className="lightbox"
      data-visible={visible ? "" : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={labels.dialog}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || !multiple) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
        touchStartX.current = null;
      }}
    >
      <button ref={closeBtnRef} type="button" className="lightbox-btn lightbox-close" onClick={close} aria-label={labels.close}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12" /></svg>
      </button>

      {multiple && (
        <button type="button" className="lightbox-btn lightbox-prev" onClick={() => step(-1)} aria-label={labels.prev}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
      )}

      <figure className="lightbox-figure" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={item.src} src={optimized(item.src)} alt={item.caption} className="lightbox-img" />
        <figcaption className="lightbox-caption font-mono">
          {multiple && <span className="lightbox-counter">{counter}</span>}
          {item.caption && <span>{item.caption}</span>}
        </figcaption>
      </figure>

      {multiple && (
        <button type="button" className="lightbox-btn lightbox-next" onClick={() => step(1)} aria-label={labels.next}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
        </button>
      )}
    </div>
  );
}
