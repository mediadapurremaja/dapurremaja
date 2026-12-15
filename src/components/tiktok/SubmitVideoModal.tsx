"use client";

import { useState } from "react";
import { CheckCircle2, Link2, Loader2, Sparkles, X } from "lucide-react";
import { VIDEO_CATEGORIES, type YouTubeVideoItem } from "@/lib/youtube";

interface SubmitVideoModalProps {
  isOpen: boolean;
  isLoggedIn: boolean;
  onClose: () => void;
  onVideoSubmitted?: (video: YouTubeVideoItem) => void;
}

export function SubmitVideoModal({
  isOpen,
  isLoggedIn,
  onClose,
  onVideoSubmitted,
}: SubmitVideoModalProps) {
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("fyp");
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successVideo, setSuccessVideo] = useState<YouTubeVideoItem | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/videos/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          category,
          caption: caption.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        video?: YouTubeVideoItem;
        error?: string;
      };
      if (!res.ok || !data.video) {
        setError(data.error || "Gagal menambahkan video.");
        return;
      }
      setSuccessVideo(data.video);
      onVideoSubmitted?.(data.video);
      setUrl("");
      setCaption("");
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="safe-pb w-full max-w-md rounded-t-3xl border border-white/10 bg-[#121218] p-6 text-white shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#FE2C55] via-[#FF5A36] to-[#FFB008] shadow-lg">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold">
                Bagikan Video YouTube
              </h2>
              <p className="text-xs text-zinc-400">
                Paste link YouTube Shorts atau video keren ke FYP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!isLoggedIn ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center">
            <p className="text-sm text-zinc-300">
              Masuk dengan akun Google kamu dulu untuk ikut meramaikan feed hiburan Dapur Remaja!
            </p>
            <a
              href="/api/auth/google?next=/"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FE2C55] to-[#FF7828] px-5 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
            >
              Lanjut dengan Google
            </a>
          </div>
        ) : successVideo ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <div>
              <p className="font-display text-base font-bold text-white">
                Video berhasil masuk feed!
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-zinc-300">
                {successVideo.title}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSuccessVideo(null)}
                className="min-h-[44px] flex-1 rounded-full bg-white/10 text-sm font-semibold text-white hover:bg-white/15"
              >
                Tambah Lagi
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] flex-1 rounded-full bg-gradient-to-r from-[#FE2C55] to-[#FF7828] text-sm font-bold text-white"
              >
                Tonton Sekarang
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                Link YouTube / YouTube Shorts
              </label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://youtube.com/shorts/..."
                  className="min-h-[46px] w-full rounded-2xl border border-white/10 bg-white/5 pr-4 pl-10 text-sm text-white placeholder:text-zinc-500 focus:border-[#FE2C55] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                Pilih Vibe / Kategori
              </label>
              <div className="flex flex-wrap gap-2">
                {VIDEO_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition ${
                      category === cat.id
                        ? "bg-gradient-to-r from-[#FE2C55] to-[#FF7828] text-white shadow-md"
                        : "bg-white/5 text-zinc-300 ring-1 ring-white/10 hover:bg-white/10"
                    }`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                Caption Tambahan (Opsional)
              </label>
              <input
                type="text"
                maxLength={200}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Kosongkan untuk pakai judul asli YouTube"
                className="min-h-[44px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#FE2C55] focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-300 ring-1 ring-rose-500/30">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FE2C55] via-[#FF5A36] to-[#FF951A] text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(254,44,85,0.4)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-45"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses Video...</span>
                </>
              ) : (
                <span>Posting ke Feed Hiburan</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
