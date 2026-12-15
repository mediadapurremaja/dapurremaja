import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getEntertainmentFeed } from "@/lib/video-service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const category = url.searchParams.get("category") || "fyp";
    const tabParam = url.searchParams.get("tab") || "fyp";
    const tab: "fyp" | "following" | "trending" =
      tabParam === "following" || tabParam === "trending" ? tabParam : "fyp";
    const page = Math.max(0, Number.parseInt(url.searchParams.get("page") || "0", 10) || 0);
    const excludeRaw = url.searchParams.get("exclude") || "";
    const excludeIds = excludeRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 120);

    const user = await getCurrentUser();
    const videos = await getEntertainmentFeed({
      category,
      tab,
      page,
      userId: user?.id ?? null,
      excludeIds,
    });

    return NextResponse.json({
      videos,
      nextPage: page + 1,
      hasMore: videos.length > 0,
    });
  } catch (error) {
    console.error("[api/videos/feed] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat feed video hiburan.", videos: [] },
      { status: 500 }
    );
  }
}
