import type { NextRequest } from "next/server";

// Jednoduchý in-memory rate limiter (fixed window).
// Na Vercelu žije v rámci jedné instance funkce — nezastaví distribuovaný útok,
// ale spolehlivě přibrzdí běžné boty a hádání hesla.

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

/** Vrací true, pokud je požadavek povolen. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();

  // Úklid prošlých záznamů, ať mapa neroste donekonečna
  if (buckets.size > 1000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count++;
  return true;
}
