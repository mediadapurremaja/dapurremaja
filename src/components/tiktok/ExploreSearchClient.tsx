"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Flame,
  Loader2,
  Play,
  Search,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import {
  TRENDING_SEARCH_TAGS,
  VIDEO_CATEGORIES,
  type YouTubeVideoItem,
} from "@/lib/youtube";
import {
  TikTokNavShell,
  type SessionUserMini,
} from "@/components/tiktok/TikTokNavShell";
import { YouTubeTikTokPlayer } from "@/components/tiktok/YouTubeTikTokPlayer";
import { formatCompactCount, getInitials } from "@/components/tiktok/formatters";

interface ExploreSearchClientProps {
  initialQuery: string;
  initialVideos: YouTubeVideoItem[];
  initialUser: SessionUserMini | null;
}

export function ExploreSearchClient({
  initialQuery,
  initialVideos,
  initialUser,
}: ExploreSearchClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [shortsOnly, setShortsOnly] = useState(false);
  const [videos, setVideos] = useState<YouTubeVideoItem[]>(initialVideos);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNote, setAiNote] = useState<{ title: string; reply: string } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  // Fullscreen quick player modal when clicking a search result card
  const [modalIndex, setModalIndex] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const runSearch = useCallback(
    async (searchTerm: string, onlyShorts: boolean) => {
      const cleaned = searchTerm.trim();
      if (!cleaned) return;
      setLoading(true);
      setError(null);
      setAiNote(null);
      setActiveQuery(cleaned);
      router.replace(`/jelajah?q=${encodeURIComponent(cleaned)}`, {
        scroll: false,
      });

      try {
        const res = await fetch(
          `/api/videos/search?q=${encodeURIComponent(cleaned)}&shorts=${
            onlyShorts ? "1" : "0"
          }`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          videos?: YouTubeVideoItem[];
          error?: string;
        };
        if (!res.ok) {
          setError(data.error || "Gagal mencari video YouTube.");
          return;
        }
        setVideos(Array.isArray(data.videos) ? data.videos : []);
      } catch {
        setError("Koneksi terganggu. Coba cari lagi ya.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const runAiMoodSearch = useCallback(async (moodPrompt: string) => {
    const cleaned = moodPrompt.trim();
    if (!cleaned) return;
    setAiLoading(true);
    setError(null);
    setAiNote(null);
    setActiveQuery(`DR AI: ${cleaned}`);

    try {
      const res = await fetch("/api/videos/ai-curate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "mood", prompt: cleaned }),
      });
      const data = (await res.json()) as {
        vibeTitle?: string;
        aiReply?: string;
        videos?: YouTubeVideoItem[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "DR AI gagal meracik video.");
        return;
      }
      setAiNote({
        title: data.vibeTitle || "Racikan DR AI",
        reply: data.aiReply || "Ini video pilihan DR AI sesuai mood kamu!",
      });
      setVideos(Array.isArray(data.videos) ? data.videos : []);
    } catch {
      setError("Koneksi ke DR AI terganggu.");
    } finally {
      setAiLoading(false);
    }
  }, []);

  // Close modal with Escape, navigate with arrows
  useEffect(() => {
    if (modalIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setModalIndex(null);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        setModalIndex((idx) =>
          idx !== null ? Math.min(videos.length - 1, idx + 1) : null
        );
      }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        setModalIndex((idx) => (idx !== null ? Math.max(0, idx - 1) : null));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalIndex, videos.length]);

  const modalVideo = modalIndex !== null ? videos[modalIndex] ?? null : null;

  return (
    <TikTokNavShell initialUser={initialUser}>
      <div className="min-h-[100dvh] w-full bg-[#07070a] px-4 pt-5 pb-24 text-white sm:px-6 lg:px-8 lg:pb-12">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header & Search Input */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FE2C55]/15 px-3 py-1 text-[11px] font-extrabold text-[#FE2C55] ring-1 ring-[#FE2C55]/30">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>LIVE YOUTUBE SEARCH</span>
                </div>
                <h1 className="font-display mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  Jelajah & Cari Video Hiburan
                </h1>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runSearch(query, shortsOnly);
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari apa aja di YouTube: komedi, musik, gaming, kuliner, podcast..."
                  className="min-h-[52px] w-full rounded-2xl border border-white/15 bg-white/[0.06] pr-12 pl-12 text-sm font-medium text-white placeholder:text-zinc-500 transition focus:border-[#FE2C55] focus:bg-white/[0.09] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-white/20"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || aiLoading}
                className="flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FE2C55] via-[#FF5A36] to-[#FF951A] px-6 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(254,44,85,0.35)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span>Cari Video</span>
              </button>

              <button
                type="button"
                disabled={loading || aiLoading || !query.trim()}
                onClick={() => void runAiMoodSearch(query)}
                className="flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#25F4EE]/40 bg-gradient-to-r from-[#25F4EE]/20 to-[#FE2C55]/25 px-5 text-sm font-extrabold text-white shadow-lg transition hover:brightness-115 active:scale-[0.98] disabled:opacity-45"
              >
                {aiLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#25F4EE]" />
                ) : (
                  <Wand2 className="h-4 w-4 text-[#25F4EE]" />
                )}
                <span>Racik DR AI</span>
              </button>
            </form>

            {aiNote && (
              <div className="flex items-start gap-3 rounded-2xl border border-[#25F4EE]/30 bg-gradient-to-r from-[#25F4EE]/10 via-[#FE2C55]/10 to-transparent p-4">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#25F4EE]" />
                <div>
                  <p className="font-display text-sm font-black text-white">
                    🎧 {aiNote.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-200">
                    {aiNote.reply}
                  </p>
                </div>
              </div>
            )}

            {/* Filter & Mode Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                {VIDEO_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      const q = cat.id === "fyp" ? "viral lucu indonesia" : `${cat.label} indonesia`;
                      setQuery(q);
                      void runSearch(q, shortsOnly);
                    }}
                    className="flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-white/[0.05] px-3.5 text-xs font-bold text-zinc-200 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white"
                  >
                    <span>{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !shortsOnly;
                  setShortsOnly(next);
                  if (activeQuery) void runSearch(activeQuery, next);
                }}
                className={`flex min-h-[36px] items-center gap-2 rounded-full px-4 text-xs font-bold transition ${
                  shortsOnly
                    ? "bg-[#25F4EE]/20 text-[#25F4EE] ring-1 ring-[#25F4EE]/50"
                    : "bg-white/[0.05] text-zinc-400 ring-1 ring-white/10 hover:text-white"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    shortsOnly ? "bg-[#25F4EE]" : "bg-zinc-500"
                  }`}
                />
                <span>Prioritas Shorts Vertikal</span>
              </button>
            </div>

            {/* Trending Search Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-xs font-bold text-zinc-400">
                <Flame className="h-3.5 w-3.5 text-[#FF7828]" />
                Lagi Ramai:
              </span>
              {TRENDING_SEARCH_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setQuery(tag);
                    void runSearch(tag, shortsOnly);
                  }}
                  className="rounded-full bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-300 ring-1 ring-white/[0.08] transition hover:bg-[#FE2C55]/20 hover:text-white hover:ring-[#FE2C55]/40"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
              {error}
            </div>
          )}

          {/* Results Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-zinc-200">
                {activeQuery
                  ? `Hasil pencarian "${activeQuery}" (${videos.length})`
                  : "Rekomendasi Hiburan Terpopuler"}
              </h2>
              <span className="text-xs text-zinc-500">
                Klik video untuk putar layar penuh
              </span>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[9/16] animate-pulse rounded-2xl bg-white/[0.06]"
                  />
                ))}
              </div>
            ) : videos.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] py-16 text-center">
                <Search className="h-10 w-10 text-zinc-600" />
                <p className="mt-3 text-base font-bold text-zinc-200">
                  Video tidak ditemukan
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Coba kata kunci lain seperti &quot;stand up comedy&quot; atau &quot;musik akustik&quot;.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {videos.map((video, idx) => (
                  <button
                    key={`${video.youtubeId}-${idx}`}
                    type="button"
                    onClick={() => setModalIndex(idx)}
                    className="group relative flex aspect-[9/16] flex-col justify-end overflow-hidden rounded-2xl bg-zinc-900 text-left ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-[#FE2C55]/60 focus:outline-none"
                  >
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/10" />

                    {/* Top Badges (Zero backdrop-blur for smooth mobile scrolling) */}
                    <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between">
                      {video.isShort ? (
                        <span className="rounded-full bg-[#FE2C55]/90 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          SHORTS
                        </span>
                      ) : (
                        <span className="rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white">
                          {video.durationText}
                        </span>
                      )}
                      <span className="flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 font-mono-num text-[10px] font-bold text-white">
                        <Play className="h-2.5 w-2.5 fill-white" />
                        {formatCompactCount(video.viewsCount)}
                      </span>
                    </div>

                    {/* Center Hover Play */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FE2C55]/90 text-white shadow-xl">
                        <Play className="ml-0.5 h-5 w-5 fill-white" />
                      </div>
                    </div>

                    {/* Bottom Info */}
                    <div className="relative z-10 p-3">
                      <p className="line-clamp-2 text-xs leading-snug font-bold text-white">
                        {video.title}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        {video.channelAvatar ? (
                          <img
                            src={video.channelAvatar}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-4 w-4 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-[#FE2C55] to-[#FFB008] text-[8px] font-black text-white">
                            {getInitials(video.channelName)}
                          </span>
                        )}
                        <span className="truncate text-[11px] font-medium text-zinc-300">
                          {video.channelName}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Video Player Modal from Search Result */}
      {modalVideo && modalIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-0 md:p-6"
          onClick={() => setModalIndex(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative h-[100dvh] w-full overflow-hidden bg-black md:aspect-[9/16] md:h-[90dvh] md:max-h-[840px] md:w-auto md:rounded-[28px] md:ring-1 md:ring-white/20"
          >
            <button
              type="button"
              onClick={() => setModalIndex(null)}
              aria-label="Tutup pemutar"
              className="absolute top-4 left-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white ring-1 ring-white/25 hover:bg-black/85"
            >
              <X className="h-5 w-5" />
            </button>

            <YouTubeTikTokPlayer
              youtubeId={modalVideo.youtubeId}
              title={modalVideo.title}
              thumbnailUrl={modalVideo.thumbnailUrl}
              isShort={modalVideo.isShort}
              isActive={true}
              isMuted={isMuted}
              onToggleMute={() => setIsMuted((m) => !m)}
              onDoubleTapLike={() => {}}
              mountDelayMs={0}
            />

            <div className="pointer-events-none absolute right-4 bottom-6 left-4 z-20 flex items-end justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-display text-sm font-extrabold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                  {modalVideo.channelHandle}
                </p>
                <p className="line-clamp-2 text-xs text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                  {modalVideo.title}
                </p>
              </div>
              <div className="pointer-events-auto flex shrink-0 gap-2">
                <button
                  type="button"
                  disabled={modalIndex <= 0}
                  onClick={() => setModalIndex((i) => (i !== null ? Math.max(0, i - 1) : null))}
                  className="min-h-[38px] rounded-full bg-black/65 px-3.5 py-2 text-xs font-bold text-white ring-1 ring-white/20 disabled:opacity-30"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={modalIndex >= videos.length - 1}
                  onClick={() =>
                    setModalIndex((i) =>
                      i !== null ? Math.min(videos.length - 1, i + 1) : null
                    )
                  }
                  className="min-h-[38px] rounded-full bg-gradient-to-r from-[#FE2C55] to-[#FF7828] px-3.5 py-2 text-xs font-extrabold text-white disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </TikTokNavShell>
  );
}
