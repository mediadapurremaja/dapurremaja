import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isSmtpConfigured } from "@/env";
import { createAuthToken, getClientIp, getRequestOrigin } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { authEmailRatelimit } from "@/lib/redis";

const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format alamat email tidak valid."),
});

export async function POST(req: Request) {
  try {
    if (!db || !isSmtpConfigured()) {
      return NextResponse.json(
        { error: "Layanan reset kata sandi SMTP belum siap di server." },
        { status: 503 }
      );
    }

    const body: unknown = await req.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Alamat email tidak valid." },
        { status: 400 }
      );
    }

    const { email } = parsed.data;
    const ip = getClientIp(req);
    if (authEmailRatelimit) {
      const rl = await authEmailRatelimit.limit(`forgot:${ip}:${email}`);
      if (!rl.success) {
        return NextResponse.json(
          { error: "Terlalu banyak permintaan reset kata sandi. Tunggu beberapa menit lagi." },
          { status: 429 }
        );
      }
    }

    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    const user = rows[0];

    if (user) {
      const rawToken = await createAuthToken(user.id, "PASSWORD_RESET", 60);
      const origin = getRequestOrigin(req);
      const resetUrl = `${origin}/profil?reset_token=${encodeURIComponent(rawToken)}`;

      await sendPasswordResetEmail({
        to: user.email,
        fullName: user.fullName,
        resetUrl,
      });
    }

    return NextResponse.json({
      ok: true,
      message:
        "Jika alamat email tersebut terdaftar, tautan reset kata sandi sudah dikirim ke inbox kamu (berlaku 60 menit).",
    });
  } catch (error) {
    console.error("Error POST /api/auth/forgot-password:", error);
    return NextResponse.json(
      { error: "Gagal mengirim email reset kata sandi." },
      { status: 500 }
    );
  }
}
