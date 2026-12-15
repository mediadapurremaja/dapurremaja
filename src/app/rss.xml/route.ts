import { desc } from "drizzle-orm";
import { db } from "@/db";
import { videos } from "@/db/schema";

const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://dapurremaja.id"
).replace(/\/+$/, "");

export const revalidate = 900;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const rows = db
    ? await db
        .select({
          youtubeId: videos.youtubeId,
          title: videos.title,
          description: videos.description,
          channelName: videos.channelName,
          category: videos.category,
          thumbnailUrl: videos.thumbnailUrl,
          createdAt: videos.createdAt,
        })
        .from(videos)
        .orderBy(desc(videos.createdAt))
        .limit(60)
        .catch(() => [])
    : [];

  const itemsXml = rows
    .map((item) => {
      const fullUrl = `${SITE_URL}/watch/${item.youtubeId}`;
      return `    <item>
      <title>${escapeXml(`${item.title} — ${item.channelName}`)}</title>
      <link>${fullUrl}</link>
      <guid isPermaLink="true">${fullUrl}</guid>
      <pubDate>${item.createdAt.toUTCString()}</pubDate>
      <category>${escapeXml(item.category)}</category>
      <description>${escapeXml(item.description || item.title)}</description>
      <media:content url="${escapeXml(item.thumbnailUrl)}" medium="image" />
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>DR — Dapur Remaja | Hiburan Video Pendek &amp; YouTube Shorts</title>
    <link>${SITE_URL}</link>
    <description>Hiburan video pendek &amp; YouTube Shorts nonstop: komedi, musik, gaming, kuliner, anime, dan konten viral Indonesia.</description>
    <language>id-ID</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
    },
  });
}
