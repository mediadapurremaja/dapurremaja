import { neon } from "@neondatabase/serverless";
import { VIDEO_CATEGORIES, searchYouTubeVideos } from "../lib/youtube";

/**
 * Multi-Niche YouTube Video Seeder for DR (Dapur Remaja).
 * Fetches real, active YouTube Shorts across all 12+ entertainment niches
 * and inserts them idempotently into Neon PostgreSQL `videos` table.
 */
async function seedVideos() {
  const dbUrl = (
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.DATABASE_URL ||
    ""
  ).trim();

  if (!dbUrl || !dbUrl.startsWith("postgres")) {
    console.error("[seed-videos] DATABASE_URL not configured.");
    process.exit(1);
  }

  const sql = neon(dbUrl);
  let totalInserted = 0;
  const perCategoryStats: Record<string, number> = {};

  for (const cat of VIDEO_CATEGORIES) {
    let catCount = 0;
    // Fetch 2 distinct queries per niche for rich variety
    const queries = cat.queries.slice(0, 2);
    for (const q of queries) {
      const items = await searchYouTubeVideos(q, {
        shortsOnly: true,
        category: cat.id,
        limit: 14,
      });

      for (const v of items) {
        try {
          const res = await sql`
            INSERT INTO videos (
              youtube_id, title, description, channel_name, channel_handle,
              channel_avatar, category, tags, is_short, duration_text,
              thumbnail_url, views_count, likes_count, comments_count,
              bookmarks_count, shares_count
            )
            VALUES (
              ${v.youtubeId},
              ${v.title.slice(0, 220)},
              ${(v.description || v.title).slice(0, 600)},
              ${v.channelName.slice(0, 120)},
              ${v.channelHandle.slice(0, 80).toLowerCase()},
              ${v.channelAvatar},
              ${cat.id},
              ${JSON.stringify(v.tags.slice(0, 6))}::jsonb,
              ${v.isShort},
              ${v.durationText},
              ${v.thumbnailUrl},
              ${v.viewsCount},
              ${v.likesCount},
              ${0},
              ${v.bookmarksCount},
              ${v.sharesCount}
            )
            ON CONFLICT (youtube_id) DO NOTHING
            RETURNING id
          `;
          if (res.length > 0) {
            totalInserted++;
            catCount++;
          }
        } catch {
          // skip individual row error
        }
      }
    }
    perCategoryStats[cat.id] = catCount;
    console.log(`[seed-videos] Niche "${cat.label}" (+${catCount} new videos)`);
  }

  const countRes = await sql`SELECT count(*)::int AS total FROM videos`;
  const totalInDb = (countRes[0] as { total?: number } | undefined)?.total ?? 0;

  console.log(
    `[seed-videos] Done! Inserted ${totalInserted} new videos. Total videos stored in Neon DB: ${totalInDb}`
  );
  console.log("[seed-videos] Breakdown:", perCategoryStats);
}

seedVideos().catch((err) => {
  console.error("[seed-videos] Failed:", err);
  process.exit(1);
});
