import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminSecretConfigured } from "@/env";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isAdminRequestAuthorized,
  verifyAdminSecretInput,
} from "@/lib/admin-auth";

const loginSchema = z.object({
  secret: z.string().min(8).max(256),
});

export async function GET(req: Request) {
  const authenticated = await isAdminRequestAuthorized(req);
  return NextResponse.json({
    authenticated,
    configured: isAdminSecretConfigured(),
  });
}

export async function POST(req: Request) {
  if (!isAdminSecretConfigured()) {
    return NextResponse.json(
      { error: "ADMIN_ACCESS_SECRET belum diatur di server." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success || !verifyAdminSecretInput(parsed.data.secret)) {
    return NextResponse.json(
      { error: "Kunci akses admin tidak sesuai." },
      { status: 401 }
    );
  }

  const token = createAdminSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Gagal membuat sesi admin." },
      { status: 500 }
    );
  }

  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
