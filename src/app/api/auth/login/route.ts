import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { oauthAccounts, users } from "@/db/schema";
import {
  createUserSession,
  getClientIp,
  getRequestOrigin,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { authRatelimit } from "@/lib/redis";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format alamat email tidak valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export async function POST(req: Request) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Database akun belum terhubung di server." },
        { status: 503 }
      );
    }

    const ip = getClientIp(req);
    if (authRatelimit) {
      const rl = await authRatelimit.limit(`login:${ip}`);
      if (!rl.success) {
        return NextResponse.json(
          { error: "Terlalu banyak percobaan masuk. Tunggu beberapa menit sebelum mencoba lagi." },
          { status: 429 }
        );
      }
    }

    const body: unknown = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Email atau kata sandi tidak valid." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    const user = rows[0];

    if (!user) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        {
          error:
            "Akun ini terdaftar menggunakan Google. Silakan klik 'Masuk dengan Google' atau atur kata sandi lewat menu 'Lupa sandi?'.",
        },
        { status: 400 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    if (!user.emailVerifiedAt) {
      return NextResponse.json(
        {
          error:
            "Alamat email kamu belum diverifikasi. Cek inbox email kamu atau kirim ulang tautan verifikasi.",
          needsVerification: true,
          email: user.email,
        },
        { status: 403 }
      );
    }

    const origin = getRequestOrigin(req);
    const session = await createUserSession(
      user.id,
      req.headers.get("user-agent")
    );
    await setSessionCookie(session.token, session.expiresAt, origin);

    const linked = await db
      .select({ provider: oauthAccounts.provider })
      .from(oauthAccounts)
      .where(eq(oauthAccounts.userId, user.id));

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        city: user.city ?? null,
        educationStatus: user.educationStatus ?? null,
        interests: Array.isArray(user.interests) ? user.interests : [],
        emailVerified: true,
        hasPassword: true,
        providers: linked.map((row) => row.provider),
        createdAt: user.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error POST /api/auth/login:", error);
    return NextResponse.json(
      { error: "Gagal memproses login. Coba beberapa saat lagi." },
      { status: 500 }
    );
  }
}
