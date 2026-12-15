import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isSmtpConfigured } from "@/env";
import { createAuthToken, getClientIp, getRequestOrigin } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/mailer";
import { authEmailRatelimit } from "@/lib/redis";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Format alamat email tidak valid."),
});

export async function POST(req: Request) {
  try {
    if (!db || !isSmtpConfigured()) {
      return NextResponse.json(
        { error: "Layanan email verifikasi belum siap di server." },
        { status: 503 }
      );
    }

    const body: unknown = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Email tidak valid." },
        { status: 400 }
      );
    }

    const { email } = parsed.data;
    const ip = getClientIp(req);
    if (authEmailRatelimit) {
      const rl = await authEmailRatelimit.limit(`resend:${ip}:${email}`);
      if (!rl.success) {
        return NextResponse.json(
          { error: "Terlalu sering mengirim ulang email. Tunggu beberapa menit dulu ya." },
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

    if (user && !user.emailVerifiedAt) {
      const rawToken = await createAuthToken(user.id, "EMAIL_VERIFY", 60 * 24);
      const origin = getRequestOrigin(req);
      const verifyUrl = `${origin}/api/auth/verify-email?token=${encodeURIComponent(rawToken)}`;
      await sendVerificationEmail({
        to: user.email,
        fullName: user.fullName,
        verifyUrl,
      });
    }

    return NextResponse.json({
      ok: true,
      message:
        "Jika alamat email terdaftar dan belum terverifikasi, tautan verifikasi baru sudah dikirim ke inbox kamu.",
    });
  } catch (error) {
    console.error("Error POST /api/auth/resend-verification:", error);
    return NextResponse.json(
      { error: "Gagal mengirim ulang email verifikasi." },
      { status: 500 }
    );
  }
}
