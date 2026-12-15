"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { DrLogo } from "@/components/ui/DrLogo";

export function PWAInstallOverlay({
  status,
  isDesktop,
}: {
  status: "idle" | "installing" | "success" | "dismissed";
  isDesktop: boolean;
}) {
  if (status !== "installing" && status !== "success") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-xs rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
          {status === "success" ? (
            <CheckCircle2 className="h-9 w-9 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <div className="relative flex items-center justify-center">
              <DrLogo size={36} className="h-9 w-9" />
              <Loader2 className="absolute -right-2 -bottom-2 h-5 w-5 animate-spin text-indigo-600 dark:text-indigo-400" />
            </div>
          )}
        </div>

        <h3 className="mt-4 font-display text-base font-extrabold text-zinc-950 dark:text-white">
          {status === "success"
            ? "Aplikasi Berhasil Terpasang!"
            : "Memasang Dapur Remaja..."}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {status === "success"
            ? isDesktop
              ? "Dapur Remaja kini tersedia sebagai aplikasi di laptop/PC Anda."
              : "Cek layar utama HP Android Anda — ikon Dapur Remaja siap dibuka kapan saja."
            : "Tunggu sebentar selagi sistem menambahkan pintasan aplikasi ke perangkat Anda."}
        </p>
      </div>
    </div>
  );
}
