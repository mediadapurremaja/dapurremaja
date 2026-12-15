import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://dapurremaja.id"
).replace(/\/+$/, "");

export const SITE_NAME = "Dapur Remaja";
export const SITE_LOGO_PNG = `${SITE_URL}/icon-512.png`;

export function toAbsoluteUrl(urlOrPath: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) {
    return urlOrPath;
  }
  const normalized = urlOrPath.startsWith("/") ? urlOrPath : `/${urlOrPath}`;
  return `${SITE_URL}${normalized}`;
}

export const DEFAULT_ADSENSE_CLIENT = "ca-pub-8271695638446759";

export function getAdSenseClient(): string | null {
  const raw = (
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT || DEFAULT_ADSENSE_CLIENT
  ).trim();
  if (!raw) return null;
  if (/^ca-pub-\d{10,20}$/.test(raw)) return raw;
  if (/^pub-\d{10,20}$/.test(raw)) return `ca-${raw}`;
  return null;
}

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  image?: {
    url: string;
    width?: number;
    height?: number;
    alt?: string;
  };
  keywords?: string[];
  type?: "website" | "article";
  noIndex?: boolean;
}): Metadata {
  const canonicalUrl =
    params.path === "/" ? SITE_URL : toAbsoluteUrl(params.path);
  const ogImageUrl = params.image
    ? toAbsoluteUrl(params.image.url)
    : `${SITE_URL}/opengraph-image`;

  return {
    title: params.title,
    description: params.description,
    ...(params.keywords ? { keywords: params.keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "id-ID": canonicalUrl,
        "x-default": canonicalUrl,
      },
    },
    openGraph: {
      type: params.type ?? "website",
      locale: "id_ID",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: `${params.title} | ${SITE_NAME}`,
      description: params.description,
      images: [
        {
          url: ogImageUrl,
          width: params.image?.width ?? 1200,
          height: params.image?.height ?? 630,
          alt: params.image?.alt ?? `${params.title} — ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${params.title} | ${SITE_NAME}`,
      description: params.description,
      images: [ogImageUrl],
    },
    ...(params.noIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    legalName: "PT Media Dapur Remaja",
    alternateName: [
      "DR",
      "DR TV",
      "dapurremaja.id",
      "Dapur Remaja",
      "Dapur Remaja Indonesia",
    ],
    url: SITE_URL,
    email: "mediadapurremaja@gmail.com",
    logo: {
      "@type": "ImageObject",
      url: SITE_LOGO_PNG,
      width: 512,
      height: 512,
    },
    image: SITE_LOGO_PNG,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Depok",
      addressRegion: "Jawa Barat",
      addressCountry: "ID",
    },
    sameAs: ["https://radiodrfm.com", "https://dapurremaja.net.id"],
    publishingPrinciples: `${SITE_URL}/tentang`,
    knowsAbout: [
      "Hiburan Video Pendek dan YouTube Shorts Indonesia",
      "Video Viral FYP Indonesia",
      "Komedi, Musik, Gaming, Kuliner, Anime & Travel",
      "Kreator YouTube Indonesia",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: "mediadapurremaja@gmail.com",
      areaServed: "ID",
      availableLanguage: ["Indonesian"],
      url: `${SITE_URL}/kontak`,
    },
    description:
      "DR (Dapur Remaja — dapurremaja.id) adalah platform hiburan video pendek & YouTube Shorts nonstop bergaya TikTok untuk pelajar, mahasiswa, dan generasi muda Indonesia.",
  };
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "DR — Dapur Remaja",
    alternateName: [
      "DR",
      "DR TV",
      "Dapur Remaja",
      "dapurremaja.id",
      "Dapur Remaja Indonesia",
    ],
    url: SITE_URL,
    inLanguage: "id-ID",
    description:
      "Situs resmi DR (Dapur Remaja — dapurremaja.id): hiburan video pendek & YouTube Shorts nonstop — komedi, musik, gaming, kuliner, anime, dan konten viral Indonesia.",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/jelajah?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildVideoObjectJsonLd(video: {
  youtubeId: string;
  title: string;
  description: string;
  channelName: string;
  thumbnailUrl: string;
  viewsCount: number;
  likesCount: number;
  createdAt?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description:
      video.description ||
      `${video.title} — ${video.channelName} di DR (Dapur Remaja).`,
    thumbnailUrl: [video.thumbnailUrl],
    uploadDate: video.createdAt || new Date().toISOString(),
    embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
    contentUrl: `${SITE_URL}/watch/${video.youtubeId}`,
    inLanguage: "id-ID",
    author: {
      "@type": "Person",
      name: video.channelName,
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    interactionStatistic: [
      {
        "@type": "InteractionCounter",
        interactionType: { "@type": "WatchAction" },
        userInteractionCount: video.viewsCount,
      },
      {
        "@type": "InteractionCounter",
        interactionType: { "@type": "LikeAction" },
        userInteractionCount: video.likesCount,
      },
    ],
  };
}

export function buildItemListJsonLd(
  name: string,
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      url: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? SITE_URL : toAbsoluteUrl(item.path),
    })),
  };
}
