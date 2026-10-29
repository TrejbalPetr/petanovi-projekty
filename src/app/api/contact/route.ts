import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { getClientIp, rateLimit } from "@/lib/rateLimit";

const resend = new Resend(process.env.RESEND_API_KEY);

const MAX_NAME = 100;
const MAX_EMAIL = 200;
const MAX_MESSAGE = 5000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: NextRequest) {
  // Max 3 zprávy za 10 minut z jedné IP
  if (!rateLimit(`contact:${getClientIp(request)}`, 3, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Příliš mnoho zpráv, zkus to později." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Neplatný požadavek." }, { status: 400 });
  }

  // Honeypot — skryté pole, které vyplní jen bot. Tváříme se, že vše prošlo.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !message) {
    return NextResponse.json({ error: "Chybí povinné údaje." }, { status: 400 });
  }
  if (name.length > MAX_NAME || email.length > MAX_EMAIL || message.length > MAX_MESSAGE) {
    return NextResponse.json({ error: "Zpráva je příliš dlouhá." }, { status: 400 });
  }
  if (email && !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Neplatný e-mail." }, { status: 400 });
  }

  // Jméno jde i do předmětu — odstraníme zalomení řádků
  const subjectName = name.replace(/[\r\n]+/g, " ");

  const { error } = await resend.emails.send({
    from: "Peťanovi Projekty <onboarding@resend.dev>",
    to: "petr.trejbal14@seznam.cz",
    replyTo: email || undefined,
    subject: `Nová zpráva od ${subjectName}`,
    html: `
      <div style="font-family:monospace;background:#0F2B47;color:#E3E3E3;padding:2rem;border:1px solid #1E3A5F;">
        <h2 style="color:#FBBF24;margin-bottom:1rem;">Nová zpráva z webu</h2>
        <p><strong style="color:#C2C2C2;">JMÉNO:</strong> ${escapeHtml(name)}</p>
        <p><strong style="color:#C2C2C2;">EMAIL:</strong> ${email ? escapeHtml(email) : "neuvedeno"}</p>
        <hr style="border-color:#1E3A5F;margin:1rem 0;" />
        <p style="white-space:pre-wrap;">${escapeHtml(message)}</p>
      </div>
    `,
    text: `JMÉNO: ${name}\nEMAIL: ${email || "neuvedeno"}\n\n${message}`,
  });

  if (error) {
    return NextResponse.json({ error: "Nepodařilo se odeslat." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
