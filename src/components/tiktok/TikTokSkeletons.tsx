import { TikTokNavShell } from "@/components/tiktok/TikTokNavShell";

interface FeedPageSkeletonProps {
  activePath?: "/" | "/ikuti";
}

export function FeedPageSkeleton({ activePath = "/" }: FeedPageSkeletonProps) {
  return (
    <TikTokNavShell activePathOverride={activePath} isRouteLoading={true}>
      <div className="relative h-[100dvh] w-full overflow-hidden bg-black lg:bg-[#07070a]">
        {/* Top Overlay Header Skeleton */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center gap-2.5 bg-gradient-to-b from-black/80 via-black/35 to-transparent px-3 pt-3 pb-5">
          <div className="flex w-full max-w-2xl items-center justify-between gap-2">
            <div className="dr-shimmer h-9 w-9 rounded-full lg:hidden" />
            <div className="mx-auto flex items-center gap-2 rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10">
              <div className="dr-shimmer h-7 w-24 rounded-full" />
              <div className="dr-shimmer h-7 w-24 rounded-full" />
            </div>
            <div className="dr-shimmer h-9 w-9 rounded-full lg:hidden" />
          </div>

          <div className="no-scrollbar flex w-full max-w-2xl items-center gap-1.5 overflow-hidden px-1">
            <div className="dr-shimmer h-8 w-20 shrink-0 rounded-full" />
            <div className="dr-shimmer h-8 w-16 shrink-0 rounded-full" />
            <div className="dr-shimmer h-8 w-20 shrink-0 rounded-full" />
            <div className="dr-shimmer h-8 w-20 shrink-0 rounded-full" />
            <div className="dr-shimmer h-8 w-20 shrink-0 rounded-full" />
          </div>
        </div>

        {/* Video Stage Skeleton (Full-bleed mobile, 9:16 Cinema Frame on Desktop) */}
        <div className="flex h-full w-full items-center justify-center lg:px-6 lg:pt-24 lg:pb-6">
          <div className="relative h-full w-full overflow-hidden bg-[#0e0e14] lg:aspect-[9/16] lg:h-full lg:max-h-[820px] lg:w-auto lg:rounded-[28px] lg:ring-1 lg:ring-white/10">
            <div className="dr-shimmer absolute inset-0 opacity-60" />

            {/* Right Action Rail Skeleton */}
            <div className="absolute right-3 bottom-24 z-10 flex flex-col items-center gap-4 lg:bottom-8">
              <div className="dr-shimmer h-12 w-12 rounded-full ring-2 ring-white/15" />
              <div className="flex flex-col items-center gap-1">
                <div className="dr-shimmer h-11 w-11 rounded-full" />
                <div className="dr-shimmer h-2.5 w-8 rounded-full" />
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="dr-shimmer h-11 w-11 rounded-full" />
                <div className="dr-shimmer h-2.5 w-8 rounded-full" />
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="dr-shimmer h-11 w-11 rounded-full" />
                <div className="dr-shimmer h-2.5 w-8 rounded-full" />
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="dr-shimmer h-11 w-11 rounded-full" />
                <div className="dr-shimmer h-2.5 w-8 rounded-full" />
              </div>
            </div>

            {/* Bottom Caption Skeleton */}
            <div className="absolute right-20 bottom-20 left-4 z-10 space-y-2.5 lg:bottom-6">
              <div className="flex items-center gap-2">
                <div className="dr-shimmer h-4 w-28 rounded-md" />
                <div className="dr-shimmer h-5 w-16 rounded-full" />
              </div>
              <div className="dr-shimmer h-4 w-4/5 rounded-md" />
              <div className="dr-shimmer h-3.5 w-3/5 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </TikTokNavShell>
  );
}

export function ExplorePageSkeleton() {
  return (
    <TikTokNavShell activePathOverride="/jelajah" isRouteLoading={true}>
      <div className="min-h-[100dvh] w-full bg-[#07070a] px-4 pt-5 pb-24 text-white sm:px-6 lg:px-8 lg:pb-12">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header & Search Input Skeleton */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="dr-shimmer h-6 w-40 rounded-full" />
              <div className="dr-shimmer h-8 w-64 rounded-xl sm:w-80" />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="dr-shimmer h-[52px] flex-1 rounded-2xl border border-white/10" />
              <div className="flex gap-2">
                <div className="dr-shimmer h-[52px] w-28 rounded-2xl" />
                <div className="dr-shimmer h-[52px] w-28 rounded-2xl" />
              </div>
            </div>

            {/* Trending Tag Chips Skeleton */}
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="dr-shimmer h-8 rounded-full"
                  style={{ width: `${72 + (i % 3) * 22}px` }}
                />
              ))}
            </div>
          </div>

          {/* 9:16 Video Grid Skeleton */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03]"
              >
                <div className="dr-shimmer aspect-[9/14] w-full" />
                <div className="space-y-2 p-3">
                  <div className="dr-shimmer h-3.5 w-11/12 rounded-md" />
                  <div className="dr-shimmer h-3 w-2/3 rounded-md" />
                  <div className="flex items-center gap-2 pt-1">
                    <div className="dr-shimmer h-5 w-5 rounded-full" />
                    <div className="dr-shimmer h-3 w-20 rounded-md" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </TikTokNavShell>
  );
}

export function ProfilePageSkeleton() {
  return (
    <TikTokNavShell activePathOverride="/profil" isRouteLoading={true}>
      <div className="min-h-[100dvh] w-full bg-[#07070a] px-4 pt-6 pb-24 text-white sm:px-6 lg:px-8 lg:pb-12">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Profile Header / Auth Card Skeleton */}
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div className="dr-shimmer h-20 w-20 shrink-0 rounded-full ring-2 ring-white/10" />
              <div className="flex-1 space-y-2.5">
                <div className="dr-shimmer mx-auto h-6 w-44 rounded-lg sm:mx-0" />
                <div className="dr-shimmer mx-auto h-4 w-56 rounded-md sm:mx-0" />
                <div className="flex justify-center gap-2 pt-1 sm:justify-start">
                  <div className="dr-shimmer h-8 w-24 rounded-full" />
                  <div className="dr-shimmer h-8 w-24 rounded-full" />
                  <div className="dr-shimmer h-8 w-24 rounded-full" />
                </div>
              </div>
            </div>
          </div>

          {/* Tab Strip Skeleton */}
          <div className="flex gap-2 overflow-hidden">
            <div className="dr-shimmer h-10 w-24 shrink-0 rounded-full" />
            <div className="dr-shimmer h-10 w-24 shrink-0 rounded-full" />
            <div className="dr-shimmer h-10 w-24 shrink-0 rounded-full" />
            <div className="dr-shimmer h-10 w-24 shrink-0 rounded-full" />
          </div>

          {/* Collection Grid Skeleton */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03]"
              >
                <div className="dr-shimmer aspect-[9/14] w-full" />
                <div className="space-y-1.5 p-2.5">
                  <div className="dr-shimmer h-3.5 w-4/5 rounded-md" />
                  <div className="dr-shimmer h-3 w-1/2 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </TikTokNavShell>
  );
}
