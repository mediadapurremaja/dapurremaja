import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { upsertVideoRecord } from "@/lib/video-service";
import { extractYouTubeId, fetchYouTubeOEmbed } from "@/lib/youtube";

export const dynamic = "force-dynamic";

const submitSchema = z.object({
  url: z.string().trim().min(5, "Masukkan link atau ID video YouTube."),
  category: z.string().trim().default("fyp"),
  caption: z.string().trim().max(240).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Masuk dengan Google dulu untuk membagikan video ke feed.", requireAuth: true },
        { status: 401 }
      );
    }

    const raw = (await req.json().catch(() => null)) as unknown;
    const parsed = submitSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Link YouTube tidak valid." },
        { status: 400 }
      );
    }

    const youtubeId = extractYouTubeId(parsed.data.url);
    if (!youtubeId) {
      return NextResponse.json(
        { error: "Format link YouTube tidak dikenali. Contoh: https://youtube.com/shorts/... atau https://youtu.be/..." },
        { status: 400 }
      );
    }

    const oembed = await fetchYouTubeOEmbed(youtubeId);
    if (!oembed) {
      return NextResponse.json(
        { error: "Video YouTube tidak ditemukan atau tidak mengizinkan embed." },
        { status: 404 }
      );
    }

    const isShort = parsed.data.url.toLowerCase().includes("/shorts/");
    const saved = await upsertVideoRecord({
      youtubeId,
      title: parsed.data.caption || oembed.title,
      description: oembed.title,
      channelName: oembed.channelName,
      channelHandle: oembed.channelHandle,
      category: parsed.data.category,
      isShort,
      thumbnailUrl: oembed.thumbnailUrl,
      submittedByUserId: user.id,
      tags: ["fyp", parsed.data.category, "pilihanwarga"],
    });

    return NextResponse.json({
      ok: true,
      video: saved,
    });
  } catch (error) {
    console.error("[api/videos/submit] error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan video YouTube." },
      { status: 500 }
    );
  }
}
