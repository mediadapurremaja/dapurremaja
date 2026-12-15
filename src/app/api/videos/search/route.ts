import { NextResponse } from "next/server";
import { getClientIp, getCurrentUser } from "@/lib/auth";
import { videoSearchRatelimit } from "@/lib/redis";
import { searchEntertainmentVideos } from "@/lib/video-service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    if (videoSearchRatelimit) {
      const ip = getClientIp(req);
      const { success } = await videoSearchRatelimit.limit(ip);
      if (!success) {
        return NextResponse.json(
          { error: "Terlalu banyak pencarian. Tunggu sebentar ya!", videos: [] },
          { status: 429 }
        );
      }
    }

    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim();
    const shortsOnly = url.searchParams.get("shorts") === "1";
    const category = url.searchParams.get("category") || "fyp";

    if (!q) {
      return NextResponse.json({ videos: [], query: "" });
    }

    const user = await getCurrentUser();
    const videos = await searchEntertainmentVideos({
      query: q,
      shortsOnly,
      category,
      userId: user?.id ?? null,
    });

    return NextResponse.json({
      query: q,
      shortsOnly,
      videos,
    });
  } catch (error) {
    console.error("[api/videos/search] error:", error);
    return NextResponse.json(
      { error: "Pencarian video YouTube sedang sibuk.", videos: [] },
      { status: 500 }
    );
  }
}
