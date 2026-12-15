import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama tampilan minimal 2 karakter.")
    .max(80, "Nama tampilan maksimal 80 karakter.")
    .optional(),
  avatarUrl: z
    .string()
    .url("URL avatar tidak valid.")
    .refine(
      (url) =>
        url.startsWith("https://lh3.googleusercontent.com/") ||
        url.startsWith("https://res.cloudinary.com/"),
      "URL avatar hanya boleh berasal dari Google atau Cloudinary."
    )
    .optional(),
  city: z
    .string()
    .trim()
    .max(40, "Nama kota maksimal 40 karakter.")
    .optional(),
});

export async function PATCH(req: Request) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Database belum terkonfigurasi." },
        { status: 503 }
      );
    }

    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Silakan masuk ke akun kamu terlebih dahulu." },
        { status: 401 }
      );
    }

    const body: unknown = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data profil tidak valid." },
        { status: 400 }
      );
    }

    const updates: {
      fullName?: string;
      avatarUrl?: string;
      city?: string | null;
      updatedAt: Date;
    } = { updatedAt: new Date() };

    if (parsed.data.fullName !== undefined) {
      updates.fullName = parsed.data.fullName;
    }
    if (parsed.data.avatarUrl !== undefined) {
      updates.avatarUrl = parsed.data.avatarUrl;
    }
    if (parsed.data.city !== undefined) {
      updates.city = parsed.data.city.length >= 2 ? parsed.data.city : null;
    }

    await db.update(users).set(updates).where(eq(users.id, currentUser.id));

    const refreshed = await getCurrentUser();
    return NextResponse.json({ ok: true, user: refreshed });
  } catch (error) {
    console.error("Error PATCH /api/auth/profile:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan profil." },
      { status: 500 }
    );
  }
}
