import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  getEntertainmentFeed,
  getVideoByYoutubeId,
} from "@/lib/video-service";
import { isValidYouTubeId } from "@/lib/youtube";
import { TikTokFeedClient } from "@/components/tiktok/TikTokFeedClient";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildVideoObjectJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

interface WatchPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: WatchPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!isValidYouTubeId(id)) {
    return { title: "Video Tidak Ditemukan", robots: { index: false, follow: false } };
  }
  const video = await getVideoByYoutubeId(id, null);
  if (!video) {
    return { title: "Tonton Video Hiburan", robots: { index: false, follow: true } };
  }
  const canonicalUrl = `${SITE_URL}/watch/${video.youtubeId}`;
  const description = `${video.title} oleh ${video.channelName} (${video.channelHandle}) — Tonton video pendek hiburan gratis di DR (Dapur Remaja — dapurremaja.id).`;

  return {
    title: video.title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "video.other",
      locale: "id_ID",
      url: canonicalUrl,
      siteName: "DR — Dapur Remaja",
      title: `${video.title} | DR — Dapur Remaja`,
      description,
      images: [
        {
          url: video.thumbnailUrl,
          width: 480,
          height: 360,
          alt: video.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${video.title} | DR — Dapur Remaja`,
      description,
      images: [video.thumbnailUrl],
    },
  };
}

export default async function WatchPage({ params }: WatchPageProps) {
  const { id } = await params;
  if (!isValidYouTubeId(id)) {
    notFound();
  }

  const user = await getCurrentUser();
  const [targetVideo, relatedFeed] = await Promise.all([
    getVideoByYoutubeId(id, user?.id ?? null),
    getEntertainmentFeed({
      category: "fyp",
      tab: "fyp",
      page: 0,
      userId: user?.id ?? null,
      excludeIds: [id],
    }),
  ]);

  if (!targetVideo) {
    notFound();
  }

  const initialVideos = [
    targetVideo,
    ...relatedFeed.filter((v) => v.youtubeId !== targetVideo.youtubeId),
  ];

  const videoJsonLd = buildVideoObjectJsonLd(targetVideo);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Beranda DR", path: "/" },
    { name: "Jelajah Video", path: "/jelajah" },
    { name: targetVideo.title, path: `/watch/${targetVideo.youtubeId}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <TikTokFeedClient
        initialVideos={initialVideos}
        initialCategory={targetVideo.category || "fyp"}
        initialTab="fyp"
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
    </>
  );
}
