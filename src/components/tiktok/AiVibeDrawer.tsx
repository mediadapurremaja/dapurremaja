"use client";

import { useEffect, useState } from "react";
import { Loader2, Play, Send, Sparkles, Wand2, X } from "lucide-react";
import type { YouTubeVideoItem } from "@/lib/youtube";

interface AiVibeDrawerProps {
  video: YouTubeVideoItem | null;
  isOpen: boolean;
  onClose: () => void;
  onApplyPlaylist: (videos: YouTubeVideoItem[], vibeTitle: string) => void;
}

const QUICK_MOODS = [
  "Lagi capek, pengen ketawa ngakak",
  "Kuliner street food pedas bikin laper",
  "Cover lagu akustik santai nemenin malam",
  "Momen gaming kocak & clutch epik",
  "Fakta unik dunia bikin melongo",
  "Edit anime paling keren & hype",
];

export function AiVibeDrawer({
  video,
  isOpen,
  onClose,
  onApplyPlaylist,
}: AiVibeDrawerProps) {
  const [prompt, setPrompt] = useState("");
  const [loadingMood, setLoadingMood] = useState(false);
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [explainData, setExplainData] = useState<{
    vibeCheck: string;
    funFact: string;
    nextVibes: string[];
  } | null>(null);

  const [moodResult, setMoodResult] = useState<{
    vibeTitle: string;
    aiReply: string;
    videos: YouTubeVideoItem[];
  } | null>(null);

  // Auto-run Vibe Check on the currently playing video when drawer opens
  useEffect(() => {
    if (!isOpen || !video) return;
    let cancelled = false;
    setLoadingExplain(true);
    setExplainData(null);

    fetch("/api/videos/ai-curate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "explain",
        title: video.title,
        channelName: video.channelName,
        category: video.category,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            vibeCheck?: string;
            funFact?: string;
            nextVibes?: string[];
          } | null
        ) => {
          if (!cancelled && data?.vibeCheck) {
            setExplainData({
              vibeCheck: data.vibeCheck,
              funFact: data.funFact || "",
              nextVibes: Array.isArray(data.nextVibes) ? data.nextVibes : [],
            });
          }
        }
      )
      .catch(() => {
        // silent fallback
      })
      .finally(() => {
        if (!cancelled) setLoadingExplain(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, video]);

  if (!isOpen) return null;

  async function askMoodDj(moodText: string) {
    const cleaned = moodText.trim();
    if (!cleaned || loadingMood) return;
    setPrompt(cleaned);
    setLoadingMood(true);
    setError(null);
    setMoodResult(null);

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
        setError(data.error || "DR AI gagal meracik playlist.");
        return;
      }
      setMoodResult({
        vibeTitle: data.vibeTitle || "Playlist DR AI",
        aiReply: data.aiReply || "Ini racikan video spesial buat mood kamu!",
        videos: Array.isArray(data.videos) ? data.videos : [],
      });
    } catch {
      setError("Gagal terhubung ke DR AI.");
    } finally {
      setLoadingMood(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-sm md:items-center md:justify-end"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[82dvh] w-full flex-col rounded-t-3xl border-t border-white/15 bg-[#101018]/95 text-white shadow-2xl backdrop-blur-xl md:h-full md:w-[420px] md:rounded-none md:border-t-0 md:border-l"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#25F4EE] via-[#FE2C55] to-[#FFB008] text-white shadow-lg">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-black text-white">
                DR AI • Vibe DJ
              </h2>
              <p className="text-[11px] text-zinc-400">
                Powered by Groq AI • Racik feed sesuai mood kamu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup DR AI"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="sidebar-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Active Video Vibe Check */}
          {video && (
            <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold tracking-wider text-[#25F4EE] uppercase">
                  ✨ Vibe Check Video Ini
                </span>
                <span className="max-w-[160px] truncate text-[11px] text-zinc-400">
                  {video.channelHandle}
                </span>
              </div>

              {loadingExplain ? (
                <div className="flex items-center gap-2 py-2 text-xs text-zinc-400">
                  <Loader2 className="h-4 w-4 animate-spin text-[#25F4EE]" />
                  <span>DR AI lagi baca vibe video ini...</span>
                </div>
              ) : explainData ? (
                <div className="space-y-2.5">
                  <p className="text-xs leading-relaxed text-zinc-100">
                    {explainData.vibeCheck}
                  </p>
                  {explainData.funFact && (
                    <p className="rounded-xl bg-white/[0.04] px-3 py-2 text-[11px] leading-relaxed text-amber-200/90 ring-1 ring-amber-400/20">
                      💡 {explainData.funFact}
                    </p>
                  )}
                  {explainData.nextVibes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {explainData.nextVibes.map((nextVibe) => (
                        <button
                          key={nextVibe}
                          type="button"
                          onClick={() => void askMoodDj(nextVibe)}
                          className="rounded-full bg-[#FE2C55]/15 px-3 py-1 text-[11px] font-bold text-rose-200 ring-1 ring-[#FE2C55]/30 transition hover:bg-[#FE2C55]/30"
                        >
                          ▶ {nextVibe}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {/* Quick Mood Chips */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-zinc-300">
              Lagi pengen nonton apa sekarang?
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => void askMoodDj(m)}
                  className="rounded-full bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200 ring-1 ring-white/10 transition hover:bg-gradient-to-r hover:from-[#FE2C55]/30 hover:to-[#FF7828]/30 hover:text-white"
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-300 ring-1 ring-rose-500/30">
              {error}
            </p>
          )}

          {loadingMood && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] py-10 text-center">
              <Wand2 className="h-7 w-7 animate-bounce text-[#FE2C55]" />
              <p className="mt-3 text-sm font-bold text-white">
                DR AI sedang meracik playlist video...
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Mencari video YouTube paling pas buat mood kamu
              </p>
            </div>
          )}

          {/* AI Curated Playlist Result */}
          {moodResult && (
            <div className="space-y-3 rounded-2xl border border-[#FE2C55]/30 bg-gradient-to-b from-[#FE2C55]/10 to-white/[0.02] p-4">
              <div>
                <h3 className="font-display text-sm font-black text-white">
                  🎧 {moodResult.vibeTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                  {moodResult.aiReply}
                </p>
              </div>

              {moodResult.videos.length > 0 && (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {moodResult.videos.slice(0, 6).map((v) => (
                      <div
                        key={v.youtubeId}
                        className="relative aspect-[9/16] overflow-hidden rounded-xl bg-zinc-900 ring-1 ring-white/10"
                      >
                        <img
                          src={v.thumbnailUrl}
                          alt={v.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <p className="absolute right-1.5 bottom-1.5 left-1.5 line-clamp-2 text-[9px] font-bold text-white">
                          {v.title}
                        </p>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onApplyPlaylist(moodResult.videos, moodResult.vibeTitle);
                      onClose();
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FE2C55] via-[#FF5A36] to-[#FFB008] text-xs font-extrabold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    <span>
                      Putar {moodResult.videos.length} Video AI Ini di Feed!
                    </span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Bottom Mood Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askMoodDj(prompt);
          }}
          className="safe-pb flex items-center gap-2 border-t border-white/10 bg-[#0b0b11] p-4"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ceritain mood kamu ke DR AI..."
            maxLength={180}
            className="min-h-[44px] flex-1 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#25F4EE] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loadingMood || !prompt.trim()}
            aria-label="Kirim ke DR AI"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#25F4EE] via-[#FE2C55] to-[#FFB008] text-white shadow-lg transition hover:brightness-110 disabled:opacity-40"
          >
            {loadingMood ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
