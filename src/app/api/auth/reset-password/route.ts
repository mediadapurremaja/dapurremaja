import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { authSessions, users } from "@/db/schema";
import {
  consumeAuthToken,
  createUserSession,
  getClientIp,
  getRequestOrigin,
  hashPassword,
  setSessionCookie,
} from "@/lib/auth";
import { authRatelimit } from "@/lib/redis";

const resetSchema = z.object({
  token: z.string().min(20, "Token reset tidak valid."),
  password: z
    .string()
    .min(8, "Kata sandi baru minimal 8 karakter.")
    .max(128, "Kata sandi maksimal 128 karakter.")
    .refine(
      (val) => /[a-zA-Z]/.test(val) && /\d/.test(val),
      "Kata sandi baru wajib mengombinasikan huruf dan angka."
    ),
});

export async function POST(req: Request) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Database akun belum terhubung." },
        { status: 503 }
      );
    }

    const ip = getClientIp(req);
    if (authRatelimit) {
      const rl = await authRatelimit.limit(`reset:${ip}`);
      if (!rl.success) {
        return NextResponse.json(
          { error: "Terlalu banyak percobaan. Tunggu beberapa menit lagi." },
          { status: 429 }
        );
      }
    }

    const body: unknown = await req.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data reset tidak valid." },
        { status: 400 }
      );
    }

    const consumed = await consumeAuthToken(parsed.data.token, "PASSWORD_RESET");
    if (!consumed) {
      return NextResponse.json(
        { error: "Tautan reset kata sandi tidak valid atau sudah kedaluwarsa. Minta tautan baru." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const now = new Date();

    await db
      .update(users)
      .set({
        passwordHash,
        emailVerifiedAt: now,
        updatedAt: now,
      })
      .where(eq(users.id, consumed.userId));

    // Invalidate all previous sessions for security
    await db.delete(authSessions).where(eq(authSessions.userId, consumed.userId));

    const origin = getRequestOrigin(req);
    const session = await createUserSession(
      consumed.userId,
      req.headers.get("user-agent")
    );
    await setSessionCookie(session.token, session.expiresAt, origin);

    return NextResponse.json({
      ok: true,
      message: "Kata sandi berhasil diperbarui dan kamu sudah masuk ke akunmu.",
    });
  } catch (error) {
    console.error("Error POST /api/auth/reset-password:", error);
    return NextResponse.json(
      { error: "Gagal mengatur ulang kata sandi." },
      { status: 500 }
    );
  }
}
