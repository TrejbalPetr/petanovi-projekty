import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { getClientIp, rateLimit } from "@/lib/rateLimit";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export async function POST(request: NextRequest) {
  // Max 5 pokusů za 15 minut z jedné IP — brzda proti hádání hesla
  if (!rateLimit(`admin:${getClientIp(request)}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Příliš mnoho pokusů, zkus to za 15 minut." }, { status: 429 });
  }

  const expected = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SECRET;
  if (!expected || !secret) {
    return NextResponse.json({ error: "Admin není nakonfigurovaný." }, { status: 500 });
  }

  let password: unknown;
  try {
    ({ password } = await request.json());
  } catch {
    return NextResponse.json({ error: "Neplatný požadavek." }, { status: 400 });
  }

  if (typeof password !== "string" || !safeEqual(password, expected)) {
    return NextResponse.json({ error: "Špatné heslo" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("admin_token", secret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 dní
    path: "/",
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("admin_token");
  return response;
}
