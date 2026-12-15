import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isGoogleOAuthConfigured, isSmtpConfigured } from "@/env";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return NextResponse.json({
      authenticated: Boolean(user),
      user,
      capabilities: {
        googleOAuth: isGoogleOAuthConfigured(),
        emailAuth: isSmtpConfigured(),
      },
    });
  } catch (error) {
    console.error("Error GET /api/auth/session:", error);
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 500 }
    );
  }
}
