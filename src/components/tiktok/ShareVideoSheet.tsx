"use client";

import { useEffect, useState } from "react";
import { Check, Copy, MessageCircle, Send, Share2, X } from "lucide-react";
import type { YouTubeVideoItem } from "@/lib/youtube";

interface ShareVideoSheetProps {
  video: YouTubeVideoItem | null;
  onClose: () => void;
  onShared: (video: YouTubeVideoItem) => void;
}

export function ShareVideoSheet({
  video,
  onClose,
  onShared,
}: ShareVideoSheetProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!video) return;
    setCopied(false);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/watch/${video.youtubeId}`
      : `https://dapurremaja.id/watch/${video.youtubeId}`;
  const shareText = `${video.title} — Tonton di Dapur Remaja!`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
  const tgHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  async function handleCopy() {
    if (!video) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onShared(video);
      window.setTimeout(() => {
        onClose();
      }, 750);
    } catch {
      onClose();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dr-share-sheet-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 sm:items-center sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="safe-pb w-full max-w-sm rounded-t-3xl border border-white/10 bg-[#12121a] p-5 text-white shadow-[0_-16px_48px_rgba(0,0,0,0.85)] sm:rounded-3xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-[#25F4EE]" />
            <h2
              id="dr-share-sheet-title"
              className="font-display text-sm font-extrabold text-white"
            >
              Bagikan ke
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup bagikan"
            className="flex h-11 w-11 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-white active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              onShared(video);
              onClose();
            }}
            className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/[0.04] p-2 transition hover:bg-white/[0.09] active:scale-95"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md">
              <MessageCircle className="h-5 w-5 fill-white" />
            </span>
            <span className="text-[11px] font-semibold text-zinc-200">
              WhatsApp
            </span>
          </a>

          <a
            href={tgHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              onShared(video);
              onClose();
            }}
            className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/[0.04] p-2 transition hover:bg-white/[0.09] active:scale-95"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#229ED9] text-white shadow-md">
              <Send className="h-5 w-5" />
            </span>
            <span className="text-[11px] font-semibold text-zinc-200">
              Telegram
            </span>
          </a>

          <a
            href={xHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              onShared(video);
              onClose();
            }}
            className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/[0.04] p-2 transition hover:bg-white/[0.09] active:scale-95"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-800 text-sm font-black text-white ring-1 ring-white/15">
              𝕏
            </span>
            <span className="text-[11px] font-semibold text-zinc-200">X</span>
          </a>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/[0.04] p-2 transition hover:bg-white/[0.09] active:scale-95"
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full text-white shadow-md ${
                copied ? "bg-emerald-500" : "bg-white/15"
              }`}
            >
              {copied ? (
                <Check className="h-5 w-5" />
              ) : (
                <Copy className="h-5 w-5" />
              )}
            </span>
            <span className="text-[11px] font-semibold text-zinc-200">
              {copied ? "Disalin!" : "Salin"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
