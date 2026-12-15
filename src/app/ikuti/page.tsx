import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getEntertainmentFeed } from "@/lib/video-service";
import { TikTokFeedClient } from "@/components/tiktok/TikTokFeedClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mengikuti — Kreator Favoritmu",
  description:
    "Tonton video terbaru dari kreator YouTube favorit yang kamu ikuti di Dapur Remaja.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function IkutiPage() {
  const user = await getCurrentUser();
  const initialVideos = await getEntertainmentFeed({
    category: "fyp",
    tab: "following",
    page: 0,
    userId: user?.id ?? null,
  });

  return (
    <TikTokFeedClient
      initialVideos={initialVideos}
      initialCategory="fyp"
      initialTab="following"
      initialUser={
        user
          ? {
              id: user.id,
              fullName: user.fullName,
              email: user.email,
              avatarUrl: user.avatarUrl,
            }
          : null
      }
    />
  );
}
