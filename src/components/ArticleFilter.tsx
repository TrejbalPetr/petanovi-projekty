"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { colors, mono } from "@/lib/typography";
import type { Post } from "@/lib/types";
import ArticleRow from "@/components/ArticleRow";

type Category = "All" | Post["category"];
const CATEGORIES: Category[] = ["All", "DIY", "Expedice", "Recenze"];

export default function ArticleFilter({ posts }: { posts: Post[] }) {
  const t = useTranslations("blog");
  const tCat = useTranslations("categories");
  const [active, setActive] = useState<Category>("All");
  const filtered = active === "All" ? posts : posts.filter((p) => p.category === active);

  return (
    <div>
      <div style={{ marginBottom: "3rem" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.35rem" }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              aria-pressed={active === cat}
              className="font-mono"
              style={{
                fontSize: mono.lg,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "5px 10px",
                border: "1px solid",
                borderColor: active === cat ? colors.yellow : "rgba(30,58,95,0.7)",
                backgroundColor: active === cat ? colors.yellowMuted : "transparent",
                color: active === cat ? colors.yellow : colors.textSecondary,
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {tCat(cat)}
            </button>
          ))}
        </div>
        <span className="font-mono" style={{ display: "block", color: colors.textMuted, fontSize: mono.xs, letterSpacing: "0.05em", marginTop: "0.4rem", paddingLeft: "2px" }}>
          {t("records", { count: filtered.length })}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {filtered.map((post) => (
          <ArticleRow key={post.slug} post={post} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="font-mono" style={{ textAlign: "center", color: colors.textMuted, fontSize: mono.lg, padding: "4rem 0" }}>
          {t("noRecords", { category: tCat(active) })}
        </div>
      )}
    </div>
  );
}
