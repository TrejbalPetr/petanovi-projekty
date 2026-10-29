"use client";

import { useState, FormEvent } from "react";
import { useTranslations } from "next-intl";
import { colors, mono, sans } from "@/lib/typography";

interface ContactFormProps {
  nameLabel?: string;
  emailLabel?: string;
  messageLabel?: string;
  consentLabel?: string;
  btnSubmit?: string;
  successMessage?: string;
}

const inputStyle = (hasError = false): React.CSSProperties => ({
  width: "100%",
  backgroundColor: "rgba(10, 25, 45, 0.6)",
  border: `1px solid ${hasError ? colors.orange : colors.border}`,
  color: colors.textPrimary,
  fontSize: sans.base,
  padding: "0.65rem 0.875rem",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.15s ease",
  fontFamily: "var(--font-inter), system-ui, sans-serif",
});

const labelStyle: React.CSSProperties = {
  display: "block",
  color: colors.textPrimary,
  fontSize: sans.sm,
  marginBottom: "0.4rem",
};

export default function ContactForm({
  nameLabel,
  emailLabel,
  messageLabel,
  consentLabel,
  btnSubmit,
  successMessage,
}: ContactFormProps) {
  const t = useTranslations("contact");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!consent) { setError(t("errorConsent")); return; }
    setLoading(true);
    setError("");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message, website }),
    });
    if (res.ok) { setSuccess(true); } else { setError(t("errorSend")); }
    setLoading(false);
  }

  if (success) {
    return (
      <div style={{ border: `1px solid rgba(251,191,36,0.4)`, backgroundColor: colors.yellowMuted, padding: "2rem" }}>
        <div className="font-mono" style={{ color: colors.yellow, fontSize: mono.xs, letterSpacing: "0.15em", marginBottom: "0.75rem" }}>
          {t("successStatus")}
        </div>
        <p style={{ color: colors.textPrimary, fontSize: sans.base, margin: 0 }}>
          {successMessage ?? t("successMessage")}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Honeypot — skryté pole pro boty, člověk ho nevidí */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: "1px", height: "1px", overflow: "hidden" }}>
        <label htmlFor="website">Website</label>
        <input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div>
        <label style={labelStyle}>{nameLabel ?? t("nameLabel")} *</label>
        <input type="text" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)}
          style={inputStyle()}
          onFocus={(e) => (e.target.style.borderColor = colors.yellow)}
          onBlur={(e) => (e.target.style.borderColor = colors.border)}
        />
      </div>

      <div>
        <label style={labelStyle}>{emailLabel ?? t("emailLabel")}</label>
        <input type="email" maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("emailPlaceholder")}
          style={inputStyle()}
          onFocus={(e) => (e.target.style.borderColor = colors.yellow)}
          onBlur={(e) => (e.target.style.borderColor = colors.border)}
        />
      </div>

      <div>
        <label style={labelStyle}>{messageLabel ?? t("messageLabel")} *</label>
        <textarea required maxLength={5000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("messagePlaceholder")} rows={5}
          style={{ ...inputStyle(), resize: "vertical", minHeight: "120px", fontFamily: "var(--font-inter), system-ui, sans-serif" }}
          onFocus={(e) => (e.target.style.borderColor = colors.yellow)}
          onBlur={(e) => (e.target.style.borderColor = colors.border)}
        />
      </div>

      <div className="flex items-start gap-3">
        <input type="checkbox" id="consent" checked={consent} onChange={(e) => setConsent(e.target.checked)}
          style={{ width: "16px", height: "16px", marginTop: "2px", flexShrink: 0, accentColor: colors.yellow, cursor: "pointer" }}
        />
        <label htmlFor="consent" style={{ ...labelStyle, marginBottom: 0, cursor: "pointer", color: colors.textSecondary }}>
          {consentLabel ?? t("consentLabel")} *
        </label>
      </div>

      <p style={{ color: colors.textSecondary, fontSize: sans.xs, margin: 0 }}>
        {t("requiredNote")}
      </p>

      {error && (
        <p className="font-mono" style={{ color: colors.orange, fontSize: sans.xs, margin: 0 }}>{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary"
        style={{ opacity: loading ? 0.5 : 1, cursor: loading ? "not-allowed" : "pointer", pointerEvents: loading ? "none" : "auto" }}
      >
        {loading ? t("btnSending") : (btnSubmit ?? t("btnSubmit"))}
      </button>
    </form>
  );
}
