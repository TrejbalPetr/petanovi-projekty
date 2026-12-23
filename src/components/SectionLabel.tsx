import type { CSSProperties } from "react";
import { colors, mono } from "@/lib/typography";

/**
 * Monospace popisek sekce na homepage ("— DALŠÍ ČLÁNKY", "— O MNĚ", …).
 * Úvodní pomlčku nebo "//" z textu (Keystatic → Texty webu) obarví žlutě.
 */
export default function SectionLabel({
  text,
  as: Tag = "h2",
  style,
}: {
  text: string;
  as?: "h2" | "p";
  style?: CSSProperties;
}) {
  const match = text.match(/^\s*(—|–|-|\/\/)\s*(.*)$/);
  return (
    <Tag
      className="font-mono"
      style={{ color: colors.textSecondary, fontSize: mono.xs, letterSpacing: "0.15em", textTransform: "uppercase", margin: 0, ...style }}
    >
      {match ? (
        <>
          <span style={{ color: colors.yellow }} aria-hidden="true">{match[1]}</span> {match[2]}
        </>
      ) : (
        text
      )}
    </Tag>
  );
}
