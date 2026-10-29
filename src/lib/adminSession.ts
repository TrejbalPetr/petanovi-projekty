import { cookies } from "next/headers";
import { timingSafeEqual } from "crypto";

/** True, pokud má návštěvník platnou admin cookie (přihlášení přes /admin-login). */
export async function isAdmin(): Promise<boolean> {
  const secret = process.env.ADMIN_SECRET;
  const token = (await cookies()).get("admin_token")?.value;
  if (!secret || !token) return false;

  const a = Buffer.from(token);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
