"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  Loader2,
  Maximize2,
  MessageCircle,
  Minimize2,
  Music2,
  Plus,
  Search,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { VIDEO_CATEGORIES, type YouTubeVideoItem } from "@/lib/youtube";
import {
  YouTubeTikTokPlayer,
  type YouTubeTikTokPlayerHandle,
} from "@/components/tiktok/YouTubeTikTokPlayer";
import { DrLogo } from "@/components/ui/DrLogo";
import {
  TikTokNavShell,
  type SessionUserMini,
} from "@/components/tiktok/TikTokNavShell";
import { formatCompactCount, getInitials } from "@/components/tiktok/formatters";
import type { LoginPromptReason } from "@/components/tiktok/GoogleLoginPopup";

const GoogleLoginPopup = dynamic(
  () =>
    import("@/components/tiktok/GoogleLoginPopup").then(
      (m) => m.GoogleLoginPopup
    ),
  { ssr: false }
);

const ShareVideoSheet = dynamic(
  () =>
    import("@/components/tiktok/ShareVideoSheet").then(
      (m) => m.ShareVideoSheet
    ),
  { ssr: false }
);

type FeedSlideItem = {
  type: "video";
  key: string;
  video: YouTubeVideoItem;
  videoIdx: number;
};

const CommentsDrawer = dynamic(
  () =>
    import("@/components/tiktok/CommentsDrawer").then((m) => m.CommentsDrawer),
  { ssr: false }
);

const AiVibeDrawer = dynamic(
  () => import("@/components/tiktok/AiVibeDrawer").then((m) => m.AiVibeDrawer),
  { ssr: false }
);

interface TikTokFeedClientProps {
  initialVideos: YouTubeVideoItem[];
  initialCategory?: string;
  initialTab?: "fyp" | "following";
  initialUser: SessionUserMini | null;
}

export function TikTokFeedClient({
  initialVideos,
  initialCategory = "fyp",
  initialTab = "fyp",
  initialUser,
}: TikTokFeedClientProps) {
  const router = useRouter();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const categoryRailRef = useRef<HTMLDivElement | null>(null);
  const chipDragRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const slideRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const playerHandlesRef = useRef<Map<number, YouTubeTikTokPlayerHandle>>(
    new Map()
  );
  const hasSwipedRef = useRef(false);

  const [videos, setVideos] = useState<YouTubeVideoItem[]>(initialVideos);
  const [activeIndex, setActiveIndex] = useState(0);
  const [category, setCategory] = useState(initialCategory);
  const [tab, setTab] = useState<"fyp" | "following">(initialTab);
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSwitchingFeed, setIsSwitchingFeed] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [commentVideo, setCommentVideo] = useState<YouTubeVideoItem | null>(null);
  const [loginPromptReason, setLoginPromptReason] =
    useState<LoginPromptReason | null>(null);
  const [shareVideo, setShareVideo] = useState<YouTubeVideoItem | null>(null);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [aiPlaylistLabel, setAiPlaylistLabel] = useState<string | null>(null);
  const [isActiveFullscreen, setIsActiveFullscreen] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollIdleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    showLogin?: boolean;
  } | null>(null);

  // Pure video feed items — AdSense Auto Ads (loaded in layout.tsx) handles ads automatically without fake/empty ad slides
  const feedItems = useMemo<FeedSlideItem[]>(
    () =>
      videos.map((video, videoIdx) => ({
        type: "video",
        key: `v-${video.youtubeId}-${videoIdx}`,
        video,
        videoIdx,
      })),
    [videos]
  );

  const activeSlide = feedItems[activeIndex] ?? null;
  const activeVideo = activeSlide ? activeSlide.video : null;

  const handleToggleMute = useCallback(() => {
    setIsMuted((m) => !m);
  }, []);

  const handleFeedScroll = useCallback(() => {
    setIsScrolling((prev) => (prev ? prev : true));
    if (scrollIdleTimerRef.current) {
      clearTimeout(scrollIdleTimerRef.current);
    }
    scrollIdleTimerRef.current = setTimeout(() => {
      setIsScrolling(false);
      scrollIdleTimerRef.current = null;
    }, 180);
  }, []);

  useEffect(() => {
    return () => {
      if (scrollIdleTimerRef.current) {
        clearTimeout(scrollIdleTimerRef.current);
      }
    };
  }, []);

  // Enable smooth horizontal mouse-wheel sliding on the category chip bar (Desktop Web)
  useEffect(() => {
    const rail = categoryRailRef.current;
    if (!rail) return;
    const onWheel = (e: WheelEvent) => {
      if (rail.scrollWidth <= rail.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        rail.scrollLeft += e.deltaY;
      }
    };
    rail.addEventListener("wheel", onWheel, { passive: false });
    return () => rail.removeEventListener("wheel", onWheel);
  }, []);

  const handleChipRailPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const rail = categoryRailRef.current;
    if (!rail) return;
    chipDragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: rail.scrollLeft,
      moved: false,
    };
  };

  const handleChipRailPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!chipDragRef.current.active) return;
    const rail = categoryRailRef.current;
    if (!rail) return;
    const dx = e.clientX - chipDragRef.current.startX;
    if (Math.abs(dx) > 4) {
      chipDragRef.current.moved = true;
    }
    if (chipDragRef.current.moved) {
      rail.scrollLeft = chipDragRef.current.startScrollLeft - dx;
    }
  };

  const handleChipRailPointerEnd = () => {
    chipDragRef.current.active = false;
  };

  const handleChipRailClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (chipDragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      chipDragRef.current.moved = false;
    }
  };

  // Ensure fullscreen state always resets cleanly when switching slides
  useEffect(() => {
    if (activeIndex > 0) {
      hasSwipedRef.current = true;
    }
    setIsActiveFullscreen(false);
  }, [activeIndex]);

  const showToast = useCallback((message: string, showLogin = false) => {
    setToast({ message, showLogin });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(
      () => setToast(null),
      toast.showLogin ? 4800 : 3000
    );
    return () => window.clearTimeout(t);
  }, [toast]);

  // Observe which slide is currently snapped in viewport
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = Number(entry.target.getAttribute("data-index"));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      {
        root: container,
        threshold: [0.6, 0.85],
      }
    );

    slideRefs.current.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [feedItems]);

  // Infinite Auto-Refill when user reaches near the end of feed
  const loadMoreVideos = useCallback(async () => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const exclude = videos
        .slice(-60)
        .map((v) => v.youtubeId)
        .join(",");
      const res = await fetch(
        `/api/videos/feed?category=${encodeURIComponent(category)}&tab=${encodeURIComponent(
          tab
        )}&page=${page}&exclude=${encodeURIComponent(exclude)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = (await res.json()) as { videos?: YouTubeVideoItem[] };
      const incoming = Array.isArray(data.videos) ? data.videos : [];
      if (incoming.length > 0) {
        setVideos((prev) => {
          const existingIds = new Set(prev.map((v) => v.youtubeId));
          const uniqueNew = incoming.filter((v) => !existingIds.has(v.youtubeId));
          return [...prev, ...uniqueNew];
        });
        setPage((p) => p + 1);
      }
    } catch {
      // silent retry on next scroll
    } finally {
      setIsLoadingMore(false);
    }
  }, [category, isLoadingMore, page, tab, videos]);

  useEffect(() => {
    if (
      feedItems.length > 0 &&
      activeIndex >= feedItems.length - 3 &&
      !isLoadingMore
    ) {
      void loadMoreVideos();
    }
  }, [activeIndex, feedItems.length, isLoadingMore, loadMoreVideos]);

  // Switch Category or Tab cleanly
  const switchFeed = useCallback(
    async (nextCat: string, nextTab: "fyp" | "following") => {
      setCategory(nextCat);
      setTab(nextTab);
      setIsSwitchingFeed(true);
      try {
        const res = await fetch(
          `/api/videos/feed?category=${encodeURIComponent(nextCat)}&tab=${encodeURIComponent(
            nextTab
          )}&page=0`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { videos?: YouTubeVideoItem[] };
        if (Array.isArray(data.videos) && data.videos.length > 0) {
          setVideos(data.videos);
          setActiveIndex(0);
          setPage(1);
          scrollContainerRef.current?.scrollTo({ top: 0, behavior: "instant" });
        }
      } finally {
        setIsSwitchingFeed(false);
      }
    },
    []
  );

  // Scroll helpers for desktop Up/Down buttons and keyboard arrows
  const scrollToIndex = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(feedItems.length - 1, nextIndex));
      const el = slideRefs.current.get(clamped);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [feedItems.length]
  );

  // Keyboard shortcuts (Up/Down/M/L/C)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        scrollToIndex(activeIndex - 1);
      } else if (e.key.toLowerCase() === "m") {
        setIsMuted((m) => !m);
      } else if (e.key.toLowerCase() === "c" && activeVideo) {
        if (!initialUser) {
          setLoginPromptReason("comment");
        } else {
          setCommentVideo(activeVideo);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, activeVideo, initialUser, scrollToIndex]);

  const recordShare = useCallback((video: YouTubeVideoItem) => {
    setVideos((prev) =>
      prev.map((v) =>
        v.youtubeId === video.youtubeId
          ? { ...v, sharesCount: v.sharesCount + 1 }
          : v
      )
    );
    void fetch("/api/videos/interact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "share", youtubeId: video.youtubeId, video }),
    });
  }, []);

  // Optimistic Like / Bookmark / Follow / Share handler
  const handleInteract = useCallback(
    async (
      video: YouTubeVideoItem,
      action: "like" | "bookmark" | "follow" | "share",
      forceLikeOnly = false
    ) => {
      if (forceLikeOnly && video.isLiked) {
        return; // Double tap on already-liked video keeps it liked!
      }

      if (action === "share") {
        const shareUrl = `${window.location.origin}/watch/${video.youtubeId}`;
        if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
          try {
            await navigator.share({
              title: video.title,
              text: "Tonton video seru ini di Dapur Remaja!",
              url: shareUrl,
            });
            recordShare(video);
          } catch (err) {
            if (err instanceof Error && err.name === "AbortError") {
              return;
            }
            setShareVideo(video);
          }
          return;
        }
        setShareVideo(video);
        return;
      }

      if (!initialUser) {
        setLoginPromptReason(action);
        return;
      }

      // Optimistic update
      setVideos((prev) =>
        prev.map((v) => {
          if (action === "follow") {
            if (v.channelHandle.toLowerCase() !== video.channelHandle.toLowerCase()) {
              return v;
            }
            return { ...v, isFollowing: !v.isFollowing };
          }
          if (v.youtubeId !== video.youtubeId) return v;
          if (action === "like") {
            const next = !v.isLiked;
            return {
              ...v,
              isLiked: next,
              likesCount: Math.max(0, v.likesCount + (next ? 1 : -1)),
            };
          }
          const next = !v.isBookmarked;
          return {
            ...v,
            isBookmarked: next,
            bookmarksCount: Math.max(0, v.bookmarksCount + (next ? 1 : -1)),
          };
        })
      );

      try {
        const res = await fetch("/api/videos/interact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, youtubeId: video.youtubeId, video }),
        });
        if (res.status === 401) {
          setLoginPromptReason(action);
        } else if (action === "follow" && res.ok) {
          const data = (await res.json()) as { active?: boolean };
          showToast(
            data.active
              ? `Mengikuti ${video.channelName}`
              : `Berhenti mengikuti ${video.channelName}`
          );
        } else if (action === "bookmark" && res.ok) {
          const data = (await res.json()) as { active?: boolean };
          showToast(
            data.active
              ? "Disimpan ke koleksi Favorit kamu!"
              : "Dihapus dari koleksi Favorit."
          );
        }
      } catch {
        showToast("Gagal menyinkronkan ke server.");
      }
    },
    [initialUser, recordShare, showToast]
  );

  const handleVideoSubmitted = useCallback((newVideo: YouTubeVideoItem) => {
    setVideos((prev) => [
      newVideo,
      ...prev.filter((v) => v.youtubeId !== newVideo.youtubeId),
    ]);
    setActiveIndex(0);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <TikTokNavShell
      initialUser={initialUser}
      onVideoSubmitted={handleVideoSubmitted}
    >
      <div className="relative h-[calc(100dvh-61px-env(safe-area-inset-bottom,0px))] w-full overflow-hidden bg-[#07070a] lg:h-[100dvh]">
        {/* Lightweight Desktop Cinema Aura (Pure CSS gradient — zero GPU blur overdraw) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_center,rgba(254,44,85,0.12)_0%,rgba(7,7,10,0.92)_68%)] lg:block"
        />

        {/* Top Floating Overlay: Tabs + Search + Category Mood Pills */}
        <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-col items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:pt-4">
          <div className="pointer-events-auto flex w-full max-w-2xl items-center justify-between gap-2">
            {/* Mobile Brand Pill (DR + DrLogo) */}
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1.5 ring-1 ring-white/15 lg:hidden"
            >
              <DrLogo size={20} />
            </Link>

            {/* Center Tabs: Ikuti | Kamu */}
            <div className="mx-auto flex items-center gap-1 rounded-full bg-black/65 p-1 ring-1 ring-white/15">
              <button
                type="button"
                onClick={() => void switchFeed(category, "following")}
                className={`min-h-[34px] rounded-full px-4 text-xs font-extrabold transition ${
                  tab === "following"
                    ? "bg-white text-zinc-950 shadow-sm"
                    : "text-white/75 hover:text-white"
                }`}
              >
                Ikuti
              </button>
              <button
                type="button"
                onClick={() => void switchFeed(category, "fyp")}
                className={`min-h-[34px] rounded-full px-4 text-xs font-extrabold transition ${
                  tab === "fyp"
                    ? "bg-gradient-to-r from-[#FE2C55] to-[#FF7828] text-white shadow-md"
                    : "text-white/75 hover:text-white"
                }`}
              >
                Kamu
              </button>
            </div>

            {/* Sound Toggle (Mute: X icon, Unmute: wave icon) */}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? "Nyalakan suara" : "Bisukan suara"}
              aria-pressed={!isMuted}
              className={`flex h-9 w-9 items-center justify-center rounded-full ring-1 transition active:scale-95 ${
                isMuted
                  ? "bg-black/65 text-white/85 ring-white/15 hover:bg-black/80"
                  : "bg-black/75 text-[#25F4EE] ring-white/25 hover:bg-black/85"
              }`}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            {/* Mobile Quick Search Button */}
            <button
              type="button"
              onClick={() => router.push("/jelajah")}
              aria-label="Cari video YouTube"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white ring-1 ring-white/15 transition hover:bg-black/80 lg:hidden"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>

          {/* Horizontal Scrollable Mood Chips + DR AI Button (Touch swipe + Desktop mouse drag & wheel slide, zero clipping) */}
          <div
            ref={categoryRailRef}
            onPointerDown={handleChipRailPointerDown}
            onPointerMove={handleChipRailPointerMove}
            onPointerUp={handleChipRailPointerEnd}
            onPointerLeave={handleChipRailPointerEnd}
            onPointerCancel={handleChipRailPointerEnd}
            onClickCapture={handleChipRailClickCapture}
            className="pointer-events-auto no-scrollbar flex w-full max-w-2xl cursor-grab touch-pan-x items-center gap-1.5 overflow-x-auto px-1 py-1.5 select-none active:cursor-grabbing"
          >
            <button
              type="button"
              onClick={() => setIsAiDrawerOpen(true)}
              className="flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-full bg-[#151822]/90 px-3 text-xs font-extrabold text-white ring-1 ring-[#25F4EE]/50 transition hover:brightness-110 active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#25F4EE]" />
              <span>{aiPlaylistLabel ? `AI: ${aiPlaylistLabel}` : "DR AI"}</span>
            </button>
            {VIDEO_CATEGORIES.map((cat) => {
              const active = category === cat.id && !aiPlaylistLabel;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setAiPlaylistLabel(null);
                    void switchFeed(cat.id, "fyp");
                  }}
                  className={`flex min-h-[32px] shrink-0 items-center gap-1 rounded-full px-3 text-xs font-bold transition active:scale-95 ${
                    active
                      ? `bg-gradient-to-r ${cat.accent} text-white ring-1 ring-white/30`
                      : "bg-black/65 text-zinc-200 ring-1 ring-white/15 hover:bg-black/80"
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Loading Overlay when Switching Category */}
        {isSwitchingFeed && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/65">
            <div className="flex items-center gap-2.5 rounded-full bg-[#121218] px-5 py-3 text-sm font-bold text-white ring-1 ring-white/15 shadow-2xl">
              <Loader2 className="h-4 w-4 animate-spin text-[#FE2C55]" />
              <span>Menyiapkan video seru...</span>
            </div>
          </div>
        )}

        {/* Vertical Snap Feed Container (No scroll-smooth on touch container for instant native snap) */}
        <div
          ref={scrollContainerRef}
          onScroll={handleFeedScroll}
          className="no-scrollbar h-full w-full snap-y snap-mandatory overflow-y-scroll overscroll-y-contain"
        >
          {feedItems.map((item, idx) => {
            const isActive = idx === activeIndex;
            // Virtualize heavy slide content: mount only active + immediate neighbors (max 3 slides in DOM)
            const shouldMountSlide = Math.abs(idx - activeIndex) <= 1;
            const video = item.video;

            return (
              <section
                key={item.key}
                data-index={idx}
                data-slide-type="video"
                ref={(el) => {
                  if (el) slideRefs.current.set(idx, el as HTMLDivElement);
                  else slideRefs.current.delete(idx);
                }}
                style={{ contain: "layout style paint" }}
                className="relative flex h-full w-full snap-start snap-always items-center justify-center bg-black lg:bg-transparent lg:px-6 lg:pt-24 lg:pb-6"
              >
                {shouldMountSlide ? (
                  /* Video Stage Card (Full-bleed on Mobile, Crisp 9:16 Cinema Frame on Desktop) */
                  <div className="relative h-full w-full overflow-hidden bg-black lg:aspect-[9/16] lg:h-full lg:max-h-[820px] lg:w-auto lg:rounded-[28px] lg:shadow-[0_24px_80px_rgba(0,0,0,0.85)] lg:ring-1 lg:ring-white/15">
                    <YouTubeTikTokPlayer
                      ref={(handle) => {
                        if (handle) playerHandlesRef.current.set(idx, handle);
                        else playerHandlesRef.current.delete(idx);
                      }}
                      youtubeId={video.youtubeId}
                      title={video.title}
                      thumbnailUrl={video.thumbnailUrl}
                      isShort={video.isShort}
                      isActive={isActive}
                      isMuted={isMuted}
                      onToggleMute={handleToggleMute}
                      onDoubleTapLike={() =>
                        void handleInteract(video, "like", true)
                      }
                      hideTopFullscreenButton={true}
                      mountDelayMs={idx === 0 && !hasSwipedRef.current ? 0 : 120}
                      isScrolling={isScrolling}
                      onFullscreenChange={
                        isActive ? setIsActiveFullscreen : undefined
                      }
                    />

                    {/* Bottom-Left Metadata Overlay (Creator, Caption, Hashtags, Audio Ticker) */}
                    <div className="pointer-events-none absolute right-20 bottom-6 left-4 z-20 space-y-2 sm:left-5">
                      <div className="pointer-events-auto flex items-center gap-2">
                        <Link
                          href={`/jelajah?q=${encodeURIComponent(video.channelName)}`}
                          className="font-display text-sm font-extrabold text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.9)] hover:underline"
                        >
                          {video.channelHandle}
                        </Link>
                        <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white/95 ring-1 ring-white/15">
                          YouTube
                        </span>
                      </div>

                      <p className="pointer-events-auto line-clamp-2 text-sm leading-snug font-medium text-white/95 [text-shadow:0_1px_4px_rgba(0,0,0,0.95)]">
                        {video.title}
                      </p>

                      {/* Clickable Hashtags (deduplicated to prevent duplicate React keys) */}
                      <div className="pointer-events-auto flex flex-wrap gap-1.5">
                        {Array.from(
                          new Set(
                            video.tags
                              .map((t) => t.trim())
                              .filter(Boolean)
                          )
                        )
                          .slice(0, 3)
                          .map((tag) => (
                            <Link
                              key={`${video.youtubeId}-tag-${tag.toLowerCase()}`}
                              href={`/jelajah?q=${encodeURIComponent(tag)}`}
                              className="text-xs font-bold text-[#25F4EE] [text-shadow:0_1px_3px_rgba(0,0,0,0.95)] hover:underline"
                            >
                              #{tag}
                            </Link>
                          ))}
                      </div>

                      {/* Sound Ticker */}
                      <div className="flex items-center gap-2 text-xs text-white/85">
                        <Music2 className="h-3.5 w-3.5 shrink-0 text-[#FFB008]" />
                        <span className="truncate font-medium [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                          Suara asli — {video.channelName}
                        </span>
                      </div>
                    </div>

                    {/* Right Floating Action Rail (Zero backdrop-blur for 60fps mobile video; adapts on short Android viewports) */}
                    <div className="absolute right-2.5 bottom-6 z-20 flex flex-col items-center gap-2.5 [@media(max-height:680px)]:gap-1.5 sm:right-3.5 sm:gap-3.5">
                      {/* Like Button */}
                      <button
                        type="button"
                        onClick={() => void handleInteract(video, "like")}
                        aria-label="Sukai video"
                        className="group flex flex-col items-center gap-1 transition active:scale-90"
                      >
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                            video.isLiked
                              ? "bg-[#FE2C55]/30 text-[#FE2C55] ring-1 ring-[#FE2C55]/60"
                              : "bg-black/55 text-white ring-1 ring-white/15 group-hover:bg-black/75"
                          }`}
                        >
                          <Heart
                            className={`h-6 w-6 transition-transform ${
                              video.isLiked
                                ? "scale-110 fill-[#FE2C55] text-[#FE2C55]"
                                : ""
                            }`}
                          />
                        </div>
                        <span className="font-mono-num text-[11px] font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.95)]">
                          {formatCompactCount(video.likesCount)}
                        </span>
                      </button>

                      {/* Comments Button */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!initialUser) {
                            setLoginPromptReason("comment");
                          } else {
                            setCommentVideo(video);
                          }
                        }}
                        aria-label="Buka komentar"
                        className="group flex flex-col items-center gap-1 transition active:scale-90"
                      >
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/15 transition group-hover:bg-black/75">
                          <MessageCircle className="h-6 w-6" />
                        </div>
                        <span className="font-mono-num text-[11px] font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.95)]">
                          {formatCompactCount(video.commentsCount)}
                        </span>
                      </button>

                      {/* Bookmark / Save Button */}
                      <button
                        type="button"
                        onClick={() => void handleInteract(video, "bookmark")}
                        aria-label="Simpan video"
                        className="group flex flex-col items-center gap-1 transition active:scale-90"
                      >
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                            video.isBookmarked
                              ? "bg-amber-400/30 text-amber-400 ring-1 ring-amber-400/60"
                              : "bg-black/55 text-white ring-1 ring-white/15 group-hover:bg-black/75"
                          }`}
                        >
                          <Bookmark
                            className={`h-6 w-6 ${
                              video.isBookmarked ? "fill-amber-400 text-amber-400" : ""
                            }`}
                          />
                        </div>
                        <span className="font-mono-num text-[11px] font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.95)]">
                          {formatCompactCount(video.bookmarksCount)}
                        </span>
                      </button>

                      {/* Share Button */}
                      <button
                        type="button"
                        onClick={() => void handleInteract(video, "share")}
                        aria-label="Bagikan video"
                        className="group flex flex-col items-center gap-1 transition active:scale-90"
                      >
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/15 transition group-hover:bg-black/75">
                          <Share2 className="h-5 w-5" />
                        </div>
                        <span className="font-mono-num text-[11px] font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.95)]">
                          {formatCompactCount(video.sharesCount)}
                        </span>
                      </button>

                      {/* Fullscreen Toggle Button (Direct imperative call — NEVER triggers on scroll) */}
                      <button
                        type="button"
                        onClick={() => {
                          if (isActive) {
                            playerHandlesRef.current.get(idx)?.toggleFullscreen();
                          }
                        }}
                        aria-label={
                          isActiveFullscreen
                            ? "Keluar dari layar penuh"
                            : video.isShort
                              ? "Layar penuh vertikal"
                              : "Layar penuh lanskap"
                        }
                        className="group flex flex-col items-center gap-1 transition active:scale-90"
                      >
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/15 transition group-hover:bg-black/75">
                          {isActiveFullscreen ? (
                            <Minimize2 className="h-5 w-5" />
                          ) : (
                            <Maximize2 className="h-5 w-5" />
                          )}
                        </div>
                        <span className="text-[10px] font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.95)]">
                          {isActiveFullscreen ? "Kecilkan" : "Penuh"}
                        </span>
                      </button>

                      {/* Real YouTube Uploader Avatar + Direct Follow in DR (No YouTube external link) */}
                      <div className="relative mt-0.5 mb-2">
                        <Link
                          href={`/jelajah?q=${encodeURIComponent(video.channelName)}`}
                          title={`Lihat video dari ${video.channelName}`}
                          aria-label={`Lihat profil kreator ${video.channelName} di DR`}
                          className="block h-11 w-11 overflow-hidden rounded-full bg-zinc-900 ring-2 ring-white/90 transition active:scale-95"
                        >
                          {video.channelAvatar ? (
                            <img
                              src={video.channelAvatar}
                              alt={video.channelName}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FE2C55] via-[#FF5A36] to-[#FFB008] text-xs font-black text-white">
                              {getInitials(video.channelName)}
                            </div>
                          )}
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleInteract(video, "follow")}
                          aria-label={
                            video.isFollowing
                              ? `Berhenti mengikuti ${video.channelName}`
                              : `Ikuti ${video.channelName} di DR`
                          }
                          title={
                            video.isFollowing
                              ? `Mengikuti ${video.channelName}`
                              : `Ikuti ${video.channelName}`
                          }
                          className={`absolute -bottom-2 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full shadow-md ring-2 ring-black/70 transition active:scale-90 ${
                            video.isFollowing
                              ? "bg-emerald-500 text-white"
                              : "bg-[#FE2C55] text-white hover:scale-110"
                          }`}
                        >
                          {video.isFollowing ? (
                            <Check className="h-3 w-3 stroke-[3]" />
                          ) : (
                            <Plus className="h-3 w-3 stroke-[3]" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </section>
            );
          })}

          {isLoadingMore && (
            <div className="flex h-24 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#FE2C55]" />
            </div>
          )}
        </div>

        {/* Desktop Up / Down Floating Navigation Controls */}
        <div className="pointer-events-auto fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex - 1)}
            disabled={activeIndex <= 0}
            aria-label="Video sebelumnya"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20 disabled:opacity-30"
          >
            <ChevronUp className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex + 1)}
            disabled={activeIndex >= feedItems.length - 1}
            aria-label="Video selanjutnya"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20 disabled:opacity-30"
          >
            <ChevronDown className="h-6 w-6" />
          </button>
        </div>

        {/* Floating Toast Notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-[74px] left-1/2 z-50 flex w-[calc(100%-24px)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/15 bg-[#14141d]/95 px-4 py-3 text-xs text-white shadow-[0_16px_48px_rgba(0,0,0,0.75)] lg:bottom-8"
          >
            <div className="min-w-0 flex-1 leading-snug font-semibold text-zinc-100">
              {toast.message}
            </div>
            {toast.showLogin && (
              <a
                href="/api/auth/google?next=/"
                className="shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#FE2C55] to-[#FF7828] px-3.5 py-2 text-[11px] font-extrabold text-white shadow-md transition hover:brightness-110 active:scale-95"
              >
                Masuk Google
              </a>
            )}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Tutup notifikasi"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-zinc-400 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Lazy-Loaded Comments Drawer (Only mounted when open) */}
        {commentVideo && (
          <CommentsDrawer
            video={commentVideo}
            isOpen={true}
            isLoggedIn={Boolean(initialUser)}
            onClose={() => setCommentVideo(null)}
            onCommentAdded={(ytId) => {
              setVideos((prev) =>
                prev.map((v) =>
                  v.youtubeId === ytId
                    ? { ...v, commentsCount: v.commentsCount + 1 }
                    : v
                )
              );
            }}
          />
        )}

        {/* Lazy-Loaded DR AI Vibe DJ & Video Check Drawer (Only mounted when open) */}
        {isAiDrawerOpen && (
          <AiVibeDrawer
            video={activeVideo}
            isOpen={true}
            onClose={() => setIsAiDrawerOpen(false)}
            onApplyPlaylist={(aiVideos, vibeTitle) => {
              if (aiVideos.length === 0) return;
              setVideos(aiVideos);
              setActiveIndex(0);
              setAiPlaylistLabel(vibeTitle);
              scrollContainerRef.current?.scrollTo({
                top: 0,
                behavior: "instant",
              });
              showToast(`Playlist DR AI "${vibeTitle}" siap diputar!`);
            }}
          />
        )}
        {/* Compact Google Sign-In Popup (Love, Komentar, Bookmark, Follow) — lazy loaded only when needed */}
        {loginPromptReason !== null && (
          <GoogleLoginPopup
            isOpen={true}
            onClose={() => setLoginPromptReason(null)}
            nextPath="/"
            reason={loginPromptReason}
          />
        )}

        {/* Fallback Share Sheet (lazy loaded only when Web Share API unavailable) */}
        {shareVideo && (
          <ShareVideoSheet
            video={shareVideo}
            onClose={() => setShareVideo(null)}
            onShared={(sharedVideo) => {
              recordShare(sharedVideo);
            }}
          />
        )}
      </div>
    </TikTokNavShell>
  );
}
