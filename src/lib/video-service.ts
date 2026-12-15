import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  creatorFollows,
  users,
  videoBookmarks,
  videoComments,
  videoLikes,
  videos,
} from "@/db/schema";
import {
  fetchYouTubeOEmbed,
  getCategoryMeta,
  isPlaceholderYouTubeChannel,
  resolveRealYouTubeChannel,
  searchYouTubeVideos,
  toChannelHandle,
  type YouTubeVideoItem,
} from "@/lib/youtube";

export interface VideoCommentItem {
  id: number;
  youtubeId: string;
  body: string;
  likesCount: number;
  createdAt: string;
  author: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
}

export interface UserEntertainmentSummary {
  stats: {
    likesCount: number;
    bookmarksCount: number;
    followingCount: number;
    submittedCount: number;
  };
  likedVideos: YouTubeVideoItem[];
  bookmarkedVideos: YouTubeVideoItem[];
  submittedVideos: YouTubeVideoItem[];
  followingCreators: Array<{
    channelHandle: string;
    channelName: string;
    channelAvatar: string | null;
    followedAt: string;
  }>;
}

function mapVideoRecordToItem(
  row: typeof videos.$inferSelect
): YouTubeVideoItem {
  return {
    youtubeId: row.youtubeId,
    title: row.title,
    description: row.description,
    channelName: row.channelName,
    channelHandle: row.channelHandle,
    channelAvatar: row.channelAvatar,
    category: row.category,
    tags: Array.isArray(row.tags) ? row.tags : [],
    isShort: row.isShort,
    durationText: row.durationText,
    thumbnailUrl: row.thumbnailUrl,
    viewsCount: row.viewsCount,
    likesCount: row.likesCount,
    commentsCount: row.commentsCount,
    bookmarksCount: row.bookmarksCount,
    sharesCount: row.sharesCount,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function enrichVideosWithDbAndUser(
  items: YouTubeVideoItem[],
  userId: string | null
): Promise<YouTubeVideoItem[]> {
  if (!db || items.length === 0) return items;

  const ids = [...new Set(items.map((v) => v.youtubeId))];

  const [dbVideos, userLikes, userBookmarks] = await Promise.all([
    db.select().from(videos).where(inArray(videos.youtubeId, ids)),
    userId
      ? db
          .select({ youtubeId: videoLikes.youtubeId })
          .from(videoLikes)
          .where(
            and(
              eq(videoLikes.userId, userId),
              inArray(videoLikes.youtubeId, ids)
            )
          )
      : Promise.resolve([]),
    userId
      ? db
          .select({ youtubeId: videoBookmarks.youtubeId })
          .from(videoBookmarks)
          .where(
            and(
              eq(videoBookmarks.userId, userId),
              inArray(videoBookmarks.youtubeId, ids)
            )
          )
      : Promise.resolve([]),
  ]);

  const dbMap = new Map(dbVideos.map((v) => [v.youtubeId, v]));

  // Merge DB channel metadata first, then resolve real YouTube owner info for any placeholder/missing avatar
  const mergedItems = items.map((item) => {
    const dbRow = dbMap.get(item.youtubeId);
    const hasRealDbOwner =
      dbRow &&
      !isPlaceholderYouTubeChannel(
        dbRow.channelName,
        dbRow.channelHandle,
        dbRow.channelAvatar
      );
    return {
      ...item,
      channelName: hasRealDbOwner ? dbRow.channelName : item.channelName,
      channelHandle: hasRealDbOwner ? dbRow.channelHandle : item.channelHandle,
      channelAvatar: dbRow?.channelAvatar || item.channelAvatar,
    };
  });

  // Resolve real YouTube uploader name, @handle & real profile photo (up to 8 per batch in parallel)
  const needsOwner = mergedItems
    .filter((v) =>
      isPlaceholderYouTubeChannel(v.channelName, v.channelHandle, v.channelAvatar)
    )
    .slice(0, 8);

  const resolvedOwnerMap = new Map<
    string,
    { channelName: string; channelHandle: string; channelAvatar: string | null }
  >();

  if (needsOwner.length > 0) {
    const resolveAllPromise = Promise.allSettled(
      needsOwner.map(async (v) => ({
        youtubeId: v.youtubeId,
        info: await resolveRealYouTubeChannel(v.youtubeId),
      }))
    );

    // Always persist resolved channel owners in the background even if SSR races ahead
    void resolveAllPromise.then((list) => {
      if (!db) return;
      const dbUpdates: Promise<unknown>[] = [];
      for (const r of list) {
        if (r.status === "fulfilled" && r.value.info) {
          const { youtubeId, info } = r.value;
          if (dbMap.has(youtubeId)) {
            dbUpdates.push(
              db
                .update(videos)
                .set({
                  channelName: info.channelName.slice(0, 120),
                  channelHandle: info.channelHandle.slice(0, 80).toLowerCase(),
                  channelAvatar: info.channelAvatar,
                })
                .where(eq(videos.youtubeId, youtubeId))
            );
          }
        }
      }
      if (dbUpdates.length > 0) {
        void Promise.allSettled(dbUpdates);
      }
    });

    // Cap SSR wait to 300ms so slow external YouTube lookups never stall route transitions
    const resolvedList = await Promise.race([
      resolveAllPromise,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 300)),
    ]);

    if (resolvedList) {
      for (const r of resolvedList) {
        if (r.status === "fulfilled" && r.value.info) {
          resolvedOwnerMap.set(r.value.youtubeId, r.value.info);
        }
      }
    }
  }

  const withRealOwners = mergedItems.map((item) => {
    const resolved = resolvedOwnerMap.get(item.youtubeId);
    if (!resolved) return item;
    return {
      ...item,
      channelName: resolved.channelName,
      channelHandle: resolved.channelHandle,
      channelAvatar: resolved.channelAvatar || item.channelAvatar,
    };
  });

  // Query user follows using the resolved real channel handles
  const handles = [
    ...new Set(withRealOwners.map((v) => v.channelHandle.toLowerCase())),
  ];
  const userFollows =
    userId && handles.length > 0
      ? await db
          .select({ channelHandle: creatorFollows.channelHandle })
          .from(creatorFollows)
          .where(
            and(
              eq(creatorFollows.userId, userId),
              inArray(creatorFollows.channelHandle, handles)
            )
          )
      : [];

  const likedSet = new Set(userLikes.map((l) => l.youtubeId));
  const bookmarkedSet = new Set(userBookmarks.map((b) => b.youtubeId));
  const followedSet = new Set(
    userFollows.map((f) => f.channelHandle.toLowerCase())
  );

  return withRealOwners.map((item) => {
    const dbRow = dbMap.get(item.youtubeId);
    return {
      ...item,
      likesCount: dbRow ? Math.max(dbRow.likesCount, item.likesCount) : item.likesCount,
      commentsCount: dbRow ? dbRow.commentsCount : item.commentsCount,
      bookmarksCount: dbRow
        ? Math.max(dbRow.bookmarksCount, item.bookmarksCount)
        : item.bookmarksCount,
      sharesCount: dbRow ? Math.max(dbRow.sharesCount, item.sharesCount) : item.sharesCount,
      viewsCount: dbRow ? Math.max(dbRow.viewsCount, item.viewsCount) : item.viewsCount,
      isLiked: likedSet.has(item.youtubeId),
      isBookmarked: bookmarkedSet.has(item.youtubeId),
      isFollowing: followedSet.has(item.channelHandle.toLowerCase()),
    };
  });
}

export async function upsertVideoRecord(
  video: Partial<YouTubeVideoItem> & { youtubeId: string; submittedByUserId?: string | null }
): Promise<YouTubeVideoItem | null> {
  if (!db) return null;

  const existing = await db
    .select()
    .from(videos)
    .where(eq(videos.youtubeId, video.youtubeId))
    .limit(1);

  if (existing[0]) {
    return mapVideoRecordToItem(existing[0]);
  }

  let title = video.title?.trim() || "";
  let channelName = video.channelName?.trim() || "";
  let channelHandle = video.channelHandle?.trim() || "";
  let channelAvatar = video.channelAvatar ?? null;
  let thumbnailUrl =
    video.thumbnailUrl ||
    `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`;

  if (
    !title ||
    isPlaceholderYouTubeChannel(channelName, channelHandle, channelAvatar)
  ) {
    const [oembed, realOwner] = await Promise.all([
      !title || !channelName ? fetchYouTubeOEmbed(video.youtubeId) : null,
      resolveRealYouTubeChannel(video.youtubeId),
    ]);
    if (oembed) {
      title = title || oembed.title;
      channelName = channelName || oembed.channelName;
      thumbnailUrl = oembed.thumbnailUrl || thumbnailUrl;
    }
    if (realOwner) {
      channelName = realOwner.channelName;
      channelHandle = realOwner.channelHandle;
      channelAvatar = realOwner.channelAvatar || channelAvatar;
    }
  }

  title = title || "Video Hiburan YouTube";
  channelName = channelName || "YouTube Creator";
  channelHandle = channelHandle || toChannelHandle(channelName);

  const inserted = await db
    .insert(videos)
    .values({
      youtubeId: video.youtubeId,
      title: title.slice(0, 220),
      description: (video.description || title).slice(0, 600),
      channelName: channelName.slice(0, 120),
      channelHandle: channelHandle.slice(0, 80).toLowerCase(),
      channelAvatar,
      category: video.category || "fyp",
      tags: Array.isArray(video.tags) && video.tags.length > 0 ? video.tags.slice(0, 6) : ["fyp", "dapurremaja"],
      isShort: video.isShort ?? true,
      durationText: video.durationText || "0:55",
      thumbnailUrl,
      viewsCount: video.viewsCount ?? 1500,
      likesCount: video.likesCount ?? 120,
      commentsCount: video.commentsCount ?? 0,
      bookmarksCount: video.bookmarksCount ?? 15,
      sharesCount: video.sharesCount ?? 8,
      submittedByUserId: video.submittedByUserId ?? null,
    })
    .onConflictDoNothing({ target: videos.youtubeId })
    .returning();

  if (inserted[0]) {
    return mapVideoRecordToItem(inserted[0]);
  }

  const refetched = await db
    .select()
    .from(videos)
    .where(eq(videos.youtubeId, video.youtubeId))
    .limit(1);
  return refetched[0] ? mapVideoRecordToItem(refetched[0]) : null;
}

export async function getEntertainmentFeed(options: {
  category?: string;
  tab?: "fyp" | "following" | "trending";
  page?: number;
  userId?: string | null;
  excludeIds?: string[];
}): Promise<YouTubeVideoItem[]> {
  const {
    category = "fyp",
    tab = "fyp",
    page = 0,
    userId = null,
    excludeIds = [],
  } = options;

  const excludeSet = new Set(excludeIds);
  const collected: YouTubeVideoItem[] = [];
  const seen = new Set<string>(excludeSet);

  const pushUnique = (list: YouTubeVideoItem[]) => {
    for (const item of list) {
      if (!seen.has(item.youtubeId)) {
        seen.add(item.youtubeId);
        collected.push(item);
      }
    }
  };

  // 1. If "following" tab & user is logged in, prioritize videos from followed creators
  if (tab === "following" && userId && db) {
    const follows = await db
      .select()
      .from(creatorFollows)
      .where(eq(creatorFollows.userId, userId))
      .orderBy(desc(creatorFollows.createdAt))
      .limit(8);

    if (follows.length > 0) {
      const target = follows[page % follows.length]!;
      const creatorResults = await searchYouTubeVideos(
        `${target.channelName} shorts`,
        { shortsOnly: true, category: "fyp", limit: 12 }
      );
      pushUnique(creatorResults);
    }
  }

  // 2. Pull rich multi-niche curated videos stored in Neon DB (varied order for addictive discovery!)
  if (db) {
    try {
      const dbRows =
        category === "fyp"
          ? await db
              .select()
              .from(videos)
              .orderBy(sql`RANDOM()`)
              .limit(14)
          : await db
              .select()
              .from(videos)
              .where(eq(videos.category, category))
              .orderBy(sql`RANDOM()`)
              .limit(14);

      pushUnique(dbRows.map(mapVideoRecordToItem));
    } catch {
      // table might not exist yet in cold dev start
    }
  }

  // 3. Top up with live YouTube discovery if needed (and persist fresh videos into Neon DB!)
  if (collected.length < 14) {
    const catMeta = getCategoryMeta(category);
    const queryIndex = page % catMeta.queries.length;
    const primaryQuery = catMeta.queries[queryIndex]!;
    const liveVideos = await searchYouTubeVideos(primaryQuery, {
      shortsOnly: true,
      category: catMeta.id,
      limit: 16,
    });
    pushUnique(liveVideos);

    // Background-persist discovered videos so Neon DB grows richer automatically
    if (db && liveVideos.length > 0) {
      const toStore = liveVideos.slice(0, 8);
      void Promise.allSettled(
        toStore.map((v) =>
          db!
            .insert(videos)
            .values({
              youtubeId: v.youtubeId,
              title: v.title.slice(0, 220),
              description: (v.description || v.title).slice(0, 600),
              channelName: v.channelName.slice(0, 120),
              channelHandle: v.channelHandle.slice(0, 80).toLowerCase(),
              channelAvatar: v.channelAvatar,
              category: v.category || category,
              tags: v.tags.slice(0, 6),
              isShort: v.isShort,
              durationText: v.durationText,
              thumbnailUrl: v.thumbnailUrl,
              viewsCount: v.viewsCount,
              likesCount: v.likesCount,
              commentsCount: 0,
              bookmarksCount: v.bookmarksCount,
              sharesCount: v.sharesCount,
            })
            .onConflictDoNothing({ target: videos.youtubeId })
        )
      );
    }
  }

  // Interleave shorts first so the vertical experience feels snappy immediately
  const sorted = [...collected].sort((a, b) => {
    if (a.isShort !== b.isShort) return a.isShort ? -1 : 1;
    return 0;
  });

  return enrichVideosWithDbAndUser(sorted.slice(0, 18), userId);
}

export async function searchEntertainmentVideos(options: {
  query: string;
  shortsOnly?: boolean;
  category?: string;
  userId?: string | null;
}): Promise<YouTubeVideoItem[]> {
  const { query, shortsOnly = false, category = "fyp", userId = null } = options;
  const results = await searchYouTubeVideos(query, {
    shortsOnly,
    category,
    limit: 24,
  });
  return enrichVideosWithDbAndUser(results, userId);
}

export async function getVideoByYoutubeId(
  youtubeId: string,
  userId: string | null
): Promise<YouTubeVideoItem | null> {
  if (db) {
    const existing = await db
      .select()
      .from(videos)
      .where(eq(videos.youtubeId, youtubeId))
      .limit(1);
    if (existing[0]) {
      const enriched = await enrichVideosWithDbAndUser(
        [mapVideoRecordToItem(existing[0])],
        userId
      );
      return enriched[0] ?? null;
    }
  }

  const oembed = await fetchYouTubeOEmbed(youtubeId);
  if (!oembed) return null;

  const fallback: YouTubeVideoItem = {
    youtubeId: oembed.youtubeId,
    title: oembed.title,
    description: oembed.title,
    channelName: oembed.channelName,
    channelHandle: oembed.channelHandle,
    channelAvatar: null,
    category: "fyp",
    tags: ["fyp", "dapurremaja"],
    isShort: true,
    durationText: "0:55",
    thumbnailUrl: oembed.thumbnailUrl,
    viewsCount: 14200,
    likesCount: 840,
    commentsCount: 0,
    bookmarksCount: 64,
    sharesCount: 28,
  };
  const enriched = await enrichVideosWithDbAndUser([fallback], userId);
  return enriched[0] ?? fallback;
}

export async function getVideoComments(
  youtubeId: string
): Promise<VideoCommentItem[]> {
  if (!db) return [];
  const rows = await db
    .select({
      id: videoComments.id,
      youtubeId: videoComments.youtubeId,
      body: videoComments.body,
      likesCount: videoComments.likesCount,
      createdAt: videoComments.createdAt,
      authorId: users.id,
      authorName: users.fullName,
      authorAvatar: users.avatarUrl,
    })
    .from(videoComments)
    .innerJoin(users, eq(videoComments.userId, users.id))
    .where(eq(videoComments.youtubeId, youtubeId))
    .orderBy(desc(videoComments.createdAt))
    .limit(50);

  return rows.map((r) => ({
    id: r.id,
    youtubeId: r.youtubeId,
    body: r.body,
    likesCount: r.likesCount,
    createdAt: r.createdAt.toISOString(),
    author: {
      id: r.authorId,
      fullName: r.authorName,
      avatarUrl: r.authorAvatar,
    },
  }));
}

export async function getUserEntertainmentProfile(
  userId: string
): Promise<UserEntertainmentSummary> {
  if (!db) {
    return {
      stats: { likesCount: 0, bookmarksCount: 0, followingCount: 0, submittedCount: 0 },
      likedVideos: [],
      bookmarkedVideos: [],
      submittedVideos: [],
      followingCreators: [],
    };
  }

  const [likedRows, bookmarkedRows, submittedRows, followRows] = await Promise.all([
    db
      .select({ video: videos })
      .from(videoLikes)
      .innerJoin(videos, eq(videoLikes.youtubeId, videos.youtubeId))
      .where(eq(videoLikes.userId, userId))
      .orderBy(desc(videoLikes.createdAt))
      .limit(36),
    db
      .select({ video: videos })
      .from(videoBookmarks)
      .innerJoin(videos, eq(videoBookmarks.youtubeId, videos.youtubeId))
      .where(eq(videoBookmarks.userId, userId))
      .orderBy(desc(videoBookmarks.createdAt))
      .limit(36),
    db
      .select()
      .from(videos)
      .where(eq(videos.submittedByUserId, userId))
      .orderBy(desc(videos.createdAt))
      .limit(36),
    db
      .select()
      .from(creatorFollows)
      .where(eq(creatorFollows.userId, userId))
      .orderBy(desc(creatorFollows.createdAt))
      .limit(50),
  ]);

  const likedVideos = likedRows.map((r) => ({
    ...mapVideoRecordToItem(r.video),
    isLiked: true,
  }));
  const bookmarkedVideos = bookmarkedRows.map((r) => ({
    ...mapVideoRecordToItem(r.video),
    isBookmarked: true,
  }));
  const submittedVideos = submittedRows.map(mapVideoRecordToItem);

  return {
    stats: {
      likesCount: likedVideos.length,
      bookmarksCount: bookmarkedVideos.length,
      followingCount: followRows.length,
      submittedCount: submittedVideos.length,
    },
    likedVideos,
    bookmarkedVideos,
    submittedVideos,
    followingCreators: followRows.map((f) => ({
      channelHandle: f.channelHandle,
      channelName: f.channelName,
      channelAvatar: f.channelAvatar,
      followedAt: f.createdAt.toISOString(),
    })),
  };
}

export async function incrementVideoShare(youtubeId: string): Promise<void> {
  if (!db) return;
  await db
    .update(videos)
    .set({ sharesCount: sql`${videos.sharesCount} + 1` })
    .where(eq(videos.youtubeId, youtubeId));
}
