import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import {
  getEntertainmentFeed,
  searchEntertainmentVideos,
} from "@/lib/video-service";
import { ExploreSearchClient } from "@/components/tiktok/ExploreSearchClient";
import { buildItemListJsonLd, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Jelajah & Cari Video Hiburan YouTube Shorts",
  description:
    "Cari jutaan video hiburan, YouTube Shorts, komedi, musik, gaming, kuliner, dan anime favorit langsung di DR (Dapur Remaja — dapurremaja.id).",
  path: "/jelajah",
  keywords: [
    "jelajah video DR",
    "cari video dapur remaja",
    "youtube shorts indonesia",
    "video viral fyp",
  ],
});

interface JelajahPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function JelajahPage({ searchParams }: JelajahPageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const initialQuery = (params.q || "").trim();

  const initialVideos = initialQuery
    ? await searchEntertainmentVideos({
        query: initialQuery,
        shortsOnly: false,
        userId: user?.id ?? null,
      })
    : await getEntertainmentFeed({
        category: "fyp",
        tab: "fyp",
        page: 0,
        userId: user?.id ?? null,
      });

  const itemListJsonLd = buildItemListJsonLd(
    initialQuery
      ? `Hasil Pencarian "${initialQuery}" — DR Dapur Remaja`
      : "Jelajah Video Populer — DR Dapur Remaja",
    initialVideos.slice(0, 12).map((v) => ({
      name: v.title,
      path: `/watch/${v.youtubeId}`,
    }))
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <ExploreSearchClient
        initialQuery={initialQuery}
        initialVideos={initialVideos}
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
