"use client";

import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Maximize2, Minimize2, Pause, Play } from "lucide-react";

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  getIframe?: () => HTMLIFrameElement;
  unloadModule?: (moduleName: string) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    config: {
      videoId: string;
      width?: number | string;
      height?: number | string;
      playerVars?: Record<string, string | number | undefined>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
    __drYtApiPromise?: Promise<YTNamespace>;
  }
}

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("SSR"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (window.__drYtApiPromise) {
    return window.__drYtApiPromise;
  }

  window.__drYtApiPromise = new Promise<YTNamespace>((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      if (window.YT) resolve(window.YT);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return window.__drYtApiPromise;
}

function formatPlaybackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

interface HeartBurst {
  id: number;
  x: number;
  y: number;
  rotate: number;
}

export interface YouTubeTikTokPlayerHandle {
  toggleFullscreen: () => void;
  exitFullscreen: () => void;
}

interface YouTubeTikTokPlayerProps {
  youtubeId: string;
  title: string;
  thumbnailUrl: string;
  isShort: boolean;
  isActive: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  onDoubleTapLike: () => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  fullscreenButtonPositionClass?: string;
  hideTopFullscreenButton?: boolean;
  /** Slight debounce before spawning YT iframe on rapid swipes (0ms for initial slide) */
  mountDelayMs?: number;
  /** True while the parent feed container is actively scrolling */
  isScrolling?: boolean;
  onFullscreenChange?: (isFullscreen: boolean) => void;
}

const YouTubeTikTokPlayerInner = forwardRef<
  YouTubeTikTokPlayerHandle,
  YouTubeTikTokPlayerProps
>(function YouTubeTikTokPlayer(
  {
    youtubeId,
    title,
    thumbnailUrl,
    isShort,
    isActive,
    isMuted,
    onDoubleTapLike,
    onPlayStateChange,
    fullscreenButtonPositionClass = "top-4 right-4",
    hideTopFullscreenButton = false,
    mountDelayMs = 120,
    isScrolling = false,
    onFullscreenChange,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const progressTrackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressThumbRef = useRef<HTMLDivElement | null>(null);
  const durationRef = useRef<number>(0);
  const isScrubbingRef = useRef<boolean>(false);
  const seekLockUntilRef = useRef<number>(0);
  const scrubHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fsControlTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealVideoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const lastTapRef = useRef<number>(0);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const didDragRef = useRef(false);
  const lastScrollAtRef = useRef<number>(0);
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const appliedMuteRef = useRef<boolean>(isMuted);
  const isPausedByUserRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  // True only after YouTube playback starts cleanly
  const [isVideoVisible, setIsVideoVisible] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  isPausedByUserRef.current = isPausedByUser;
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCssFullscreen, setIsCssFullscreen] = useState(false);
  const [isCssLandscapeRotated, setIsCssLandscapeRotated] = useState(false);
  const [showFsControls, setShowFsControls] = useState(false);
  const [hearts, setHearts] = useState<HeartBurst[]>([]);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [seekPreview, setSeekPreview] = useState<{
    currentSec: number;
    durationSec: number;
  } | null>(null);

  // Landscape videos use clean 16:9 contain (prevents 320%-wide iframe bloat on smartphones)
  const effectiveFillMode: "cover" | "contain" = isShort ? "cover" : "contain";

  const clearFsControlTimer = useCallback(() => {
    if (fsControlTimerRef.current) {
      clearTimeout(fsControlTimerRef.current);
      fsControlTimerRef.current = null;
    }
  }, []);

  const revealFsControlsTemporarily = useCallback(
    (durationMs = 2600) => {
      setShowFsControls(true);
      clearFsControlTimer();
      fsControlTimerRef.current = setTimeout(() => {
        setShowFsControls(false);
        fsControlTimerRef.current = null;
      }, durationMs);
    },
    [clearFsControlTimer]
  );

  const clearRevealVideoTimer = useCallback(() => {
    if (revealVideoTimerRef.current) {
      clearTimeout(revealVideoTimerRef.current);
      revealVideoTimerRef.current = null;
    }
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      clearFsControlTimer();
      clearRevealVideoTimer();
      if (tapTimerRef.current) {
        clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      if (scrubHideTimerRef.current) {
        clearTimeout(scrubHideTimerRef.current);
        scrubHideTimerRef.current = null;
      }
    };
  }, [clearFsControlTimer, clearRevealVideoTimer]);

  // Immediately suppress any pending tap or pause Play icon while feed is scrolling
  useEffect(() => {
    if (isScrolling) {
      lastScrollAtRef.current = Date.now();
      if (tapTimerRef.current) {
        clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      setIsPausedByUser(false);
    } else if (lastScrollAtRef.current > 0) {
      lastScrollAtRef.current = Date.now();
    }
  }, [isScrolling]);

  // Entering fullscreen: reveal controls and auto-hide them slowly. Outside fullscreen the
  // maximize button stays visible at all times.
  useEffect(() => {
    if (isFullscreen) {
      if (tapTimerRef.current) {
        clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      revealFsControlsTemporarily(3200);
      return;
    }
    clearFsControlTimer();
    setShowFsControls(false);
  }, [isFullscreen, revealFsControlsTemporarily, clearFsControlTimer]);

  const exitFullscreenState = useCallback(async () => {
    try {
      const orient = screen.orientation as ScreenOrientation & {
        unlock?: () => void;
      };
      orient?.unlock?.();
    } catch {
      // ignore
    }

    if (typeof document !== "undefined") {
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // ignore
        }
      } else {
        const docWithWebkit = document as Document & {
          webkitExitFullscreen?: () => Promise<void> | void;
        };
        if (docWithWebkit.webkitExitFullscreen) {
          try {
            await docWithWebkit.webkitExitFullscreen();
          } catch {
            // ignore
          }
        }
      }
    }

    setIsFullscreen(false);
    setIsCssFullscreen(false);
    setIsCssLandscapeRotated(false);
    clearFsControlTimer();
    setShowFsControls(false);
  }, [clearFsControlTimer]);

  // Mount YouTube IFrame Player ONLY when slide is active (with short swipe debounce)
  useEffect(() => {
    if (!isActive) {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
      if (hostRef.current) {
        hostRef.current.innerHTML = "";
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
      if (progressThumbRef.current) {
        progressThumbRef.current.style.left = "0%";
      }
      durationRef.current = 0;
      isScrubbingRef.current = false;
      seekLockUntilRef.current = 0;
      setIsScrubbing(false);
      setSeekPreview(null);
      clearRevealVideoTimer();
      setIsReady(false);
      setIsPlaying(false);
      setIsVideoVisible(false);
      setIsPausedByUser(false);
      setIsFullscreen(false);
      setIsCssFullscreen(false);
      setIsCssLandscapeRotated(false);
      clearFsControlTimer();
      setShowFsControls(false);
      return;
    }

    let cancelled = false;
    let fallbackPlayTimer: ReturnType<typeof setTimeout> | null = null;

    const mountPlayer = () => {
      void loadYouTubeIframeApi()
        .then((YT) => {
          if (cancelled || !hostRef.current) return;
          const mountEl = document.createElement("div");
          mountEl.className = "h-full w-full";
          hostRef.current.innerHTML = "";
          hostRef.current.appendChild(mountEl);

          const initialMute = isMutedRef.current;
          appliedMuteRef.current = initialMute;

          playerRef.current = new YT.Player(mountEl, {
            videoId: youtubeId,
            width: "100%",
            height: "100%",
            playerVars: {
              autoplay: 1,
              mute: initialMute ? 1 : 0,
              controls: 0,
              disablekb: 1,
              fs: 0,
              iv_load_policy: 3,
              modestbranding: 1,
              playsinline: 1,
              rel: 0,
              cc_load_policy: 0,
              origin:
                typeof window !== "undefined"
                  ? window.location.origin
                  : undefined,
            },
            events: {
              onReady: (event) => {
                if (cancelled) return;
                setIsReady(true);
                // Force-disable CC so subtitles never auto-appear (YouTube may
                // still auto-enable them from viewer preferences).
                try {
                  event.target.unloadModule?.("captions");
                } catch {
                  // ignore
                }
                try {
                  const iframe = event.target.getIframe?.();
                  if (iframe) {
                    iframe.setAttribute(
                      "allow",
                      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    );
                    iframe.setAttribute("loading", "eager");
                  }
                } catch {
                  // ignore
                }
                // DO NOT call setVolume/mute/unMute/playVideo here — calling them wakes YouTube's
                // center || HUD overlay for 3 seconds! Let autoplay=1 start cleanly in autohide mode.
                // Only fall back if browser blocked unmuted autoplay after 1s.
                fallbackPlayTimer = setTimeout(() => {
                  if (cancelled || isPausedByUserRef.current) return;
                  try {
                    const st = event.target.getPlayerState();
                    if (st !== 1 && st !== 3) {
                      if (!isMutedRef.current) {
                        event.target.mute();
                        appliedMuteRef.current = true;
                      }
                      event.target.playVideo();
                    }
                  } catch {
                    // ignore
                  }
                }, 1000);
              },
              onStateChange: (event) => {
                if (cancelled) return;
                // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
                if (event.data === 1) {
                  if (fallbackPlayTimer) {
                    clearTimeout(fallbackPlayTimer);
                    fallbackPlayTimer = null;
                  }
                  // Keep CC off every time playback starts.
                  try {
                    event.target.unloadModule?.("captions");
                  } catch {
                    // ignore
                  }
                  setIsPlaying(true);
                  setIsPausedByUser(false);
                  onPlayStateChange?.(true);
                  clearRevealVideoTimer();
                  revealVideoTimerRef.current = setTimeout(() => {
                    if (!cancelled) {
                      setIsVideoVisible(true);
                    }
                    revealVideoTimerRef.current = null;
                  }, 120);
                } else if (event.data === 2) {
                  clearRevealVideoTimer();
                  setIsPlaying(false);
                  setIsVideoVisible(false);
                  onPlayStateChange?.(false);
                } else if (event.data === 0) {
                  // Manual loop without playlist param (prevents YouTube Prev/Play/Next overlay)
                  try {
                    event.target.seekTo(0, true);
                  } catch {
                    // ignore
                  }
                  event.target.playVideo();
                }
              },
            },
          });
        })
        .catch(() => {
          // fallback handled by poster
        });
    };

    const delayTimer =
      mountDelayMs > 0 ? window.setTimeout(mountPlayer, mountDelayMs) : null;
    if (mountDelayMs <= 0) {
      mountPlayer();
    }

    return () => {
      cancelled = true;
      clearRevealVideoTimer();
      if (fallbackPlayTimer) {
        clearTimeout(fallbackPlayTimer);
      }
      if (delayTimer !== null) {
        window.clearTimeout(delayTimer);
      }
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
      if (hostRef.current) {
        hostRef.current.innerHTML = "";
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, youtubeId]);

  // Sync mute state ONLY when user explicitly toggles global sound (never on initial mount so HUD stays asleep)
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isReady) return;
    if (isMuted === appliedMuteRef.current) return;
    appliedMuteRef.current = isMuted;
    try {
      if (isMuted) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(100);
        if (!isPausedByUserRef.current) {
          player.playVideo();
        }
      }
    } catch {
      // ignore
    }
  }, [isMuted, isReady]);

  const applyProgressDom = useCallback((ratio: number) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${clamped})`;
    }
    if (progressThumbRef.current) {
      progressThumbRef.current.style.left = `${clamped * 100}%`;
    }
  }, []);

  const getPlayerDuration = useCallback((): number => {
    const player = playerRef.current;
    if (player) {
      try {
        const d = player.getDuration();
        if (Number.isFinite(d) && d > 0) {
          durationRef.current = d;
          return d;
        }
      } catch {
        // ignore
      }
    }
    return durationRef.current;
  }, []);

  const getRatioFromPointer = useCallback(
    (clientX: number, clientY: number): number => {
      const track = progressTrackRef.current;
      if (!track) return 0;
      const rect = track.getBoundingClientRect();
      if (isCssLandscapeRotated) {
        if (rect.height <= 0) return 0;
        return Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      }
      if (rect.width <= 0) return 0;
      return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    },
    [isCssLandscapeRotated]
  );

  const seekToSeconds = useCallback(
    (targetSec: number) => {
      const player = playerRef.current;
      const dur = getPlayerDuration();
      if (!player || dur <= 0) return;
      const clampedSec = Math.min(Math.max(0, targetSec), Math.max(0, dur - 0.1));
      const ratio = clampedSec / dur;
      applyProgressDom(ratio);
      seekLockUntilRef.current = Date.now() + 700;
      try {
        player.seekTo(clampedSec, true);
      } catch {
        // ignore
      }
      setSeekPreview({ currentSec: clampedSec, durationSec: dur });
      if (scrubHideTimerRef.current) {
        clearTimeout(scrubHideTimerRef.current);
      }
      scrubHideTimerRef.current = setTimeout(() => {
        if (!isScrubbingRef.current) {
          setSeekPreview(null);
        }
        scrubHideTimerRef.current = null;
      }, 1100);
    },
    [applyProgressDom, getPlayerDuration]
  );

  const handleSeekPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const dur = getPlayerDuration();
    if (dur <= 0) return;
    if (scrubHideTimerRef.current) {
      clearTimeout(scrubHideTimerRef.current);
      scrubHideTimerRef.current = null;
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    isScrubbingRef.current = true;
    setIsScrubbing(true);
    const ratio = getRatioFromPointer(e.clientX, e.clientY);
    applyProgressDom(ratio);
    setSeekPreview({ currentSec: ratio * dur, durationSec: dur });
  };

  const handleSeekPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!isScrubbingRef.current) return;
    const dur = getPlayerDuration();
    if (dur <= 0) return;
    const ratio = getRatioFromPointer(e.clientX, e.clientY);
    applyProgressDom(ratio);
    setSeekPreview({ currentSec: ratio * dur, durationSec: dur });
  };

  const handleSeekPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!isScrubbingRef.current) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    isScrubbingRef.current = false;
    setIsScrubbing(false);
    const dur = getPlayerDuration();
    if (dur > 0) {
      const ratio = getRatioFromPointer(e.clientX, e.clientY);
      seekToSeconds(ratio * dur);
    } else {
      setSeekPreview(null);
    }
  };

  // Zero-re-render GPU progress bar ticker (updates transform directly via DOM ref every 250ms)
  useEffect(() => {
    if (!isActive || !isPlaying) return;
    const timer = window.setInterval(() => {
      if (isScrubbingRef.current || Date.now() < seekLockUntilRef.current) {
        return;
      }
      const player = playerRef.current;
      if (!player) return;
      try {
        const cur = player.getCurrentTime();
        const dur = player.getDuration();
        if (dur > 0) {
          durationRef.current = dur;
          applyProgressDom(cur / dur);
        }
      } catch {
        // ignore
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [isActive, isPlaying, applyProgressDom]);

  const togglePlayPause = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      const state = player.getPlayerState();
      if (state === 1 || state === 3) {
        clearRevealVideoTimer();
        player.pauseVideo();
        setIsPausedByUser(true);
        setIsPlaying(false);
        setIsVideoVisible(false);
      } else {
        player.playVideo();
        setIsPausedByUser(false);
        setIsPlaying(true);
      }
    } catch {
      // ignore
    }
  }, [clearRevealVideoTimer]);

  // Keyboard Space to toggle play/pause on active slide
  useEffect(() => {
    if (!isActive) return;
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
      if (e.code === "Space") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
        const player = playerRef.current;
        if (!player) return;
        e.preventDefault();
        try {
          const cur = player.getCurrentTime();
          const delta = e.code === "ArrowRight" ? 5 : -5;
          seekToSeconds(cur + delta);
        } catch {
          // ignore
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isActive, togglePlayPause, seekToSeconds]);

  const spawnHeart = (clientX: number, clientY: number, rect: DOMRect) => {
    const id = Date.now() + Math.random();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const rotate = Math.round((Math.random() - 0.5) * 36);
    setHearts((prev) => [...prev.slice(-3), { id, x, y, rotate }]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== id));
    }, 850);
  };

  const handleSurfacePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    didDragRef.current = false;
  };

  const handleSurfacePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerDownPosRef.current;
    if (!start) return;
    if (
      Math.abs(e.clientX - start.x) > 10 ||
      Math.abs(e.clientY - start.y) > 10
    ) {
      didDragRef.current = true;
    }
  };

  const handleSurfacePointerCancel = () => {
    didDragRef.current = true;
    pointerDownPosRef.current = null;
    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
  };

  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Ignore swipe/scroll drags or clicks right after scrolling so scrolling never triggers pause
    if (
      didDragRef.current ||
      isScrolling ||
      Date.now() - lastScrollAtRef.current < 260
    ) {
      didDragRef.current = false;
      pointerDownPosRef.current = null;
      return;
    }

    const now = Date.now();
    const rect = e.currentTarget.getBoundingClientRect();

    // Fast double-click / double-tap (< 260ms) -> Like + Heart burst (does NOT pause)
    if (now - lastTapRef.current < 260) {
      if (tapTimerRef.current) {
        clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      lastTapRef.current = 0;
      spawnHeart(e.clientX, e.clientY, rect);
      onDoubleTapLike();
      return;
    }

    lastTapRef.current = now;
    // Fullscreen: a single tap only reveals the overlay controls (min/max + pause button).
    // Play/pause happens only when the center pause/play button is tapped.
    if (isFullscreen) {
      revealFsControlsTemporarily(3200);
      return;
    }
    // Normal view: Click 1 Pause, Click 2 Play again
    tapTimerRef.current = setTimeout(() => {
      togglePlayPause();
      tapTimerRef.current = null;
    }, 260);
  };

  // Sync native Fullscreen exit ONLY on the active slide (saves global event listeners)
  useEffect(() => {
    if (!isActive && !isFullscreen) return;
    function handleFullscreenChange() {
      const fsEl =
        document.fullscreenElement ||
        (document as Document & { webkitFullscreenElement?: Element | null })
          .webkitFullscreenElement;
      if (!fsEl) {
        setIsFullscreen(false);
        setIsCssFullscreen(false);
        setIsCssLandscapeRotated(false);
        clearFsControlTimer();
        setShowFsControls(false);
        try {
          const orient = screen.orientation as ScreenOrientation & {
            unlock?: () => void;
          };
          orient?.unlock?.();
        } catch {
          // ignore
        }
      }
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener(
      "webkitfullscreenchange",
      handleFullscreenChange as EventListener
    );
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange as EventListener
      );
    };
  }, [isActive, isFullscreen, clearFsControlTimer]);

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    if (!container) return;

    const orient = screen.orientation as
      | (ScreenOrientation & {
          lock?: (orientation: "landscape" | "portrait") => Promise<void>;
          unlock?: () => void;
        })
      | undefined;

    if (isFullscreen) {
      await exitFullscreenState();
      return;
    }

    // Enter fullscreen synchronously inside user click gesture
    let enteredNativeFs = false;
    try {
      if (container.requestFullscreen) {
        await container.requestFullscreen();
        enteredNativeFs = true;
      } else {
        const elWithWebkit = container as HTMLDivElement & {
          webkitRequestFullscreen?: () => Promise<void> | void;
        };
        if (elWithWebkit.webkitRequestFullscreen) {
          await elWithWebkit.webkitRequestFullscreen();
          enteredNativeFs = true;
        }
      }
    } catch {
      enteredNativeFs = false;
    }

    if (!enteredNativeFs) {
      setIsCssFullscreen(true);
    }
    setIsFullscreen(true);

    const isMobilePortrait =
      typeof window !== "undefined" &&
      window.innerWidth < 768 &&
      window.innerHeight > window.innerWidth;

    if (!isShort) {
      let orientationLocked = false;
      try {
        if (orient?.lock) {
          await orient.lock("landscape");
          orientationLocked = true;
        }
      } catch {
        orientationLocked = false;
      }
      if (!orientationLocked && isMobilePortrait) {
        setIsCssLandscapeRotated(true);
      }
    } else {
      setIsCssLandscapeRotated(false);
      try {
        if (orient?.lock) {
          await orient.lock("portrait");
        }
      } catch {
        // ignore
      }
    }
  }, [exitFullscreenState, isFullscreen, isShort]);

  useImperativeHandle(
    ref,
    () => ({
      toggleFullscreen: () => {
        void toggleFullscreen();
      },
      exitFullscreen: () => {
        void exitFullscreenState();
      },
    }),
    [toggleFullscreen, exitFullscreenState]
  );

  useEffect(() => {
    onFullscreenChange?.(isFullscreen);
  }, [isFullscreen, onFullscreenChange]);

  const isTopButtonVisible = !isFullscreen || showFsControls;
  const isProgressVisible = !isFullscreen || showFsControls;

  // Mount the YouTube iframe huge and scale it back down with CSS. YouTube sizes
  // its chrome (center || pause HUD, title, watermark) in CSS pixels, while the
  // video fills the frame in percentages. Scaling down shrinks that chrome to
  // nothing while the video still fills the container from the first frame.
  const YT_IFRAME_ZOOM = 40;
  const iframeZoomClasses =
    "relative overflow-hidden [&_iframe]:absolute [&_iframe]:top-0 [&_iframe]:left-0 [&_iframe]:origin-top-left [&_iframe]:h-[calc(var(--yt-zoom)*100%)] [&_iframe]:w-[calc(var(--yt-zoom)*100%)] [&_iframe]:[transform:scale(calc(1/var(--yt-zoom)))]";
  const iframeHostClassName = `${
    effectiveFillMode === "cover"
      ? "h-full w-full"
      : "aspect-video w-full max-h-full"
  } ${iframeZoomClasses}`;

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        if (isFullscreen && e.pointerType === "mouse") {
          revealFsControlsTemporarily(3200);
        }
      }}
      style={isCssFullscreen ? undefined : { contain: "layout style paint" }}
      className={
        isCssFullscreen
          ? "fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black select-none"
          : "relative h-full w-full overflow-hidden bg-black select-none"
      }
    >
      <div
        className={
          isCssLandscapeRotated
            ? "relative h-[100vw] w-[100dvh] shrink-0 rotate-90 overflow-hidden bg-black"
            : "relative h-full w-full overflow-hidden bg-black"
        }
      >
        {/* YouTube IFrame Container (Hidden underneath poster during scroll/loading/pause) */}
        <div
          className={`pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden transition-opacity duration-200 ${
            isActive && isReady && isVideoVisible && !isScrolling
              ? "opacity-100"
              : "opacity-0"
          }`}
        >
          <div
            ref={hostRef}
            className={iframeHostClassName}
            style={{ "--yt-zoom": YT_IFRAME_ZOOM } as CSSProperties}
          />
        </div>

        {/* Crisp Thumbnail Poster ON TOP of iframe until cleanly playing & not scrolling */}
        <img
          src={thumbnailUrl}
          alt={title}
          loading={isActive ? "eager" : "lazy"}
          fetchPriority={isActive ? "high" : "low"}
          decoding="async"
          className={`pointer-events-none absolute inset-0 z-[5] h-full w-full bg-black transition-opacity duration-200 ${
            effectiveFillMode === "cover" ? "object-cover" : "object-contain"
          } ${isActive && isVideoVisible && !isScrolling ? "opacity-0" : "opacity-100"}`}
        />

        {/* Lightweight Cinema Vignette Gradients (Top & Bottom) */}
        {!isFullscreen && (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-0 z-[6] h-28 bg-gradient-to-b from-black/70 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-56 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          </>
        )}

        {/* Interactive Gesture Layer (Single Tap Pause/Play / Fast Double Tap Like / Scroll-Safe) */}
        <div
          role="button"
          tabIndex={0}
          aria-label={isPlaying ? "Jeda video" : "Putar video"}
          onPointerDown={handleSurfacePointerDown}
          onPointerMove={handleSurfacePointerMove}
          onPointerCancel={handleSurfacePointerCancel}
          onClick={handleSurfaceClick}
          onKeyDown={(e) => {
            if (e.key === "Enter") togglePlayPause();
          }}
          className="absolute inset-0 z-10 cursor-pointer"
        />

        {/* Compact Center Play Indicator (ONLY shown when user taps once to pause — NEVER during scroll/autoplay) */}
        {isActive &&
          isPausedByUser &&
          !isScrolling &&
          !(isFullscreen && showFsControls) && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/20">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/25">
              <Play className="ml-0.5 h-5 w-5 fill-white" />
            </div>
          </div>
        )}

        {/* Fullscreen Center Pause/Play Button (shown together with the auto-hide controls) */}
        {isFullscreen && showFsControls && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              togglePlayPause();
              revealFsControlsTemporarily(3200);
            }}
            aria-label={isPlaying ? "Jeda video" : "Putar video"}
            className="absolute top-1/2 left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/25 transition active:scale-95 hover:bg-black/80"
          >
            {isPlaying ? (
              <Pause className="h-6 w-6 fill-white" />
            ) : (
              <Play className="ml-0.5 h-6 w-6 fill-white" />
            )}
          </button>
        )}

        {/* Double-Tap Neon Heart Burst Particles */}
        {hearts.map((heart) => (
          <div
            key={heart.id}
            style={{
              left: heart.x,
              top: heart.y,
              transform: `translate(-50%, -50%) rotate(${heart.rotate}deg)`,
            }}
            className="pointer-events-none absolute z-30 animate-[dr-heart-pop_0.85s_cubic-bezier(0.16,1,0.3,1)_forwards]"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-20 w-20"
              fill="#FE2C55"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
        ))}

        {/* Top-Right Fullscreen Min/Max Toggle (Auto-hides in fullscreen & reappears on screen tap) */}
        {(!hideTopFullscreenButton || isFullscreen) && (
          <button
            type="button"
            tabIndex={isTopButtonVisible ? 0 : -1}
            aria-hidden={!isTopButtonVisible}
            onClick={(e) => {
              e.stopPropagation();
              void toggleFullscreen();
            }}
            aria-label={
              isFullscreen
                ? "Keluar dari layar penuh"
                : isShort
                  ? "Layar penuh vertikal"
                  : "Layar penuh lanskap"
            }
            title={
              isFullscreen
                ? "Keluar dari layar penuh"
                : isShort
                  ? "Layar penuh vertikal"
                  : "Layar penuh lanskap (16:9)"
            }
            className={`absolute ${
              isFullscreen ? "top-4 right-4" : fullscreenButtonPositionClass
            } z-30 flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white ring-1 ring-white/25 transition-opacity duration-200 hover:bg-black/85 active:scale-95 ${
              isTopButtonVisible
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="h-5 w-5" />
            ) : (
              <Maximize2 className="h-5 w-5" />
            )}
          </button>
        )}

        {/* Live Seek Time Pill (Shown while scrubbing or immediately after seeking) */}
        {seekPreview && isProgressVisible && (
          <div className="pointer-events-none absolute bottom-8 left-1/2 z-40 -translate-x-1/2 rounded-full bg-black/80 px-3 py-1 font-mono-num text-xs font-bold tracking-tight text-white shadow-lg ring-1 ring-white/20">
            <span>{formatPlaybackTime(seekPreview.currentSec)}</span>
            <span className="mx-1 text-white/50">/</span>
            <span className="text-white/75">
              {formatPlaybackTime(seekPreview.durationSec)}
            </span>
          </div>
        )}

        {/* Interactive GPU-Composited Seek / Progress Bar at Bottom Edge (Tap or Drag to Scrub) */}
        <div
          ref={progressTrackRef}
          role="slider"
          aria-label="Atur posisi durasi video"
          aria-valuemin={0}
          aria-valuemax={Math.round(durationRef.current || 100)}
          aria-valuenow={Math.round(seekPreview?.currentSec ?? 0)}
          tabIndex={0}
          onPointerDown={handleSeekPointerDown}
          onPointerMove={handleSeekPointerMove}
          onPointerUp={handleSeekPointerUp}
          onPointerCancel={handleSeekPointerUp}
          onClick={(e) => e.stopPropagation()}
          className={`group absolute inset-x-0 bottom-0 z-30 flex h-5 cursor-pointer touch-none items-end transition-opacity duration-200 ${
            isProgressVisible
              ? "opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <div
            className={`relative w-full bg-white/25 transition-[height] duration-150 ${
              isScrubbing ? "h-[6px]" : "h-[3.5px] group-hover:h-[6px]"
            }`}
          >
            <div
              ref={progressBarRef}
              style={{ transform: "scaleX(0)" }}
              className={`h-full w-full origin-left bg-gradient-to-r from-[#25F4EE] via-[#FE2C55] to-[#FFB008] ${
                isScrubbing ? "" : "transition-transform duration-200 ease-linear"
              }`}
            />
            <div
              ref={progressThumbRef}
              style={{ left: "0%" }}
              className={`pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_rgba(0,0,0,0.75)] ring-2 ring-[#FE2C55]/80 transition-opacity duration-150 ${
                isScrubbing
                  ? "scale-110 opacity-100"
                  : "opacity-0 group-hover:opacity-100"
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

export const YouTubeTikTokPlayer = memo(YouTubeTikTokPlayerInner);
