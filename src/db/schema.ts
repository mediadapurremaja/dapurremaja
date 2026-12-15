import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    fullName: text("full_name").notNull(),
    avatarUrl: text("avatar_url"),
    city: text("city"),
    educationStatus: text("education_status"),
    interests: jsonb("interests").$type<string[]>().notNull().default([]),
    passwordHash: text("password_hash"),
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
    role: text("role").notNull().default("USER"), // 'USER' | 'ADMIN'
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("users_email_idx").on(table.email)]
);

export const oauthAccounts = pgTable(
  "oauth_accounts",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(), // 'google'
    providerAccountId: text("provider_account_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("oauth_provider_account_uidx").on(
      table.provider,
      table.providerAccountId
    ),
    index("oauth_user_idx").on(table.userId),
  ]
);

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: text("id").primaryKey(), // SHA-256 hash of session token
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("auth_sessions_user_idx").on(table.userId),
    index("auth_sessions_expires_idx").on(table.expiresAt),
  ]
);

export const authTokens = pgTable(
  "auth_tokens",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(), // 'EMAIL_VERIFY' | 'PASSWORD_RESET'
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("auth_tokens_user_idx").on(table.userId),
    index("auth_tokens_hash_idx").on(table.tokenHash),
  ]
);

export const videos = pgTable(
  "videos",
  {
    id: serial("id").primaryKey(),
    youtubeId: text("youtube_id").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    channelName: text("channel_name").notNull(),
    channelHandle: text("channel_handle").notNull(),
    channelAvatar: text("channel_avatar"),
    category: text("category").notNull().default("fyp"),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    isShort: boolean("is_short").notNull().default(true),
    durationText: text("duration_text").notNull().default("0:60"),
    thumbnailUrl: text("thumbnail_url").notNull(),
    viewsCount: integer("views_count").notNull().default(0),
    likesCount: integer("likes_count").notNull().default(0),
    commentsCount: integer("comments_count").notNull().default(0),
    bookmarksCount: integer("bookmarks_count").notNull().default(0),
    sharesCount: integer("shares_count").notNull().default(0),
    submittedByUserId: text("submitted_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("videos_youtube_id_uidx").on(table.youtubeId),
    index("videos_category_created_idx").on(table.category, table.createdAt),
    index("videos_likes_idx").on(table.likesCount),
  ]
);

export const videoLikes = pgTable(
  "video_likes",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    youtubeId: text("youtube_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("video_likes_user_yt_uidx").on(table.userId, table.youtubeId),
    index("video_likes_user_idx").on(table.userId, table.createdAt),
    index("video_likes_yt_idx").on(table.youtubeId),
  ]
);

export const videoBookmarks = pgTable(
  "video_bookmarks",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    youtubeId: text("youtube_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("video_bookmarks_user_yt_uidx").on(table.userId, table.youtubeId),
    index("video_bookmarks_user_idx").on(table.userId, table.createdAt),
  ]
);

export const videoComments = pgTable(
  "video_comments",
  {
    id: serial("id").primaryKey(),
    youtubeId: text("youtube_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    likesCount: integer("likes_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("video_comments_yt_created_idx").on(table.youtubeId, table.createdAt),
    index("video_comments_user_idx").on(table.userId),
  ]
);

export const creatorFollows = pgTable(
  "creator_follows",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    channelHandle: text("channel_handle").notNull(),
    channelName: text("channel_name").notNull(),
    channelAvatar: text("channel_avatar"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("creator_follows_user_handle_uidx").on(
      table.userId,
      table.channelHandle
    ),
    index("creator_follows_user_idx").on(table.userId, table.createdAt),
  ]
);

export type UserRecord = typeof users.$inferSelect;
export type AuthSessionRecord = typeof authSessions.$inferSelect;
export type VideoRecord = typeof videos.$inferSelect;
export type VideoCommentRecord = typeof videoComments.$inferSelect;
export type CreatorFollowRecord = typeof creatorFollows.$inferSelect;
