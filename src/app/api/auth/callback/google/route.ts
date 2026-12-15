import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { oauthAccounts, users } from "@/db/schema";
import { env, isGoogleOAuthConfigured } from "@/env";
import {
  OAUTH_STATE_COOKIE_NAME,
  createUserSession,
  getRequestOrigin,
  sanitizeNextPath,
  setSessionCookie,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

const oauthStateCookieSchema = z.object({
  state: z.string().min(10),
  verifier: z.string().min(20),
  redirectUri: z.string().url(),
  nextPath: z.string().nullable().optional(),
});

const googleTokenSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().optional(),
});

const googleUserInfoSchema = z.object({
  sub: z.string().min(1),
  email: z.string().email(),
  email_verified: z.union([z.boolean(), z.string()]).optional(),
  name: z.string().optional().nullable(),
  given_name: z.string().optional().nullable(),
  picture: z.string().optional().nullable(),
});

export async function GET(req: Request) {
  const origin = getRequestOrigin(req);
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(OAUTH_STATE_COOKIE_NAME)?.value;

  // Always clear state cookie immediately
  cookieStore.set(OAUTH_STATE_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    path: "/",
    maxAge: 0,
  });

  if (oauthError) {
    return NextResponse.redirect(
      `${origin}/profil?auth_error=${encodeURIComponent(
        oauthError === "access_denied" ? "google_cancelled" : "google_oauth_error"
      )}`
    );
  }

  if (
    !db ||
    !isGoogleOAuthConfigured() ||
    !env.GOOGLE_CLIENT_ID ||
    !env.GOOGLE_CLIENT_SECRET ||
    !code ||
    !state ||
    !rawCookie
  ) {
    return NextResponse.redirect(`${origin}/profil?auth_error=google_invalid_state`);
  }

  let parsedCookie: z.infer<typeof oauthStateCookieSchema>;
  try {
    parsedCookie = oauthStateCookieSchema.parse(JSON.parse(rawCookie));
  } catch {
    return NextResponse.redirect(`${origin}/profil?auth_error=google_invalid_state`);
  }

  if (parsedCookie.state !== state) {
    return NextResponse.redirect(`${origin}/profil?auth_error=google_state_mismatch`);
  }

  try {
    // 1. Exchange authorization code + PKCE verifier for access token
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: parsedCookie.redirectUri,
        grant_type: "authorization_code",
        code_verifier: parsedCookie.verifier,
      }),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error("Google token exchange failed:", tokenRes.status, errText);
      return NextResponse.redirect(`${origin}/profil?auth_error=google_token_failed`);
    }

    const tokenJson: unknown = await tokenRes.json();
    const tokenData = googleTokenSchema.parse(tokenJson);

    // 2. Fetch verified user profile from Google OpenID UserInfo endpoint
    const userInfoRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
        cache: "no-store",
      }
    );

    if (!userInfoRes.ok) {
      console.error("Google userinfo failed:", userInfoRes.status);
      return NextResponse.redirect(`${origin}/profil?auth_error=google_profile_failed`);
    }

    const userInfoJson: unknown = await userInfoRes.json();
    const profile = googleUserInfoSchema.parse(userInfoJson);
    const normalizedEmail = profile.email.trim().toLowerCase();
    const displayName =
      profile.name?.trim() ||
      profile.given_name?.trim() ||
      normalizedEmail.split("@")[0] ||
      "Pejuang Dapur Remaja";
    const googleAvatar =
      profile.picture && profile.picture.startsWith("https://")
        ? profile.picture
        : null;
    const isGoogleVerified =
      profile.email_verified !== false && profile.email_verified !== "false";

    // 3. Upsert / auto-register user in Neon Postgres (works identically whether clicked from Masuk or Daftar)
    const existingOauth = await db
      .select({ userId: oauthAccounts.userId })
      .from(oauthAccounts)
      .where(
        and(
          eq(oauthAccounts.provider, "google"),
          eq(oauthAccounts.providerAccountId, profile.sub)
        )
      )
      .limit(1);

    let userId: string;
    let isNewAccount = false;
    const now = new Date();

    if (existingOauth[0]) {
      userId = existingOauth[0].userId;
      const currentRows = await db
        .select({ avatarUrl: users.avatarUrl })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
      await db
        .update(users)
        .set({
          emailVerifiedAt: now,
          avatarUrl: currentRows[0]?.avatarUrl ?? googleAvatar,
          updatedAt: now,
        })
        .where(eq(users.id, userId));
    } else {
      const existingUserRows = await db
        .select({
          id: users.id,
          emailVerifiedAt: users.emailVerifiedAt,
          avatarUrl: users.avatarUrl,
        })
        .from(users)
        .where(eq(users.email, normalizedEmail))
        .limit(1);
      const existingUser = existingUserRows[0];

      if (existingUser) {
        userId = existingUser.id;
        await db
          .update(users)
          .set({
            emailVerifiedAt: existingUser.emailVerifiedAt ?? now,
            avatarUrl: existingUser.avatarUrl ?? googleAvatar,
            updatedAt: now,
          })
          .where(eq(users.id, userId));
      } else {
        // Auto-register brand new user transparently even when coming from "Masuk"
        userId = randomUUID();
        isNewAccount = true;
        await db.insert(users).values({
          id: userId,
          email: normalizedEmail,
          fullName: displayName,
          avatarUrl: googleAvatar,
          interests: [],
          passwordHash: null,
          emailVerifiedAt: isGoogleVerified ? now : null,
          role: "USER",
        });
      }

      await db
        .insert(oauthAccounts)
        .values({
          userId,
          provider: "google",
          providerAccountId: profile.sub,
        })
        .onConflictDoNothing();
    }

    // 4. Create session & set HttpOnly cookie
    const session = await createUserSession(
      userId,
      req.headers.get("user-agent")
    );
    await setSessionCookie(session.token, session.expiresAt, origin);

    const safeNext = sanitizeNextPath(parsedCookie.nextPath);
    if (safeNext && safeNext !== "/profil") {
      return NextResponse.redirect(`${origin}${safeNext}`);
    }

    const suffix = isNewAccount ? "auth=google&new_user=1" : "auth=google";
    return NextResponse.redirect(`${origin}/profil?${suffix}`);
  } catch (error) {
    console.error("Error GET /api/auth/callback/google:", error);
    return NextResponse.redirect(`${origin}/profil?auth_error=google_callback_error`);
  }
}
