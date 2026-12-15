import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { videoComments, videos } from "@/db/schema";
import { getClientIp, getCurrentUser } from "@/lib/auth";
import { videoInteractRatelimit } from "@/lib/redis";
import { getVideoComments, upsertVideoRecord } from "@/lib/video-service";
import { isValidYouTubeId } from "@/lib/youtube";

export const dynamic = "force-dynamic";

const commentSchema = z.object({
  body: z.string().trim().min(1, "Komentar tidak boleh kosong").max(400),
  video: z
    .object({
      title: z.string().optional(),
      channelName: z.string().optional(),
      channelHandle: z.string().optional(),
      channelAvatar: z.string().nullable().optional(),
      category: z.string().optional(),
      thumbnailUrl: z.string().optional(),
    })
    .optional(),
});

interface RouteContext {
  params: Promise<{ youtubeId: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  const { youtubeId } = await context.params;
  if (!isValidYouTubeId(youtubeId)) {
    return NextResponse.json({ comments: [] }, { status: 400 });
  }
  try {
    const comments = await getVideoComments(youtubeId);
    return NextResponse.json({ comments });
  } catch (error) {
    console.error("[api/videos/comments GET] error:", error);
    return NextResponse.json({ comments: [] }, { status: 500 });
  }
}

export async function POST(req: Request, context: RouteContext) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Database belum terkonfigurasi." },
        { status: 503 }
      );
    }

    const { youtubeId } = await context.params;
    if (!isValidYouTubeId(youtubeId)) {
      return NextResponse.json({ error: "ID video tidak valid." }, { status: 400 });
    }

    if (videoInteractRatelimit) {
      const ip = getClientIp(req);
      const { success } = await videoInteractRatelimit.limit(ip);
      if (!success) {
        return NextResponse.json(
          { error: "Terlalu cepat mengirim komentar. Tunggu sebentar ya!" },
          { status: 429 }
        );
      }
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Masuk dengan Google dulu untuk ikut berkomentar.", requireAuth: true },
        { status: 401 }
      );
    }

    const raw = (await req.json().catch(() => null)) as unknown;
    const parsed = commentSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Komentar tidak valid." },
        { status: 400 }
      );
    }

    await upsertVideoRecord({ youtubeId, ...parsed.data.video });

    const [inserted] = await db
      .insert(videoComments)
      .values({
        youtubeId,
        userId: user.id,
        body: parsed.data.body,
      })
      .returning();

    await db
      .update(videos)
      .set({ commentsCount: sql`${videos.commentsCount} + 1` })
      .where(eq(videos.youtubeId, youtubeId));

    return NextResponse.json({
      comment: {
        id: inserted!.id,
        youtubeId: inserted!.youtubeId,
        body: inserted!.body,
        likesCount: inserted!.likesCount,
        createdAt: inserted!.createdAt.toISOString(),
        author: {
          id: user.id,
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
        },
      },
    });
  } catch (error) {
    console.error("[api/videos/comments POST] error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim komentar." },
      { status: 500 }
    );
  }
}
