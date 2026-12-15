import { neon } from "@neondatabase/serverless";

/**
 * Idempotent schema synchronizer executed before `next build`.
 * Only creates/updates tables used by the entertainment app
 * (auth + YouTube-style video feed). Legacy portal tables in existing
 * databases are left untouched (unused, non-destructive).
 */
async function ensureSchema() {
  const dbUrl = (
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.DATABASE_URL ||
    ""
  ).trim();

  if (!dbUrl || !dbUrl.startsWith("postgres")) {
    console.log("[ensure-schema] DATABASE_URL not set, skipping schema sync.");
    return;
  }

  const sql = neon(dbUrl);
  console.log("[ensure-schema] Synchronizing Neon schema...");

  // 1. Auth tables (users, Google OAuth, sessions, tokens)
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id text PRIMARY KEY NOT NULL,
      email text NOT NULL UNIQUE,
      full_name text NOT NULL,
      avatar_url text,
      city text,
      education_status text,
      interests jsonb NOT NULL DEFAULT '[]'::jsonb,
      password_hash text,
      email_verified_at timestamp with time zone,
      role text NOT NULL DEFAULT 'USER',
      created_at timestamp with time zone DEFAULT now() NOT NULL,
      updated_at timestamp with time zone DEFAULT now() NOT NULL
    )
  `;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS city text`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS education_status text`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS interests jsonb NOT NULL DEFAULT '[]'::jsonb`;
  await sql`CREATE INDEX IF NOT EXISTS users_email_idx ON users (email)`;

  await sql`
    CREATE TABLE IF NOT EXISTS oauth_accounts (
      id serial PRIMARY KEY NOT NULL,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      provider text NOT NULL,
      provider_account_id text NOT NULL,
      created_at timestamp with time zone DEFAULT now() NOT NULL
    )
  `;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS oauth_provider_account_uidx ON oauth_accounts (provider, provider_account_id)`;
  await sql`CREATE INDEX IF NOT EXISTS oauth_user_idx ON oauth_accounts (user_id)`;

  await sql`
    CREATE TABLE IF NOT EXISTS auth_sessions (
      id text PRIMARY KEY NOT NULL,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at timestamp with time zone NOT NULL,
      user_agent text,
      created_at timestamp with time zone DEFAULT now() NOT NULL
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS auth_sessions_user_idx ON auth_sessions (user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS auth_sessions_expires_idx ON auth_sessions (expires_at)`;

  await sql`
    CREATE TABLE IF NOT EXISTS auth_tokens (
      id serial PRIMARY KEY NOT NULL,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type text NOT NULL,
      token_hash text NOT NULL UNIQUE,
      expires_at timestamp with time zone NOT NULL,
      used_at timestamp with time zone,
      created_at timestamp with time zone DEFAULT now() NOT NULL
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS auth_tokens_user_idx ON auth_tokens (user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS auth_tokens_hash_idx ON auth_tokens (token_hash)`;

  // 2. Entertainment video tables (TikTok-style feed)
  await sql`
    CREATE TABLE IF NOT EXISTS videos (
      id serial PRIMARY KEY NOT NULL,
      youtube_id text NOT NULL UNIQUE,
      title text NOT NULL,
      description text NOT NULL DEFAULT '',
      channel_name text NOT NULL,
      channel_handle text NOT NULL,
      channel_avatar text,
      category text NOT NULL DEFAULT 'fyp',
      tags jsonb NOT NULL DEFAULT '[]'::jsonb,
      is_short boolean NOT NULL DEFAULT true,
      duration_text text NOT NULL DEFAULT '0:60',
      thumbnail_url text NOT NULL,
      views_count integer NOT NULL DEFAULT 0,
      likes_count integer NOT NULL DEFAULT 0,
      comments_count integer NOT NULL DEFAULT 0,
      bookmarks_count integer NOT NULL DEFAULT 0,
      shares_count integer NOT NULL DEFAULT 0,
      submitted_by_user_id text REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamp with time zone DEFAULT now() NOT NULL
    )
  `;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS videos_youtube_id_uidx ON videos (youtube_id)`;
  await sql`CREATE INDEX IF NOT EXISTS videos_category_created_idx ON videos (category, created_at)`;
  await sql`CREATE INDEX IF NOT EXISTS videos_likes_idx ON videos (likes_count)`;

  await sql`
    CREATE TABLE IF NOT EXISTS video_likes (
      id serial PRIMARY KEY NOT NULL,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      youtube_id text NOT NULL,
      created_at timestamp with time zone DEFAULT now() NOT NULL
    )
  `;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS video_likes_user_yt_uidx ON video_likes (user_id, youtube_id)`;
  await sql`CREATE INDEX IF NOT EXISTS video_likes_user_idx ON video_likes (user_id, created_at)`;
  await sql`CREATE INDEX IF NOT EXISTS video_likes_yt_idx ON video_likes (youtube_id)`;

  await sql`
    CREATE TABLE IF NOT EXISTS video_bookmarks (
      id serial PRIMARY KEY NOT NULL,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      youtube_id text NOT NULL,
      created_at timestamp with time zone DEFAULT now() NOT NULL
    )
  `;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS video_bookmarks_user_yt_uidx ON video_bookmarks (user_id, youtube_id)`;
  await sql`CREATE INDEX IF NOT EXISTS video_bookmarks_user_idx ON video_bookmarks (user_id, created_at)`;

  await sql`
    CREATE TABLE IF NOT EXISTS video_comments (
      id serial PRIMARY KEY NOT NULL,
      youtube_id text NOT NULL,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body text NOT NULL,
      likes_count integer NOT NULL DEFAULT 0,
      created_at timestamp with time zone DEFAULT now() NOT NULL
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS video_comments_yt_created_idx ON video_comments (youtube_id, created_at)`;
  await sql`CREATE INDEX IF NOT EXISTS video_comments_user_idx ON video_comments (user_id)`;

  await sql`
    CREATE TABLE IF NOT EXISTS creator_follows (
      id serial PRIMARY KEY NOT NULL,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      channel_handle text NOT NULL,
      channel_name text NOT NULL,
      channel_avatar text,
      created_at timestamp with time zone DEFAULT now() NOT NULL
    )
  `;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS creator_follows_user_handle_uidx ON creator_follows (user_id, channel_handle)`;
  await sql`CREATE INDEX IF NOT EXISTS creator_follows_user_idx ON creator_follows (user_id, created_at)`;

  console.log("[ensure-schema] Auth & entertainment tables verified.");
}

ensureSchema().catch((err) => {
  console.error("[ensure-schema] Failed to synchronize Neon schema:", err);
  process.exit(1);
});
