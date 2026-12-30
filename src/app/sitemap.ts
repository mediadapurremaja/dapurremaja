import { stories } from "@/lib/original";
import type { MetadataRoute } from "next";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { videos } from "@/db/schema";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const videoRows = db
    ? await db
        .select({
          youtubeId: videos.youtubeId,
          createdAt: videos.createdAt,
        })
        .from(videos)
        .orderBy(desc(videos.viewsCount), desc(videos.createdAt))
        .limit(2000)
        .catch(() => [])
    : [];

  const staticRoutes: MetadataRoute.Sitemap = [
    ...["/original", ...stories.map(s => "/original/"+s.slug)].map(path => ({
      url: SITE_URL + path, priority: 0.9
    })),
    { url: `${SITE_URL}`, lastModified: now, changeFrequency: "hourly", priority: 1.0 },
    { url: `${SITE_URL}/jelajah`, lastModified: now, changeFrequency: "hourly", priority: 0.95 },
    { url: `${SITE_URL}/tentang`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${SITE_URL}/kontak`, lastModified: now, changeFrequency: "monthly", priority: 0.65 },
    { url: `${SITE_URL}/resmi`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/pasang-iklan`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/kebijakan-privasi`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/syarat-ketentuan`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
  ];

  const videoRoutes: MetadataRoute.Sitemap = videoRows.map((v) => ({
    url: `${SITE_URL}/watch/${v.youtubeId}`,
    lastModified: v.createdAt ?? now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const seen = new Set<string>();
  return [...staticRoutes, ...videoRoutes].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
