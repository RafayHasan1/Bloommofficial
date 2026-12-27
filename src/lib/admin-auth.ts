import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "bloom_admin";

// The fallback is public in the repo, so it is only allowed during local development.
function secret(): string | null {
  if (process.env.ADMIN_SECRET) return process.env.ADMIN_SECRET;
  return process.env.NODE_ENV === "production" ? null : "bloom-dev-secret";
}

export function adminToken(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  const key = secret();
  if (!pw || !key) return null; // admin disabled until both are set
  return createHmac("sha256", key).update(pw).digest("hex");
}

export function passwordMatches(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  const key = secret();
  if (!pw || !key) return false;
  const a = createHmac("sha256", key).update(input).digest();
  const b = createHmac("sha256", key).update(pw).digest();
  return timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  const expected = adminToken();
  if (!expected) return false;
  const jar = await cookies();
  const got = jar.get(ADMIN_COOKIE)?.value;
  if (!got || got.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}
