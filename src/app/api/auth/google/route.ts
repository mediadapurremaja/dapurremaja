import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { env, isGoogleOAuthConfigured } from "@/env";
import {
  OAUTH_STATE_COOKIE_NAME,
  createPkcePair,
  generateRandomToken,
  getRequestOrigin,
  isSecureCookieContext,
  sanitizeNextPath,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const reqUrl = new URL(req.url);

  // Never generate or overwrite OAuth state cookies on Next.js RSC/router prefetch requests
  if (
    req.headers.get("rsc") === "1" ||
    req.headers.get("next-router-prefetch") === "1" ||
    reqUrl.searchParams.has("_rsc")
  ) {
    return new NextResponse(null, { status: 204 });
  }

  const origin = getRequestOrigin(req);

  if (!isGoogleOAuthConfigured() || !env.GOOGLE_CLIENT_ID) {
    return NextResponse.redirect(`${origin}/profil?auth_error=google_not_configured`);
  }

  const state = generateRandomToken(24);
  const { verifier, challenge } = createPkcePair();
  const redirectUri = `${origin}/api/auth/callback/google`;
  const nextPath = sanitizeNextPath(reqUrl.searchParams.get("next"));

  const cookieStore = await cookies();
  cookieStore.set(
    OAUTH_STATE_COOKIE_NAME,
    JSON.stringify({ state, verifier, redirectUri, nextPath }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookieContext(origin),
      path: "/",
      maxAge: 60 * 10, // 10 minutes
    }
  );

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("code_challenge", challenge);
  googleAuthUrl.searchParams.set("code_challenge_method", "S256");
  googleAuthUrl.searchParams.set("prompt", "select_account");

  return NextResponse.redirect(googleAuthUrl.toString());
}
