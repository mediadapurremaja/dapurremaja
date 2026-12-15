import { env, isSerperConfigured } from "@/env";
import { redis, REDIS_NS } from "@/lib/redis";

export type VideoCategoryId =
  | "fyp"
  | "komedi"
  | "musik"
  | "gaming"
  | "kuliner"
  | "anime"
  | "olahraga"
  | "hewan"
  | "tekno"
  | "travel"
  | "horor"
  | "otomotif"
  | "viral";

export interface VideoCategoryMeta {
  id: VideoCategoryId;
  label: string;
  emoji: string;
  accent: string;
  queries: string[];
}

export const VIDEO_CATEGORIES: VideoCategoryMeta[] = [
  {
    id: "fyp",
    label: "Untuk Kamu",
    emoji: "🔥",
    accent: "from-rose-500 to-orange-500",
    queries: [
      "youtube shorts viral indonesia terbaru 2026",
      "shorts lucu ngakak indonesia fyp",
      "shorts musik akustik indonesia keren",
      "shorts kuliner street food viral indonesia",
      "shorts gaming kocak indonesia",
      "shorts fakta unik keren indonesia",
    ],
  },
  {
    id: "komedi",
    label: "Komedi",
    emoji: "😂",
    accent: "from-amber-400 to-orange-500",
    queries: [
      "shorts komedi lucu indonesia ngakak",
      "stand up comedy indonesia shorts lucu",
      "sketsa parodi kocak indonesia shorts",
      "momen receh ngakak indonesia shorts",
    ],
  },
  {
    id: "musik",
    label: "Musik",
    emoji: "🎵",
    accent: "from-fuchsia-500 to-pink-500",
    queries: [
      "shorts cover lagu indonesia merdu viral",
      "musik indonesia live akustik shorts",
      "lagu viral indonesia remix shorts",
      "konser musik indonesia keren shorts",
    ],
  },
  {
    id: "gaming",
    label: "Gaming",
    emoji: "🎮",
    accent: "from-violet-500 to-indigo-500",
    queries: [
      "shorts mobile legends savage montage indonesia",
      "shorts gaming lucu streamer indonesia",
      "valorant clutch indonesia shorts",
      "gta 5 roleplay lucu indonesia shorts",
    ],
  },
  {
    id: "kuliner",
    label: "Kuliner",
    emoji: "🍜",
    accent: "from-orange-500 to-red-500",
    queries: [
      "shorts jajanan street food viral indonesia",
      "shorts mukbang makanan enak indonesia",
      "resep masakan simpel anak kos shorts",
      "kuliner malam jakarta bandung viral shorts",
    ],
  },
  {
    id: "anime",
    label: "Film & Anime",
    emoji: "🎬",
    accent: "from-cyan-400 to-blue-500",
    queries: [
      "anime edit amv epic shorts",
      "cuplikan film keren plot twist indonesia shorts",
      "review film singkat seru indonesia shorts",
      "one piece jujutsu kaisen edit shorts",
    ],
  },
  {
    id: "olahraga",
    label: "Olahraga",
    emoji: "⚽",
    accent: "from-emerald-400 to-teal-500",
    queries: [
      "timnas indonesia gol keren shorts",
      "badminton smash epic indonesia shorts",
      "football skills freestyle shorts",
      "basket nba dunk epic shorts",
    ],
  },
  {
    id: "hewan",
    label: "Hewan Lucu",
    emoji: "🐱",
    accent: "from-yellow-400 to-amber-500",
    queries: [
      "kucing lucu gemes ngakak shorts",
      "hewan lucu tingkah kocak shorts",
      "anjing kucing bersahabat lucu shorts",
    ],
  },
  {
    id: "tekno",
    label: "Tekno & Gadget",
    emoji: "📱",
    accent: "from-sky-400 to-indigo-500",
    queries: [
      "gadget keren unik terbaru indonesia shorts",
      "tips hp android iphone keren shorts",
      "setup gaming pc estetik shorts",
    ],
  },
  {
    id: "travel",
    label: "Travel",
    emoji: "🏝️",
    accent: "from-teal-400 to-cyan-500",
    queries: [
      "wisata alam indonesia estetik hidden gem shorts",
      "bali lombok jogja cinematic travel shorts",
      "camping gunung pemandangan indah indonesia shorts",
    ],
  },
  {
    id: "horor",
    label: "Horor & Misteri",
    emoji: "👻",
    accent: "from-purple-600 to-rose-700",
    queries: [
      "cerita horor singkat serem indonesia shorts",
      "misteri dunia bikin merinding indonesia shorts",
      "urban legend indonesia seram shorts",
    ],
  },
  {
    id: "otomotif",
    label: "Otomotif",
    emoji: "🏍️",
    accent: "from-red-500 to-amber-500",
    queries: [
      "modifikasi motor mobil keren indonesia shorts",
      "supercar exhaust sound epic shorts",
      "motovlog lucu seru indonesia shorts",
    ],
  },
  {
    id: "viral",
    label: "Fakta & Viral",
    emoji: "✨",
    accent: "from-pink-500 to-cyan-400",
    queries: [
      "fakta unik dunia bikin melongo indonesia shorts",
      "eksperimen sains seru keren shorts",
      "life hack kreatif bermanfaat shorts",
      "sulap trik keren bikin kaget shorts",
    ],
  },
];

export const TRENDING_SEARCH_TAGS = [
  "komedi indonesia",
  "cover lagu viral",
  "street food pedas",
  "mobile legends savage",
  "stand up comedy",
  "anime edit epic",
  "timnas indonesia",
  "podcast kocak",
  "resep anak kos",
  "fakta unik",
  "kucing lucu",
  "wisata estetik",
];

export interface YouTubeVideoItem {
  youtubeId: string;
  title: string;
  description: string;
  channelName: string;
  channelHandle: string;
  channelAvatar: string | null;
  category: string;
  tags: string[];
  isShort: boolean;
  durationText: string;
  thumbnailUrl: string;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  bookmarksCount: number;
  sharesCount: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  isFollowing?: boolean;
  createdAt?: string;
}

export function isValidYouTubeId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{11}$/.test(id);
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (isValidYouTubeId(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const seg = url.pathname.split("/").filter(Boolean)[0];
      return seg && isValidYouTubeId(seg) ? seg : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
      const v = url.searchParams.get("v");
      if (v && isValidYouTubeId(v)) return v;
      const parts = url.pathname.split("/").filter(Boolean);
      if ((parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live") && parts[1]) {
        return isValidYouTubeId(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    // fallback regex
  }
  const match = trimmed.match(/(?:v=|\/shorts\/|youtu\.be\/|\/embed\/)([a-zA-Z0-9_-]{11})/);
  return match?.[1] ?? null;
}

export function toChannelHandle(channelName: string): string {
  const cleaned = channelName
    .toLowerCase()
    .replace(/[^a-z0-9\s._-]/g, "")
    .trim()
    .replace(/\s+/g, "");
  return `@${cleaned || "kreator"}`;
}

function parseCompactNumber(raw: string | undefined): number {
  if (!raw) return 0;
  const normalized = raw.toLowerCase().replace(/,/g, ".").replace(/\s+/g, " ");
  const numMatch = normalized.match(/(\d+(?:\.\d+)?)/);
  if (!numMatch?.[1]) return 0;
  const base = Number.parseFloat(numMatch[1]);
  if (Number.isNaN(base)) return 0;
  if (normalized.includes("b") || normalized.includes("miliar")) {
    return Math.round(base * 1_000_000_000);
  }
  if (normalized.includes("m") || normalized.includes("jt") || normalized.includes("juta")) {
    return Math.round(base * 1_000_000);
  }
  if (normalized.includes("k") || normalized.includes("rb") || normalized.includes("ribu")) {
    return Math.round(base * 1_000);
  }
  const plainDigits = raw.replace(/[^\d]/g, "");
  if (plainDigits.length > 0) {
    return Number.parseInt(plainDigits, 10) || Math.round(base);
  }
  return Math.round(base);
}

function parseDurationToSeconds(durationText: string): number | null {
  const parts = durationText.split(":").map((p) => Number.parseInt(p, 10));
  if (parts.some((n) => Number.isNaN(n))) return null;
  if (parts.length === 2) return parts[0]! * 60 + parts[1]!;
  if (parts.length === 3) return parts[0]! * 3600 + parts[1]! * 60 + parts[2]!;
  return null;
}

function extractHashtags(text: string, fallbackCategory: string): string[] {
  const matches = [...text.matchAll(/#([a-zA-Z0-9_]+)/g)].map((m) =>
    m[1]!.toLowerCase()
  );
  const unique = [...new Set(matches)].slice(0, 4);
  if (unique.length === 0) {
    return ["fyp", fallbackCategory, "dapurremaja"];
  }
  return unique;
}

function readTextRun(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const rec = node as Record<string, unknown>;
  if (typeof rec.simpleText === "string") return rec.simpleText;
  if (typeof rec.content === "string") return rec.content;
  if (Array.isArray(rec.runs)) {
    return rec.runs
      .map((r) => (r && typeof r === "object" && typeof (r as Record<string, unknown>).text === "string" ? (r as Record<string, unknown>).text : ""))
      .join("");
  }
  return "";
}

function readThumbnailUrl(node: unknown): string | null {
  if (!node || typeof node !== "object") return null;
  const rec = node as Record<string, unknown>;
  const list = Array.isArray(rec.thumbnails)
    ? rec.thumbnails
    : Array.isArray(rec.sources)
      ? rec.sources
      : [];
  if (list.length === 0) return null;
  const last = list[list.length - 1];
  if (last && typeof last === "object" && typeof (last as Record<string, unknown>).url === "string") {
    const url = (last as Record<string, unknown>).url as string;
    return url.startsWith("//") ? `https:${url}` : url;
  }
  return null;
}

function walkYoutubeInitialData(
  root: unknown,
  category: string,
  out: YouTubeVideoItem[],
  seen: Set<string>
): void {
  if (!root || typeof root !== "object" || out.length >= 60) return;

  if (Array.isArray(root)) {
    for (const item of root) {
      walkYoutubeInitialData(item, category, out, seen);
      if (out.length >= 60) return;
    }
    return;
  }

  const obj = root as Record<string, unknown>;

  // 1. Standard videoRenderer
  if (obj.videoRenderer && typeof obj.videoRenderer === "object") {
    const vr = obj.videoRenderer as Record<string, unknown>;
    const videoId = typeof vr.videoId === "string" ? vr.videoId : "";
    if (isValidYouTubeId(videoId) && !seen.has(videoId)) {
      const title = readTextRun(vr.title).trim();
      const channelName =
        readTextRun(vr.ownerText).trim() ||
        readTextRun(vr.longBylineText).trim() ||
        "YouTube Creator";
      const durationText = readTextRun(vr.lengthText).trim() || "0:59";
      const viewText =
        readTextRun(vr.shortViewCountText).trim() ||
        readTextRun(vr.viewCountText).trim();
      const durSec = parseDurationToSeconds(durationText);
      const isShort =
        (durSec !== null && durSec <= 95) ||
        title.toLowerCase().includes("#shorts") ||
        durationText === "SHORTS";

      // Skip live streams without duration or ultra-long 2-hour videos when browsing shorts
      if (title && (durSec === null || durSec <= 1800)) {
        const avatarNode =
          (vr.channelThumbnailSupportedRenderers as Record<string, unknown> | undefined)
            ?.channelThumbnailWithLinkRenderer as Record<string, unknown> | undefined;
        const channelAvatar = readThumbnailUrl(avatarNode?.thumbnail);
        const viewsCount = parseCompactNumber(viewText) || 12500;
        const estimatedLikes = Math.max(120, Math.round(viewsCount * 0.045));

        seen.add(videoId);
        out.push({
          youtubeId: videoId,
          title,
          description: readTextRun(vr.detailedMetadataSnippets) || title,
          channelName,
          channelHandle: toChannelHandle(channelName),
          channelAvatar,
          category,
          tags: extractHashtags(title, category),
          isShort,
          durationText: durationText === "SHORTS" ? "0:45" : durationText,
          thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          viewsCount,
          likesCount: estimatedLikes,
          commentsCount: Math.max(8, Math.round(estimatedLikes * 0.03)),
          bookmarksCount: Math.max(15, Math.round(estimatedLikes * 0.12)),
          sharesCount: Math.max(5, Math.round(estimatedLikes * 0.05)),
        });
      }
    }
  }

  // 2. YouTube Shorts Lockup (shortsLockupViewModel)
  if (obj.shortsLockupViewModel && typeof obj.shortsLockupViewModel === "object") {
    const sl = obj.shortsLockupViewModel as Record<string, unknown>;
    const onTap = sl.onTap as Record<string, unknown> | undefined;
    const innertube = onTap?.innertubeCommand as Record<string, unknown> | undefined;
    const reelEndpoint = innertube?.reelWatchEndpoint as Record<string, unknown> | undefined;
    const videoId = typeof reelEndpoint?.videoId === "string" ? reelEndpoint.videoId : "";
    if (isValidYouTubeId(videoId) && !seen.has(videoId)) {
      const overlay = sl.overlayMetadata as Record<string, unknown> | undefined;
      const title = readTextRun(overlay?.primaryText).trim() || "YouTube Short Viral";
      const viewText = readTextRun(overlay?.secondaryText).trim();
      const viewsCount = parseCompactNumber(viewText) || 28400;
      const estimatedLikes = Math.max(240, Math.round(viewsCount * 0.055));

      seen.add(videoId);
      out.push({
        youtubeId: videoId,
        title,
        description: title,
        channelName: "YouTube Shorts",
        channelHandle: "@youtubeshorts",
        channelAvatar: null,
        category,
        tags: extractHashtags(title, category),
        isShort: true,
        durationText: "0:45",
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        viewsCount,
        likesCount: estimatedLikes,
        commentsCount: Math.max(12, Math.round(estimatedLikes * 0.03)),
        bookmarksCount: Math.max(25, Math.round(estimatedLikes * 0.14)),
        sharesCount: Math.max(9, Math.round(estimatedLikes * 0.06)),
      });
    }
  }

  // 3. Legacy reelItemRenderer
  if (obj.reelItemRenderer && typeof obj.reelItemRenderer === "object") {
    const rl = obj.reelItemRenderer as Record<string, unknown>;
    const videoId = typeof rl.videoId === "string" ? rl.videoId : "";
    if (isValidYouTubeId(videoId) && !seen.has(videoId)) {
      const title = readTextRun(rl.headline).trim() || "YouTube Shorts";
      const viewText = readTextRun(rl.viewCountText).trim();
      const viewsCount = parseCompactNumber(viewText) || 18900;
      const estimatedLikes = Math.max(180, Math.round(viewsCount * 0.05));

      seen.add(videoId);
      out.push({
        youtubeId: videoId,
        title,
        description: title,
        channelName: "Kreator Shorts",
        channelHandle: "@kreatorshorts",
        channelAvatar: null,
        category,
        tags: extractHashtags(title, category),
        isShort: true,
        durationText: "0:45",
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        viewsCount,
        likesCount: estimatedLikes,
        commentsCount: Math.max(10, Math.round(estimatedLikes * 0.03)),
        bookmarksCount: Math.max(20, Math.round(estimatedLikes * 0.12)),
        sharesCount: Math.max(7, Math.round(estimatedLikes * 0.05)),
      });
    }
  }

  for (const key of Object.keys(obj)) {
    if (key === "videoRenderer" || key === "shortsLockupViewModel" || key === "reelItemRenderer") {
      continue;
    }
    walkYoutubeInitialData(obj[key], category, out, seen);
    if (out.length >= 60) return;
  }
}

async function searchYouTubeDirect(
  query: string,
  options: { shortsOnly?: boolean; category?: string } = {}
): Promise<YouTubeVideoItem[]> {
  const { shortsOnly = false, category = "fyp" } = options;
  const searchQuery = shortsOnly && !query.toLowerCase().includes("shorts")
    ? `${query} #shorts`
    : query;

  // sp=EgIYAQ%3D%3D filters videos under 4 minutes (great for TikTok-style feed!)
  const spParam = shortsOnly ? "&sp=EgIYAQ%3D%3D" : "&sp=EgIQAQ%3D%3D";
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}${spParam}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
      },
      signal: AbortSignal.timeout(7500),
      next: { revalidate: 900 },
    });

    if (!res.ok) return [];
    const html = await res.text();
    const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
    if (!match?.[1]) return [];

    const data = JSON.parse(match[1]) as unknown;
    const out: YouTubeVideoItem[] = [];
    const seen = new Set<string>();
    walkYoutubeInitialData(data, category, out, seen);
    return out;
  } catch {
    return [];
  }
}

interface SerperVideoResult {
  title?: string;
  link?: string;
  snippet?: string;
  channel?: string;
  duration?: string;
  imageUrl?: string;
}

async function searchYouTubeViaSerper(
  query: string,
  category: string
): Promise<YouTubeVideoItem[]> {
  if (!isSerperConfigured() || !env.SERPER) return [];
  try {
    const res = await fetch("https://google.serper.dev/videos", {
      method: "POST",
      headers: {
        "X-API-KEY": env.SERPER,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: `${query} site:youtube.com`,
        gl: "id",
        hl: "id",
        num: 30,
      }),
      signal: AbortSignal.timeout(6500),
    });

    if (!res.ok) return [];
    const payload = (await res.json()) as { videos?: SerperVideoResult[] };
    const list = Array.isArray(payload.videos) ? payload.videos : [];
    const out: YouTubeVideoItem[] = [];
    const seen = new Set<string>();

    for (const item of list) {
      if (!item.link) continue;
      const ytId = extractYouTubeId(item.link);
      if (!ytId || seen.has(ytId)) continue;
      seen.add(ytId);

      const channelName = item.channel?.trim() || "YouTube Creator";
      const title = item.title?.trim() || "Video Hiburan YouTube";
      const durationText = item.duration?.trim() || "0:55";
      const durSec = parseDurationToSeconds(durationText);
      const isShort = item.link.includes("/shorts/") || (durSec !== null && durSec <= 95);

      out.push({
        youtubeId: ytId,
        title,
        description: item.snippet?.trim() || title,
        channelName,
        channelHandle: toChannelHandle(channelName),
        channelAvatar: null,
        category,
        tags: extractHashtags(title, category),
        isShort,
        durationText,
        thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        viewsCount: 24500,
        likesCount: 1420,
        commentsCount: 48,
        bookmarksCount: 190,
        sharesCount: 74,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export async function searchYouTubeVideos(
  query: string,
  options: { shortsOnly?: boolean; category?: string; limit?: number } = {}
): Promise<YouTubeVideoItem[]> {
  const cleanQuery = query.trim().slice(0, 100);
  if (!cleanQuery) return [];
  const { shortsOnly = false, category = "fyp", limit = 20 } = options;

  const cacheKey = `${REDIS_NS}:yt:search:v2:${shortsOnly ? "s" : "a"}:${cleanQuery.toLowerCase()}`;
  if (redis) {
    try {
      const cached = await redis.get<YouTubeVideoItem[]>(cacheKey);
      if (Array.isArray(cached) && cached.length > 0) {
        return cached.slice(0, limit);
      }
    } catch {
      // ignore redis read errors
    }
  }

  const target = Math.max(limit, 20);
  const results: YouTubeVideoItem[] = [];
  const seen = new Set<string>();
  const merge = (list: YouTubeVideoItem[]) => {
    for (const item of list) {
      if (seen.has(item.youtubeId)) continue;
      seen.add(item.youtubeId);
      results.push(item);
      if (results.length >= target) return;
    }
  };

  // 1. Free public YouTube search (HTML ytInitialData, no API key needed)
  const direct = await searchYouTubeDirect(cleanQuery, { shortsOnly, category });
  merge(direct);

  // If fewer shorts found, top-up from general public search and keep short videos only
  if (shortsOnly && results.length < target) {
    const general = await searchYouTubeDirect(cleanQuery, {
      shortsOnly: false,
      category,
    });
    merge(general.filter((v) => v.isShort));
  }

  // 2. Free top-up via Serper (Google Video results) when configured
  if (results.length < target) {
    const serperResults = await searchYouTubeViaSerper(cleanQuery, category);
    merge(shortsOnly ? serperResults.filter((v) => v.isShort) : serperResults);
  }

  if (results.length > 0 && redis) {
    try {
      await redis.set(cacheKey, results.slice(0, 30), { ex: 1200 }); // 20 min cache
    } catch {
      // ignore redis write errors
    }
  }

  return results.slice(0, limit);
}

export function isPlaceholderYouTubeChannel(
  channelName: string | null | undefined,
  channelHandle: string | null | undefined,
  channelAvatar: string | null | undefined
): boolean {
  const name = (channelName || "").trim().toLowerCase();
  const handle = (channelHandle || "").trim().toLowerCase();
  const isGenericName =
    !name ||
    name === "youtube shorts" ||
    name === "kreator shorts" ||
    name === "youtube creator" ||
    handle === "@youtubeshorts" ||
    handle === "@kreatorshorts" ||
    handle === "@youtubecreator";
  return isGenericName || !channelAvatar;
}

export interface RealYouTubeChannelInfo {
  channelName: string;
  channelHandle: string;
  channelAvatar: string | null;
}

function decodeJsonEscapedText(raw: string): string {
  try {
    return JSON.parse(`"${raw.replace(/"/g, '\\"')}"`) as string;
  } catch {
    return raw;
  }
}

export async function resolveRealYouTubeChannel(
  youtubeId: string
): Promise<RealYouTubeChannelInfo | null> {
  if (!isValidYouTubeId(youtubeId)) return null;

  const cacheKey = `${REDIS_NS}:yt:owner:v1:${youtubeId}`;
  if (redis) {
    try {
      const cached = await redis.get<RealYouTubeChannelInfo>(cacheKey);
      if (cached && cached.channelName) {
        return cached;
      }
    } catch {
      // ignore redis read error
    }
  }

  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${youtubeId}`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
      },
      signal: AbortSignal.timeout(2800),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    const html = await res.text();

    const ownerBlock =
      html.match(/"videoOwnerRenderer":\{[\s\S]{0,1600}/)?.[0] || "";
    const rawAvatar =
      ownerBlock.match(/"url":"(https:\/\/yt3\.ggpht\.com\/[^"]+)"/)?.[1] ||
      ownerBlock.match(/"url":"(https:\/\/yt3\.googleusercontent\.com\/[^"]+)"/)?.[1] ||
      null;
    const channelAvatar = rawAvatar
      ? rawAvatar.replace(/=s\d+-/, "=s176-")
      : null;

    const rawAuthor =
      ownerBlock.match(/"title":\{"runs":\[\{"text":"([^"]+)"/)?.[1] ||
      html.match(/"ownerChannelName":"([^"]+)"/)?.[1] ||
      null;
    const rawHandle =
      ownerBlock.match(/"canonicalBaseUrl":"(\/@[^"]+)"/)?.[1] || null;

    if (!rawAuthor && !channelAvatar) return null;

    const channelName = rawAuthor
      ? decodeJsonEscapedText(rawAuthor).trim()
      : "Kreator YouTube";
    const channelHandle = rawHandle
      ? decodeJsonEscapedText(rawHandle.slice(1)).toLowerCase()
      : toChannelHandle(channelName);

    const info: RealYouTubeChannelInfo = {
      channelName,
      channelHandle,
      channelAvatar,
    };

    if (redis) {
      void redis.set(cacheKey, info, { ex: 60 * 60 * 24 * 7 }).catch(() => {});
    }

    return info;
  } catch {
    return null;
  }
}

export async function fetchYouTubeOEmbed(
  youtubeId: string
): Promise<{
  youtubeId: string;
  title: string;
  channelName: string;
  channelHandle: string;
  thumbnailUrl: string;
} | null> {
  if (!isValidYouTubeId(youtubeId)) return null;
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${youtubeId}`
      )}&format=json`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };
    const channelName = data.author_name?.trim() || "YouTube Creator";
    return {
      youtubeId,
      title: data.title?.trim() || "Video YouTube",
      channelName,
      channelHandle: toChannelHandle(channelName),
      thumbnailUrl:
        data.thumbnail_url || `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    };
  } catch {
    return null;
  }
}

export function getCategoryMeta(categoryId: string): VideoCategoryMeta {
  return (
    VIDEO_CATEGORIES.find((c) => c.id === categoryId) ?? VIDEO_CATEGORIES[0]!
  );
}
