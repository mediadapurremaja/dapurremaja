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
  title: "Jelajah Video Panjang, Podcast & Shorts",
  description:
    "Cari video panjang, podcast, YouTube Shorts, komedi, musik, gaming, kuliner, dan anime favorit langsung di DR (Dapur Remaja — dapurremaja.id).",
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
    : await searchEntertainmentVideos({ query: "musik live Indonesia podcast kreator", shortsOnly: false, userId: user?.id ?? null }).catch(() => []);
  const displayVideos = initialQuery || initialVideos.length ? initialVideos : await getEntertainmentFeed({
        category: "fyp",
        tab: "fyp",
        page: 0,
        userId: user?.id ?? null,
      });

  const itemListJsonLd = buildItemListJsonLd(
    initialQuery
      ? `Hasil Pencarian "${initialQuery}" — DR Dapur Remaja`
      : "Jelajah Video Populer — DR Dapur Remaja",
    displayVideos.slice(0, 12).map((v) => ({
      name: v.title,
      path: `/watch/${v.youtubeId}`,
    }))
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd).replace(/</g, "\\u003c") }}
      />
      <ExploreSearchClient
        initialQuery={initialQuery}
        initialVideos={displayVideos}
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
