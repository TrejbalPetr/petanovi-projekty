// Vlastní HTML z Keystatic bloku "HTML kód" (iframe s videem, tabulka…).
// Obsah píše jen přihlášený admin, proto se vkládá bez sanitizace.
// Skripty vložené přes innerHTML prohlížeč nespouští.
export default function HtmlBlock({ code }: { code?: string }) {
  if (!code?.trim()) return null;
  return <div className="html-block" dangerouslySetInnerHTML={{ __html: code }} />;
}
