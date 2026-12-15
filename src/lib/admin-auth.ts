import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { env, isAdminSecretConfigured } from "@/env";

export const ADMIN_COOKIE_NAME = "dr_admin_session";
const SESSION_PAYLOAD = "dapurremaja-admin-v1";

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function createAdminSessionToken(): string | null {
  if (!isAdminSecretConfigured() || !env.ADMIN_ACCESS_SECRET) return null;
  return createHmac("sha256", env.ADMIN_ACCESS_SECRET)
    .update(SESSION_PAYLOAD)
    .digest("hex");
}

export function verifyAdminSecretInput(input: string): boolean {
  if (!isAdminSecretConfigured() || !env.ADMIN_ACCESS_SECRET) return false;
  return safeCompare(input.trim(), env.ADMIN_ACCESS_SECRET.trim());
}

export async function isAdminRequestAuthorized(
  req?: Request
): Promise<boolean> {
  if (!isAdminSecretConfigured() || !env.ADMIN_ACCESS_SECRET) return false;

  // 1. Cek header Authorization: Bearer <ADMIN_ACCESS_SECRET>
  if (req) {
    const authHeader = req.headers.get("authorization") ?? "";
    if (authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();
      if (safeCompare(token, env.ADMIN_ACCESS_SECRET.trim())) {
        return true;
      }
    }
  }

  // 2. Cek signed HttpOnly cookie
  const expected = createAdminSessionToken();
  if (!expected) return false;

  try {
    const cookieStore = await cookies();
    const current = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!current) return false;
    return safeCompare(current, expected);
  } catch {
    return false;
  }
}
