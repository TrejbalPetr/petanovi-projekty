"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { formatDate } from "@/lib/utils";
import { colors, mono, sans } from "@/lib/typography";
import type { Post } from "@/lib/types";
import BlueprintGrid from "@/components/BlueprintGrid";

const CATEGORY_COLOR: Record<Post["category"], string> = {
  DIY: colors.yellow,
  Expedice: colors.blue,
  Recenze: colors.orange,
};

export default function HeroSection({ post, tagline }: { post: Post; tagline: string }) {
  const t = useTranslations("hero");
  const tCat = useTranslations("categories");
  const [active, setActive] = useState(false);
  const excerptBoxRef = useRef<HTMLDivElement>(null);
  const excerptRef = useRef<HTMLParagraphElement>(null);

  // Na počítači perex zkrátíme na tolik řádků, kolik se vejde vedle obrázku
  // (výšku karty určuje obrázek 3:2), a zakončíme ho "…"
  useEffect(() => {
    const box = excerptBoxRef.current;
    const el = excerptRef.current;
    if (!box || !el) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const fit = () => {
      if (!desktop.matches) {
        el.style.webkitLineClamp = "";
        return;
      }
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
      const lines = Math.max(1, Math.floor(box.clientHeight / lineHeight));
      el.style.webkitLineClamp = String(lines);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    desktop.addEventListener("change", fit);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", fit);
    };
  }, []);

  const lineBase: React.CSSProperties = {
    position: "absolute", top: 0, left: 0, height: "5px", pointerEvents: "none",
    transition: "width 0.55s cubic-bezier(0.4,0,0.2,1), opacity 0.25s ease", zIndex: 10,
  };

  return (
    <section className="hero-section" style={{ paddingTop: "clamp(2rem, 5vw, 3.5rem)", paddingBottom: "clamp(2.5rem, 5vw, 4rem)" }}>
      <BlueprintGrid className="blueprint-grid--fade-bottom" />

      <div className="px-4 sm:px-8" style={{ position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>

          {/* Podtitul webu — jediný h1 na homepage */}
          <h1
            className="font-mono"
            style={{ color: colors.textSecondary, fontSize: mono.md, fontWeight: 400, letterSpacing: "0.14em", textTransform: "uppercase", lineHeight: 1.5, margin: "0 0 1.25rem" }}
          >
            <span style={{ color: colors.yellow }} aria-hidden="true">{"//"}</span> {tagline}
          </h1>

          {/* Nejnovější článek přes celou šířku */}
          <Link
            href={`/blog/${post.slug}`}
            className="hero-card article-card"
            onMouseEnter={() => setActive(true)}
            onMouseLeave={() => setActive(false)}
            onFocus={() => setActive(true)}
            onBlur={() => setActive(false)}
          >
            <div style={{ ...lineBase, width: active ? "100%" : "40%", opacity: active ? 0 : 1, background: `linear-gradient(to right, ${colors.orange}, ${colors.yellow})` }} />
            <div style={{ ...lineBase, width: active ? "100%" : "40%", opacity: active ? 1 : 0, background: `linear-gradient(to right, ${colors.blue}, ${colors.yellow})` }} />

            {/* Obrázek */}
            <div className="hero-card-image">
              <div style={{ position: "absolute", inset: 0, transform: active ? "scale(1.05)" : "scale(1)", transition: "transform 0.5s cubic-bezier(0.4,0,0.2,1)" }}>
                {post.coverImage ? (
                  <Image src={post.coverImage} alt={post.title} fill style={{ objectFit: "cover" }} sizes="(max-width: 767px) 100vw, 600px" priority />
                ) : (
                  <div style={{ width: "100%", height: "100%", backgroundColor: colors.surface, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span className="font-mono" style={{ color: colors.textMuted, fontSize: mono.xs }}>COVER_IMAGE_01</span>
                  </div>
                )}
              </div>
            </div>

            {/* Text */}
            <div className="hero-card-text" style={{ display: "flex", flexDirection: "column", gap: "1rem", padding: "clamp(1.25rem, 3vw, 2rem)" }}>
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
                <span className="font-mono" style={{ backgroundColor: colors.yellow, color: colors.bg, fontSize: mono.sm, fontWeight: 700, letterSpacing: "0.12em", padding: "3px 8px", textTransform: "uppercase" }}>
                  {t("latestPost")}
                </span>
                <span className="font-mono" style={{ color: CATEGORY_COLOR[post.category], fontSize: mono.xs, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  {"// "}{tCat(post.category)}
                </span>
              </div>

              <div className="font-mono" style={{ fontSize: mono.xs, color: colors.textSecondary, letterSpacing: "0.06em" }}>
                {formatDate(post.date)}
              </div>

              <h2 style={{ fontSize: "clamp(1.35rem, 2vw, 1.65rem)", fontWeight: 700, color: colors.textPrimary, letterSpacing: "-0.03em", lineHeight: 1.15, margin: 0 }}>
                {post.title}
              </h2>

              <div ref={excerptBoxRef} className="hero-card-excerpt">
                <p ref={excerptRef} style={{ color: colors.textSecondary, fontSize: sans.base, lineHeight: 1.7, margin: 0 }}>
                  {post.excerpt}
                </p>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: "0.85rem", borderTop: `1px solid ${colors.borderSubtle}`, marginTop: "auto" }}>
                <span className="font-mono" style={{ color: colors.yellow, fontSize: mono.lg, letterSpacing: "0.1em", opacity: active ? 1 : 0.8, transition: "opacity 0.2s ease" }}>
                  {t("fullArticle")}
                </span>
              </div>
            </div>
          </Link>

        </div>
      </div>
    </section>
  );
}
