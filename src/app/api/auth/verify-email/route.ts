import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  consumeAuthToken,
  createUserSession,
  getRequestOrigin,
  setSessionCookie,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const origin = getRequestOrigin(req);
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";

  if (!db || !token) {
    return NextResponse.redirect(`${origin}/profil?auth_error=invalid_verify_link`);
  }

  try {
    const consumed = await consumeAuthToken(token, "EMAIL_VERIFY");
    if (!consumed) {
      return NextResponse.redirect(`${origin}/profil?auth_error=expired_verify_link`);
    }

    await db
      .update(users)
      .set({
        emailVerifiedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, consumed.userId));

    const session = await createUserSession(
      consumed.userId,
      req.headers.get("user-agent")
    );
    await setSessionCookie(session.token, session.expiresAt, origin);

    return NextResponse.redirect(`${origin}/profil?verified=1`);
  } catch (error) {
    console.error("Error GET /api/auth/verify-email:", error);
    return NextResponse.redirect(`${origin}/profil?auth_error=verify_failed`);
  }
}
