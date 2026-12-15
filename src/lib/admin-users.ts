import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { authSessions, oauthAccounts, users, videos } from "@/db/schema";

export type LoginMethod = "google" | "email";

export interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: string;
  methods: LoginMethod[];
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  sessionsTotal: number;
  activeSessions: number;
  lastDevice: string | null;
}

export interface AdminUsersStats {
  totalUsers: number;
  googleUsers: number;
  emailUsers: number;
  activeSessions: number;
  newUsers7d: number;
  totalVideos: number;
}

export interface AdminUsersData {
  stats: AdminUsersStats;
  users: AdminUserRow[];
}

function summarizeDevice(userAgent: string | null): string | null {
  if (!userAgent) return null;
  const ua = userAgent;
  const device = /iPhone|iPad|iPod/i.test(ua)
    ? "iOS"
    : /Android/i.test(ua)
      ? "Android"
      : /Windows/i.test(ua)
        ? "Windows"
        : /Mac OS X|Macintosh/i.test(ua)
          ? "macOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "Lainnya";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /OPR\/|Opera/i.test(ua)
      ? "Opera"
      : /Chrome\//i.test(ua) && !/CriOS/i.test(ua)
        ? "Chrome"
        : /CriOS/i.test(ua)
          ? "Chrome iOS"
          : /Firefox\//i.test(ua)
            ? "Firefox"
            : /Safari\//i.test(ua)
              ? "Safari"
              : null;
  return browser ? `${browser} · ${device}` : device;
}

export async function getAdminUsersData(): Promise<AdminUsersData> {
  const empty: AdminUsersData = {
    stats: {
      totalUsers: 0,
      googleUsers: 0,
      emailUsers: 0,
      activeSessions: 0,
      newUsers7d: 0,
      totalVideos: 0,
    },
    users: [],
  };
  if (!db) return empty;

  const [userRows, oauthRows, sessionRows, videoCountRows] = await Promise.all([
    db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        avatarUrl: users.avatarUrl,
        role: users.role,
        hasPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
        emailVerifiedAt: users.emailVerifiedAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(500),
    db
      .select({
        userId: oauthAccounts.userId,
        provider: oauthAccounts.provider,
      })
      .from(oauthAccounts),
    db
      .select({
        userId: authSessions.userId,
        expiresAt: authSessions.expiresAt,
        createdAt: authSessions.createdAt,
        userAgent: authSessions.userAgent,
      })
      .from(authSessions)
      .orderBy(desc(authSessions.createdAt))
      .limit(5000),
    db.select({ count: sql<number>`count(*)::int` }).from(videos),
  ]);

  const providerMap = new Map<string, Set<string>>();
  for (const row of oauthRows) {
    const set = providerMap.get(row.userId) ?? new Set<string>();
    set.add(row.provider.toLowerCase());
    providerMap.set(row.userId, set);
  }

  const sessionMap = new Map<
    string,
    { total: number; active: number; lastAt: Date | null; lastUa: string | null }
  >();
  const now = Date.now();
  for (const row of sessionRows) {
    const entry = sessionMap.get(row.userId) ?? {
      total: 0,
      active: 0,
      lastAt: null,
      lastUa: null,
    };
    entry.total += 1;
    if (row.expiresAt.getTime() > now) entry.active += 1;
    if (!entry.lastAt || row.createdAt.getTime() > entry.lastAt.getTime()) {
      entry.lastAt = row.createdAt;
      entry.lastUa = row.userAgent;
    }
    sessionMap.set(row.userId, entry);
  }

  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
  let googleUsers = 0;
  let emailUsers = 0;
  let activeSessions = 0;
  let newUsers7d = 0;

  const list: AdminUserRow[] = userRows.map((u) => {
    const providers = providerMap.get(u.id) ?? new Set<string>();
    const methods: LoginMethod[] = [];
    if (providers.has("google")) methods.push("google");
    if (u.hasPassword) methods.push("email");
    const session = sessionMap.get(u.id);

    if (methods.includes("google")) googleUsers += 1;
    if (methods.includes("email")) emailUsers += 1;
    activeSessions += session?.active ?? 0;
    if (u.createdAt.getTime() >= weekAgo) newUsers7d += 1;

    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl,
      role: u.role,
      methods,
      emailVerified: Boolean(u.emailVerifiedAt) || providers.has("google"),
      createdAt: u.createdAt.toISOString(),
      lastLoginAt: session?.lastAt ? session.lastAt.toISOString() : null,
      sessionsTotal: session?.total ?? 0,
      activeSessions: session?.active ?? 0,
      lastDevice: summarizeDevice(session?.lastUa ?? null),
    };
  });

  return {
    stats: {
      totalUsers: userRows.length,
      googleUsers,
      emailUsers,
      activeSessions,
      newUsers7d,
      totalVideos: videoCountRows[0]?.count ?? 0,
    },
    users: list,
  };
}
