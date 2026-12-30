import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getEntertainmentFeed } from "@/lib/video-service";
import { TikTokFeedClient } from "@/components/tiktok/TikTokFeedClient";
import { SITE_URL, buildItemListJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute:
      "DR — Dapur Remaja (dapurremaja.id) | Hiburan Video Pendek & YouTube Shorts",
  },
  description:
    "Situs resmi DR (Dapur Remaja — dapurremaja.id). Nonton video pendek & YouTube Shorts komedi, musik, gaming, kuliner, anime, dan konten viral nonstop bergaya TikTok.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "DR — Dapur Remaja",
    title: "DR — Dapur Remaja | Hiburan Video Pendek & Shorts Nonstop",
    description:
      "Swipe & tonton jutaan video pendek, komedi, musik, gaming, kuliner, dan anime di DR (Dapur Remaja — dapurremaja.id).",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "DR — Dapur Remaja (dapurremaja.id)",
      },
    ],
  },
};

interface HomePageProps {
  searchParams: Promise<{ cat?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const initialCategory = params.cat || "fyp";

  const initialVideos = await getEntertainmentFeed({
    category: initialCategory,
    tab: "fyp",
    page: 0,
    userId: user?.id ?? null,
  });

  const videoListJsonLd = buildItemListJsonLd(
    "Video Hiburan Populer DR — Dapur Remaja",
    initialVideos.slice(0, 12).map((v) => ({
      name: v.title,
      path: `/watch/${v.youtubeId}`,
    }))
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoListJsonLd).replace(/</g, "\\u003c") }}
      />
      {/* Semantic crawlable brand & hub links for Search Engines & Screen Readers */}
      <div className="sr-only">
        <h1>DR — Dapur Remaja (dapurremaja.id): Hiburan Video Pendek &amp; YouTube Shorts Indonesia</h1>
        <p>
          Selamat datang di DR (Dapur Remaja — dapurremaja.id), jendela hiburan
          video pendek YouTube Shorts nonstop untuk generasi muda Indonesia.
        </p>
        <nav aria-label="Peta Navigasi Dapur Remaja">
          <Link href="/jelajah">Jelajah Video YouTube DR</Link>
          <Link href="/original">DR Original</Link>
          <Link href="/tentang">Tentang Dapur Remaja</Link>
          <Link href="/resmi">Portal Resmi DR</Link>
          {initialVideos.slice(0, 12).map((v) => (
            <Link key={v.youtubeId} href={`/watch/${v.youtubeId}`}>
              {v.title} — {v.channelName}
            </Link>
          ))}
        </nav>
      </div>
      <TikTokFeedClient
        initialVideos={initialVideos}
        initialCategory={initialCategory}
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
