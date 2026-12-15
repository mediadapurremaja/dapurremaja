import {
  createHash,
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { authSessions, authTokens, oauthAccounts, users } from "@/db/schema";
import { env } from "@/env";

const scrypt = promisify(scryptCallback);

export const SESSION_COOKIE_NAME = "dr_session";
export const OAUTH_STATE_COOKIE_NAME = "dr_google_oauth_state";
const SESSION_TTL_DAYS = 30;

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  city: string | null;
  educationStatus: string | null;
  interests: string[];
  emailVerified: boolean;
  hasPassword: boolean;
  providers: string[];
  createdAt: string;
}

export function sanitizeNextPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return null;
  }
  return trimmed.slice(0, 200);
}

function getSecretKey(): string {
  return (
    env.AUTH_SESSION_SECRET ||
    env.ADMIN_ACCESS_SECRET ||
    "dapurremaja-dev-fallback-secret-change-me"
  );
}

export function hashToken(rawToken: string): string {
  return createHmac("sha256", getSecretKey()).update(rawToken).digest("hex");
}

export function generateRandomToken(byteLength = 32): string {
  return randomBytes(byteLength).toString("base64url");
}

export function createPkcePair(): { verifier: string; challenge: string } {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string | null
): Promise<boolean> {
  if (!storedHash) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const expected = Buffer.from(hexHash, "hex");
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export function getRequestOrigin(req: Request): string {
  const configured = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  try {
    const reqUrl = new URL(req.url);
    const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const host = (forwardedHost || req.headers.get("host") || reqUrl.host).toLowerCase();
    const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();

    if (host === "dapurremaja.id" || host === "www.dapurremaja.id") {
      return "https://dapurremaja.id";
    }
    if (
      host.startsWith("localhost:") ||
      host === "localhost" ||
      host.startsWith("127.0.0.1:")
    ) {
      const proto = forwardedProto || "http";
      return `${proto}://${host}`;
    }
  } catch {
    // fallback below
  }
  return configured;
}

export function isSecureCookieContext(origin?: string): boolean {
  if (origin) {
    return origin.startsWith("https://");
  }
  return process.env.NODE_ENV === "production";
}

export async function createUserSession(
  userId: string,
  userAgent?: string | null
): Promise<{ token: string; expiresAt: Date }> {
  if (!db) {
    throw new Error("Database Neon belum terkonfigurasi.");
  }
  const token = generateRandomToken(32);
  const sessionId = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await db.insert(authSessions).values({
    id: sessionId,
    userId,
    expiresAt,
    userAgent: userAgent ? userAgent.slice(0, 240) : null,
  });

  return { token, expiresAt };
}

export async function setSessionCookie(
  token: string,
  expiresAt: Date,
  origin?: string
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieContext(origin),
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(origin?: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieContext(origin),
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  if (!db) return null;

  let rawToken: string | undefined;
  try {
    const cookieStore = await cookies();
    rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  } catch {
    return null;
  }

  if (!rawToken || rawToken.length < 20) return null;

  const sessionId = hashToken(rawToken);
  const now = new Date();

  const rows = await db
    .select({
      sessionId: authSessions.id,
      user: users,
    })
    .from(authSessions)
    .innerJoin(users, eq(authSessions.userId, users.id))
    .where(and(eq(authSessions.id, sessionId), gt(authSessions.expiresAt, now)))
    .limit(1);

  const hit = rows[0];
  if (!hit) return null;

  const linked = await db
    .select({ provider: oauthAccounts.provider })
    .from(oauthAccounts)
    .where(eq(oauthAccounts.userId, hit.user.id));

  return {
    id: hit.user.id,
    email: hit.user.email,
    fullName: hit.user.fullName,
    avatarUrl: hit.user.avatarUrl,
    city: hit.user.city ?? null,
    educationStatus: hit.user.educationStatus ?? null,
    interests: Array.isArray(hit.user.interests) ? hit.user.interests : [],
    emailVerified: Boolean(hit.user.emailVerifiedAt),
    hasPassword: Boolean(hit.user.passwordHash),
    providers: linked.map((row) => row.provider),
    createdAt: hit.user.createdAt.toISOString(),
  };
}

export async function revokeCurrentSession(origin?: string): Promise<void> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (rawToken && db) {
      const sessionId = hashToken(rawToken);
      await db.delete(authSessions).where(eq(authSessions.id, sessionId));
    }
  } finally {
    await clearSessionCookie(origin);
  }
}

export async function createAuthToken(
  userId: string,
  type: "EMAIL_VERIFY" | "PASSWORD_RESET",
  ttlMinutes: number
): Promise<string> {
  if (!db) {
    throw new Error("Database Neon belum terkonfigurasi.");
  }

  // Mark existing unused tokens of the same type as used so only the newest link is active
  await db
    .update(authTokens)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(authTokens.userId, userId),
        eq(authTokens.type, type),
        isNull(authTokens.usedAt)
      )
    );

  const rawToken = generateRandomToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  await db.insert(authTokens).values({
    userId,
    type,
    tokenHash,
    expiresAt,
  });

  return rawToken;
}

export async function consumeAuthToken(
  rawToken: string,
  type: "EMAIL_VERIFY" | "PASSWORD_RESET"
): Promise<{ userId: string } | null> {
  if (!db || !rawToken || rawToken.length < 20) return null;
  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const updated = await db
    .update(authTokens)
    .set({ usedAt: now })
    .where(
      and(
        eq(authTokens.tokenHash, tokenHash),
        eq(authTokens.type, type),
        isNull(authTokens.usedAt),
        gt(authTokens.expiresAt, now)
      )
    )
    .returning({ userId: authTokens.userId });

  return updated[0] ?? null;
}
