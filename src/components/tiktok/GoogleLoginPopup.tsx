"use client";

import { useEffect } from "react";
import { Bookmark, Heart, MessageCircle, Users, X } from "lucide-react";

export type LoginPromptReason =
  | "following"
  | "like"
  | "comment"
  | "bookmark"
  | "follow";

const PROMPT_COPY: Record<
  LoginPromptReason,
  {
    title: string;
    subtitle: string;
    icon: "users" | "heart" | "comment" | "bookmark";
  }
> = {
  following: {
    title: "Masuk dulu yuk",
    subtitle: "Lihat video dari kreator yang kamu ikuti.",
    icon: "users",
  },
  like: {
    title: "Masuk dulu yuk",
    subtitle: "Sukai video favoritmu dengan akun Google.",
    icon: "heart",
  },
  comment: {
    title: "Masuk dulu yuk",
    subtitle: "Ikut ngobrol & tulis komentarmu di sini.",
    icon: "comment",
  },
  bookmark: {
    title: "Masuk dulu yuk",
    subtitle: "Simpan video ini ke koleksi favoritmu.",
    icon: "bookmark",
  },
  follow: {
    title: "Masuk dulu yuk",
    subtitle: "Ikuti kreator ini biar nggak ketinggalan.",
    icon: "users",
  },
};

interface GoogleLoginPopupProps {
  isOpen: boolean;
  onClose: () => void;
  nextPath?: string;
  reason?: LoginPromptReason;
}

export function GoogleLoginPopup({
  isOpen,
  onClose,
  nextPath = "/",
  reason = "following",
}: GoogleLoginPopupProps) {
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copy = PROMPT_COPY[reason];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dr-google-login-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[320px] rounded-3xl border border-white/10 bg-[#12121a] p-6 text-center text-white shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup popup"
          className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-white active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#FE2C55] via-[#FF5A36] to-[#FFB008] shadow-lg">
          {copy.icon === "heart" ? (
            <Heart className="h-6 w-6 fill-white text-white" />
          ) : copy.icon === "comment" ? (
            <MessageCircle className="h-6 w-6 text-white" />
          ) : copy.icon === "bookmark" ? (
            <Bookmark className="h-6 w-6 fill-white text-white" />
          ) : (
            <Users className="h-6 w-6 text-white" />
          )}
        </div>

        <h2
          id="dr-google-login-title"
          className="font-display mt-4 text-lg font-extrabold tracking-tight text-white"
        >
          {copy.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-400">
          {copy.subtitle}
        </p>

        <a
          href={`/api/auth/google?next=${encodeURIComponent(nextPath)}`}
          className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-2xl bg-white px-4 text-sm font-extrabold text-zinc-950 shadow-lg transition hover:bg-zinc-100 active:scale-[0.98]"
        >
          <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>Masuk dengan Google</span>
        </a>

        <button
          type="button"
          onClick={onClose}
          className="mt-2 min-h-[40px] w-full rounded-xl text-xs font-semibold text-zinc-400 transition hover:text-white"
        >
          Nanti saja
        </button>
      </div>
    </div>
  );
}
