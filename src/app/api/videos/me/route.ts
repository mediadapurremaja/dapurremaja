import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserEntertainmentProfile } from "@/lib/video-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ authenticated: false, summary: null }, { status: 401 });
    }
    const summary = await getUserEntertainmentProfile(user.id);
    return NextResponse.json({ authenticated: true, user, summary });
  } catch (error) {
    console.error("[api/videos/me] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat aktivitas akun." },
      { status: 500 }
    );
  }
}
