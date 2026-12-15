"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Download,
  Flame,
  Home,
  LogIn,
  Plus,
  Search,
  User,
  UserCircle2,
  Users,
} from "lucide-react";
import { DrLogo } from "@/components/ui/DrLogo";
import { usePWAInstallContext } from "@/components/pwa/PWAInstallProvider";
import { VIDEO_CATEGORIES, type YouTubeVideoItem } from "@/lib/youtube";
import { getInitials } from "@/components/tiktok/formatters";
import { GoogleLoginPopup } from "@/components/tiktok/GoogleLoginPopup";

const loadSubmitVideoModal = () =>
  import("@/components/tiktok/SubmitVideoModal");

const SubmitVideoModal = dynamic(
  () => loadSubmitVideoModal().then((m) => m.SubmitVideoModal),
  {
    ssr: false,
    loading: () => (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Memuat form tambah video"
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4"
      >
        <div className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#111116] p-5 shadow-2xl sm:rounded-3xl">
          <div className="mb-4 flex items-center justify-between">
            <div className="dr-shimmer h-6 w-40 rounded-lg" />
            <div className="dr-shimmer h-8 w-8 rounded-full" />
          </div>
          <div className="space-y-3">
            <div className="dr-shimmer h-12 w-full rounded-2xl" />
            <div className="dr-shimmer h-12 w-full rounded-2xl" />
            <div className="dr-shimmer h-11 w-full rounded-full" />
          </div>
        </div>
      </div>
    ),
  }
);

export interface SessionUserMini {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
}

interface TikTokNavShellProps {
  initialUser?: SessionUserMini | null;
  children: React.ReactNode;
  onVideoSubmitted?: (video: YouTubeVideoItem) => void;
  hideMobileBottomNav?: boolean;
  /** Used by loading.tsx skeletons to highlight the destination tab at 0ms */
  activePathOverride?: string;
  /** Shows a subtle top progress shimmer bar while route data streams */
  isRouteLoading?: boolean;
}

export function TikTokNavShell({
  initialUser = null,
  children,
  onVideoSubmitted,
  hideMobileBottomNav = false,
  activePathOverride,
  isRouteLoading = false,
}: TikTokNavShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUserMini | null>(initialUser);
  const [searchText, setSearchText] = useState("");
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isFollowingLoginOpen, setIsFollowingLoginOpen] = useState(false);
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const { canInstall, isInstalling, promptInstall } = usePWAInstallContext();

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  // Clear optimistic pending indicator as soon as route commits
  useEffect(() => {
    setPendingPath(null);
  }, [pathname]);

  // Warm the Next.js Router Cache for primary nav tabs during browser idle time
  useEffect(() => {
    if (isRouteLoading) return;
    const routesToWarm = user
      ? ["/", "/jelajah", "/ikuti", "/profil"]
      : ["/", "/jelajah", "/profil"];
    const warm = () => {
      for (const route of routesToWarm) {
        if (route !== pathname) {
          router.prefetch(route);
        }
      }
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(warm, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(warm, 250);
    return () => window.clearTimeout(timer);
  }, [isRouteLoading, pathname, router, user]);

  function handleNavClick(targetPath: string) {
    if (pathname !== targetPath) {
      setPendingPath(targetPath);
    }
  }

  function preloadSubmitModal() {
    void loadSubmitVideoModal();
  }

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchText.trim();
    setPendingPath("/jelajah");
    if (!q) {
      router.push("/jelajah");
      return;
    }
    router.push(`/jelajah?q=${encodeURIComponent(q)}`);
  }

  const effectivePath = pendingPath ?? activePathOverride ?? pathname;
  const isHome = effectivePath === "/";
  const isJelajah = effectivePath.startsWith("/jelajah");
  const isIkuti = effectivePath.startsWith("/ikuti");
  const isProfil = effectivePath.startsWith("/profil");
  const showTopProgress = isRouteLoading || pendingPath !== null;

  return (
    <div className="flex min-h-[100dvh] w-full bg-[#07070a] text-white">
      {showTopProgress && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden bg-white/5"
        >
          <div className="h-full w-full animate-pulse bg-gradient-to-r from-[#25F4EE] via-[#FE2C55] to-[#FFB008]" />
        </div>
      )}
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:w-[252px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-white/[0.07] lg:bg-[#0a0a0f] lg:px-4 lg:py-5">
        <div className="space-y-5">
          {/* Brand Logo */}
          <Link href="/" className="group flex items-center gap-3 px-1">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.06] ring-1 ring-white/10 transition group-hover:scale-105">
              <DrLogo size={32} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xl font-black tracking-tight text-white">
                  DR
                </span>
                <span className="rounded-md bg-gradient-to-r from-[#FF5A36] to-[#FFB008] px-1.5 py-0.5 text-[10px] font-black text-zinc-950">
                  TV
                </span>
              </div>
              <p className="text-[11px] font-medium text-zinc-400">
                Dapur Remaja • Hiburan
              </p>
            </div>
          </Link>

          {/* Quick Search Bar */}
          <form onSubmit={handleQuickSearch} className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Cari video YouTube..."
              className="min-h-[42px] w-full rounded-full border border-white/10 bg-white/[0.05] pr-4 pl-10 text-sm text-white placeholder:text-zinc-500 transition focus:border-[#FE2C55]/70 focus:bg-white/[0.08] focus:outline-none"
            />
          </form>

          {/* Main Nav Links */}
          <nav className="space-y-1">
            <Link
              href="/"
              prefetch={true}
              onClick={() => handleNavClick("/")}
              className={`flex min-h-[46px] items-center gap-3.5 rounded-2xl px-3.5 text-sm font-bold transition active:scale-[0.98] ${
                isHome
                  ? "bg-gradient-to-r from-[#FE2C55]/20 to-[#FF7828]/10 text-[#FE2C55] ring-1 ring-[#FE2C55]/30"
                  : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <Flame className="h-5 w-5" />
              <span>Untuk Kamu</span>
            </Link>

            {user ? (
              <Link
                href="/ikuti"
                prefetch={true}
                onClick={() => handleNavClick("/ikuti")}
                className={`flex min-h-[46px] items-center gap-3.5 rounded-2xl px-3.5 text-sm font-bold transition active:scale-[0.98] ${
                  isIkuti
                    ? "bg-gradient-to-r from-[#FE2C55]/20 to-[#FF7828]/10 text-[#FE2C55] ring-1 ring-[#FE2C55]/30"
                    : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Users className="h-5 w-5" />
                <span>Mengikuti</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setIsFollowingLoginOpen(true)}
                className={`flex min-h-[46px] w-full items-center gap-3.5 rounded-2xl px-3.5 text-sm font-bold transition active:scale-[0.98] ${
                  isIkuti
                    ? "bg-gradient-to-r from-[#FE2C55]/20 to-[#FF7828]/10 text-[#FE2C55] ring-1 ring-[#FE2C55]/30"
                    : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Users className="h-5 w-5" />
                <span>Mengikuti</span>
              </button>
            )}

            <Link
              href="/jelajah"
              prefetch={true}
              onClick={() => handleNavClick("/jelajah")}
              className={`flex min-h-[46px] items-center gap-3.5 rounded-2xl px-3.5 text-sm font-bold transition active:scale-[0.98] ${
                isJelajah
                  ? "bg-gradient-to-r from-[#25F4EE]/15 to-[#FE2C55]/15 text-[#25F4EE] ring-1 ring-[#25F4EE]/30"
                  : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <Compass className="h-5 w-5" />
              <span>Jelajah & Cari</span>
            </Link>

            <button
              type="button"
              onPointerEnter={preloadSubmitModal}
              onTouchStart={preloadSubmitModal}
              onClick={() => setIsSubmitOpen(true)}
              className="flex min-h-[46px] w-full items-center gap-3.5 rounded-2xl px-3.5 text-sm font-bold text-zinc-300 transition hover:bg-white/[0.06] hover:text-white active:scale-[0.98]"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-r from-[#25F4EE] via-[#FE2C55] to-[#FFB008] text-white">
                <Plus className="h-4 w-4 stroke-[3]" />
              </div>
              <span>Tambah Video YT</span>
            </button>

            <Link
              href="/profil"
              prefetch={true}
              onClick={() => handleNavClick("/profil")}
              className={`flex min-h-[46px] items-center gap-3.5 rounded-2xl px-3.5 text-sm font-bold transition active:scale-[0.98] ${
                isProfil
                  ? "bg-white/10 text-white ring-1 ring-white/15"
                  : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <User className="h-5 w-5" />
              <span>Profil Saya</span>
            </Link>
          </nav>

          {/* Vibe Shortcuts */}
          <div className="border-t border-white/[0.07] pt-4">
            <p className="mb-2.5 px-2 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
              Vibe Populer
            </p>
            <div className="flex flex-wrap gap-1.5 px-1">
              {VIDEO_CATEGORIES.slice(1).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/?cat=${cat.id}`}
                  className="rounded-full bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-300 ring-1 ring-white/[0.08] transition hover:bg-white/10 hover:text-white"
                >
                  {cat.emoji} {cat.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* User Account Card / Google Login + PWA Install */}
        <div className="space-y-2.5 border-t border-white/[0.07] pt-4">
          {canInstall && (
            <button
              type="button"
              onClick={() => void promptInstall()}
              disabled={isInstalling}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-[#FF5A36]/15 to-[#FFB008]/15 px-3 text-xs font-extrabold text-amber-300 transition hover:from-[#FF5A36]/25 hover:to-[#FFB008]/25 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>{isInstalling ? "Memasang..." : "Install Aplikasi DR"}</span>
            </button>
          )}
          {user ? (
            <Link
              href="/profil"
              className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-2.5 ring-1 ring-white/[0.08] transition hover:bg-white/[0.08]"
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#FE2C55]/60"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FE2C55] to-[#FF951A] text-xs font-extrabold text-white">
                  {getInitials(user.fullName)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">
                  {user.fullName}
                </p>
                <p className="truncate text-[11px] text-zinc-400">
                  {user.email}
                </p>
              </div>
            </Link>
          ) : (
            <div className="space-y-2.5 rounded-2xl bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-3.5 ring-1 ring-white/10">
              <p className="text-xs leading-relaxed text-zinc-300">
                Masuk untuk like, komentar, simpan video favorit & ikuti kreator.
              </p>
              <a
                href={`/api/auth/google?next=${encodeURIComponent(pathname || "/")}`}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FE2C55] to-[#FF7828] px-4 text-xs font-extrabold text-white shadow-[0_6px_20px_rgba(254,44,85,0.35)] transition hover:brightness-110"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk dengan Google</span>
              </a>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {children}
      </div>

      {/* Mobile Sticky Bottom Navigation Bar (Solid dark — zero backdrop-blur GPU drain) */}
      {!hideMobileBottomNav && (
        <nav
          aria-label="Navigasi utama"
          className="safe-pb fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#07070a]/96 lg:hidden"
        >
          <div className="mx-auto grid h-[60px] max-w-md grid-cols-5 items-center px-1">
            <Link
              href="/"
              prefetch={true}
              onClick={() => handleNavClick("/")}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition active:scale-95 ${
                isHome ? "text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Home className={`h-5 w-5 ${isHome ? "fill-white/15 text-white" : ""}`} />
              <span>Beranda</span>
            </Link>

            <Link
              href="/jelajah"
              prefetch={true}
              onClick={() => handleNavClick("/jelajah")}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition active:scale-95 ${
                isJelajah ? "text-[#25F4EE]" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Search className="h-5 w-5" />
              <span>Cari</span>
            </Link>

            {/* Iconic Center TikTok Plus Button */}
            <div className="flex items-center justify-center">
              <button
                type="button"
                onPointerEnter={preloadSubmitModal}
                onTouchStart={preloadSubmitModal}
                onClick={() => setIsSubmitOpen(true)}
                aria-label="Bagikan video YouTube"
                className="group relative flex h-9 w-12 items-center justify-center rounded-xl transition active:scale-95"
              >
                <span className="absolute inset-y-0 left-0 w-9 rounded-xl bg-[#FFB008]" />
                <span className="absolute inset-y-0 right-0 w-9 rounded-xl bg-[#F97316]" />
                <span className="relative flex h-9 w-10 items-center justify-center rounded-xl bg-white text-zinc-950 shadow-md">
                  <Plus className="h-5 w-5 stroke-[3]" />
                </span>
              </button>
            </div>

            {user ? (
              <Link
                href="/ikuti"
                prefetch={true}
                onClick={() => handleNavClick("/ikuti")}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition active:scale-95 ${
                  isIkuti ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Users className={`h-5 w-5 ${isIkuti ? "text-[#FFB008]" : ""}`} />
                <span>Mengikuti</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setIsFollowingLoginOpen(true)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition active:scale-95 ${
                  isIkuti ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Users className={`h-5 w-5 ${isIkuti ? "text-[#FFB008]" : ""}`} />
                <span>Mengikuti</span>
              </button>
            )}

            <Link
              href="/profil"
              prefetch={true}
              onClick={() => handleNavClick("/profil")}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition active:scale-95 ${
                isProfil ? "text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className={`h-6 w-6 rounded-full object-cover ring-2 ${
                    isProfil ? "ring-[#FE2C55]" : "ring-white/25"
                  }`}
                />
              ) : (
                <UserCircle2 className="h-6 w-6" />
              )}
              <span>{user ? "Profil" : "Masuk"}</span>
            </Link>
          </div>
        </nav>
      )}

      {/* Lazy-Loaded Submit YouTube Video Modal (Only mounted when open) */}
      {isSubmitOpen && (
        <SubmitVideoModal
          isOpen={true}
          isLoggedIn={Boolean(user)}
          onClose={() => setIsSubmitOpen(false)}
          onVideoSubmitted={onVideoSubmitted}
        />
      )}

      {/* Compact Google Sign-In Popup when Guest clicks "Mengikuti" */}
      <GoogleLoginPopup
        isOpen={isFollowingLoginOpen}
        onClose={() => setIsFollowingLoginOpen(false)}
        nextPath="/ikuti"
      />
    </div>
  );
}
