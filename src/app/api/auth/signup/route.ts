import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isSmtpConfigured } from "@/env";
import {
  createAuthToken,
  getClientIp,
  getRequestOrigin,
  hashPassword,
} from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/mailer";
import { authEmailRatelimit, authRatelimit } from "@/lib/redis";

const signupSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(80, "Nama lengkap maksimal 80 karakter."),
  email: z.string().trim().toLowerCase().email("Format alamat email tidak valid."),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(128, "Kata sandi maksimal 128 karakter.")
    .refine(
      (val) => /[a-zA-Z]/.test(val) && /\d/.test(val),
      "Kata sandi wajib mengombinasikan huruf dan angka."
    ),
});

export async function POST(req: Request) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Database akun belum terhubung di server." },
        { status: 503 }
      );
    }
    if (!isSmtpConfigured()) {
      return NextResponse.json(
        { error: "Layanan email verifikasi SMTP sedang dalam konfigurasi." },
        { status: 503 }
      );
    }

    const ip = getClientIp(req);
    if (authRatelimit) {
      const rl = await authRatelimit.limit(`signup:${ip}`);
      if (!rl.success) {
        return NextResponse.json(
          { error: "Terlalu banyak percobaan pendaftaran. Coba lagi beberapa menit lagi." },
          { status: 429 }
        );
      }
    }

    const body: unknown = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const { fullName, email, password } = parsed.data;

    if (authEmailRatelimit) {
      const emailRl = await authEmailRatelimit.limit(`verify:${email}`);
      if (!emailRl.success) {
        return NextResponse.json(
          { error: "Email verifikasi baru saja dikirim. Cek inbox/spam atau tunggu beberapa menit." },
          { status: 429 }
        );
      }
    }

    const existingRows = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    const existing = existingRows[0];

    const passwordHash = await hashPassword(password);
    let userId: string;

    if (existing) {
      if (existing.emailVerifiedAt) {
        return NextResponse.json(
          {
            error: existing.passwordHash
              ? "Email ini sudah terdaftar. Silakan langsung masuk dengan Email atau Google."
              : "Email ini sudah terdaftar menggunakan akun Google. Silakan masuk dengan Google atau klik 'Lupa sandi?' untuk menambahkan kata sandi.",
          },
          { status: 409 }
        );
      }
      // Unverified account re-signup: refresh password & name and resend verification email
      userId = existing.id;
      await db
        .update(users)
        .set({
          fullName,
          passwordHash,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
    } else {
      userId = randomUUID();
      await db.insert(users).values({
        id: userId,
        email,
        fullName,
        passwordHash,
        emailVerifiedAt: null,
        role: "USER",
      });
    }

    const rawToken = await createAuthToken(userId, "EMAIL_VERIFY", 60 * 24);
    const origin = getRequestOrigin(req);
    const verifyUrl = `${origin}/api/auth/verify-email?token=${encodeURIComponent(rawToken)}`;

    await sendVerificationEmail({
      to: email,
      fullName,
      verifyUrl,
    });

    return NextResponse.json(
      {
        ok: true,
        requiresVerification: true,
        email,
        message: `Tautan verifikasi sudah dikirim ke ${email}. Buka inbox atau folder Spam/Promosi untuk mengaktifkan akunmu.`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error POST /api/auth/signup:", error);
    return NextResponse.json(
      { error: "Gagal memproses pendaftaran akun. Coba beberapa saat lagi." },
      { status: 500 }
    );
  }
}
