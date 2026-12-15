import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { creatorFollows, videoBookmarks, videoLikes, videos } from "@/db/schema";
import { getClientIp, getCurrentUser } from "@/lib/auth";
import { videoInteractRatelimit } from "@/lib/redis";
import { incrementVideoShare, upsertVideoRecord } from "@/lib/video-service";
import { isValidYouTubeId, toChannelHandle } from "@/lib/youtube";

export const dynamic = "force-dynamic";

const interactSchema = z.object({
  action: z.enum(["like", "bookmark", "follow", "share"]),
  youtubeId: z.string().min(11).max(11),
  video: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      channelName: z.string().optional(),
      channelHandle: z.string().optional(),
      channelAvatar: z.string().nullable().optional(),
      category: z.string().optional(),
      tags: z.array(z.string()).optional(),
      isShort: z.boolean().optional(),
      durationText: z.string().optional(),
      thumbnailUrl: z.string().optional(),
      viewsCount: z.number().optional(),
      likesCount: z.number().optional(),
    })
    .optional(),
});

export async function POST(req: Request) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Database belum terkonfigurasi." },
        { status: 503 }
      );
    }

    if (videoInteractRatelimit) {
      const ip = getClientIp(req);
      const { success } = await videoInteractRatelimit.limit(ip);
      if (!success) {
        return NextResponse.json(
          { error: "Santai dulu, terlalu cepat kliknya!" },
          { status: 429 }
        );
      }
    }

    const body = (await req.json().catch(() => null)) as unknown;
    const parsed = interactSchema.safeParse(body);
    if (!parsed.success || !isValidYouTubeId(parsed.data.youtubeId)) {
      return NextResponse.json(
        { error: "Data interaksi tidak valid." },
        { status: 400 }
      );
    }

    const { action, youtubeId, video } = parsed.data;

    // Share can work for guests too!
    if (action === "share") {
      await upsertVideoRecord({ youtubeId, ...video });
      await incrementVideoShare(youtubeId);
      return NextResponse.json({ ok: true, action: "share" });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Masuk dengan Google dulu untuk menyukai, menyimpan, atau mengikuti kreator.", requireAuth: true },
        { status: 401 }
      );
    }

    // Ensure video metadata exists in Neon DB before interacting
    const ensured = await upsertVideoRecord({ youtubeId, ...video });

    if (action === "like") {
      const existing = await db
        .select({ id: videoLikes.id })
        .from(videoLikes)
        .where(
          and(eq(videoLikes.userId, user.id), eq(videoLikes.youtubeId, youtubeId))
        )
        .limit(1);

      if (existing[0]) {
        await db
          .delete(videoLikes)
          .where(eq(videoLikes.id, existing[0].id));
        await db
          .update(videos)
          .set({ likesCount: sql`GREATEST(0, ${videos.likesCount} - 1)` })
          .where(eq(videos.youtubeId, youtubeId));
        return NextResponse.json({ ok: true, active: false });
      }

      await db.insert(videoLikes).values({ userId: user.id, youtubeId }).onConflictDoNothing();
      await db
        .update(videos)
        .set({ likesCount: sql`${videos.likesCount} + 1` })
        .where(eq(videos.youtubeId, youtubeId));
      return NextResponse.json({ ok: true, active: true });
    }

    if (action === "bookmark") {
      const existing = await db
        .select({ id: videoBookmarks.id })
        .from(videoBookmarks)
        .where(
          and(
            eq(videoBookmarks.userId, user.id),
            eq(videoBookmarks.youtubeId, youtubeId)
          )
        )
        .limit(1);

      if (existing[0]) {
        await db
          .delete(videoBookmarks)
          .where(eq(videoBookmarks.id, existing[0].id));
        await db
          .update(videos)
          .set({ bookmarksCount: sql`GREATEST(0, ${videos.bookmarksCount} - 1)` })
          .where(eq(videos.youtubeId, youtubeId));
        return NextResponse.json({ ok: true, active: false });
      }

      await db
        .insert(videoBookmarks)
        .values({ userId: user.id, youtubeId })
        .onConflictDoNothing();
      await db
        .update(videos)
        .set({ bookmarksCount: sql`${videos.bookmarksCount} + 1` })
        .where(eq(videos.youtubeId, youtubeId));
      return NextResponse.json({ ok: true, active: true });
    }

    // action === "follow"
    const channelName =
      video?.channelName?.trim() || ensured?.channelName || "YouTube Creator";
    const channelHandle = (
      video?.channelHandle?.trim() ||
      ensured?.channelHandle ||
      toChannelHandle(channelName)
    ).toLowerCase();
    const channelAvatar = video?.channelAvatar ?? ensured?.channelAvatar ?? null;

    const existingFollow = await db
      .select({ id: creatorFollows.id })
      .from(creatorFollows)
      .where(
        and(
          eq(creatorFollows.userId, user.id),
          eq(creatorFollows.channelHandle, channelHandle)
        )
      )
      .limit(1);

    if (existingFollow[0]) {
      await db
        .delete(creatorFollows)
        .where(eq(creatorFollows.id, existingFollow[0].id));
      return NextResponse.json({ ok: true, active: false, channelHandle });
    }

    await db
      .insert(creatorFollows)
      .values({
        userId: user.id,
        channelHandle,
        channelName,
        channelAvatar,
      })
      .onConflictDoNothing();
    return NextResponse.json({ ok: true, active: true, channelHandle });
  } catch (error) {
    console.error("[api/videos/interact] error:", error);
    return NextResponse.json(
      { error: "Gagal memproses interaksi video." },
      { status: 500 }
    );
  }
}
