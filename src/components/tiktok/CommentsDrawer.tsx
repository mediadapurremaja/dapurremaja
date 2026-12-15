"use client";

import { useEffect, useState } from "react";
import { Loader2, MessageCircle, Send, X } from "lucide-react";
import type { YouTubeVideoItem } from "@/lib/youtube";
import type { VideoCommentItem } from "@/lib/video-service";
import { formatRelativeTimeId, getInitials } from "@/components/tiktok/formatters";

interface CommentsDrawerProps {
  video: YouTubeVideoItem | null;
  isOpen: boolean;
  isLoggedIn: boolean;
  onClose: () => void;
  onCommentAdded: (youtubeId: string) => void;
}

export function CommentsDrawer({
  video,
  isOpen,
  isLoggedIn,
  onClose,
  onCommentAdded,
}: CommentsDrawerProps) {
  const [comments, setComments] = useState<VideoCommentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !video) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/videos/${video.youtubeId}/comments`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { comments?: VideoCommentItem[] }) => {
        if (!cancelled) {
          setComments(Array.isArray(data.comments) ? data.comments : []);
        }
      })
      .catch(() => {
        if (!cancelled) setComments([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, video]);

  if (!isOpen || !video) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!video || !body.trim() || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/videos/${video.youtubeId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: body.trim(),
          video: {
            title: video.title,
            channelName: video.channelName,
            channelHandle: video.channelHandle,
            channelAvatar: video.channelAvatar,
            category: video.category,
            thumbnailUrl: video.thumbnailUrl,
          },
        }),
      });
      const data = (await res.json()) as {
        comment?: VideoCommentItem;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Gagal mengirim komentar.");
        return;
      }
      if (data.comment) {
        setComments((prev) => [data.comment!, ...prev]);
        setBody("");
        onCommentAdded(video.youtubeId);
      }
    } catch {
      setError("Koneksi bermasalah. Coba lagi ya.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm md:items-center md:justify-end"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[74dvh] w-full flex-col rounded-t-3xl border-t border-white/10 bg-[#121218]/95 text-white shadow-2xl backdrop-blur-xl md:h-full md:w-[400px] md:rounded-none md:border-t-0 md:border-l"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-[#FE2C55]" />
            <h2 className="font-display text-base font-bold">
              {comments.length} Komentar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup komentar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Video Mini Context */}
        <div className="border-b border-white/5 bg-white/[0.02] px-5 py-3">
          <p className="line-clamp-1 text-xs font-semibold text-zinc-200">
            {video.title}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-400">
            {video.channelName} • {video.channelHandle}
          </p>
        </div>

        {/* Comments List */}
        <div className="sidebar-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="flex h-36 items-center justify-center text-zinc-400">
              <Loader2 className="h-6 w-6 animate-spin text-[#FE2C55]" />
            </div>
          ) : comments.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-zinc-400">
                <MessageCircle className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-zinc-200">
                Belum ada komentar nih
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Jadilah yang pertama meramaikan video ini!
              </p>
            </div>
          ) : (
            comments.map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                {item.author.avatarUrl ? (
                  <img
                    src={item.author.avatarUrl}
                    alt={item.author.fullName}
                    className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-white/15"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FE2C55] to-[#FF951A] text-xs font-bold text-white">
                    {getInitials(item.author.fullName)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-bold text-zinc-200">
                      {item.author.fullName}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {formatRelativeTimeId(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 break-words text-sm leading-relaxed text-zinc-100">
                    {item.body}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input Composer */}
        <div className="safe-pb border-t border-white/10 bg-[#0d0d12] p-4">
          {error && (
            <p className="mb-2 text-xs font-medium text-rose-400">{error}</p>
          )}
          {isLoggedIn ? (
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Tulis komentar seru kamu..."
                maxLength={400}
                className="min-h-[44px] flex-1 rounded-full border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#FE2C55] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting || !body.trim()}
                aria-label="Kirim komentar"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#FE2C55] to-[#FF7828] text-white shadow-lg transition hover:brightness-110 disabled:opacity-40"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>
          ) : (
            <a
              href={`/api/auth/google?next=${encodeURIComponent("/")}`}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FE2C55] to-[#FF7828] px-4 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
            >
              Masuk dengan Google untuk berkomentar
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
