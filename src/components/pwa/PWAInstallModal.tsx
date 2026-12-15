"use client";

import { useEffect, useState } from "react";
import {
  X,
  Smartphone,
  Monitor,
  MoreVertical,
  Download,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { DrLogo } from "@/components/ui/DrLogo";
import type { PWAPlatformInfo } from "@/lib/pwa-device";

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  platformInfo: PWAPlatformInfo;
}

export function PWAInstallModal({
  isOpen,
  onClose,
  platformInfo,
}: PWAInstallModalProps) {
  const [activeTab, setActiveTab] = useState<"android" | "desktop">(
    platformInfo.isDesktop ? "desktop" : "android"
  );

  useEffect(() => {
    setActiveTab(platformInfo.isDesktop ? "desktop" : "android");
  }, [isOpen, platformInfo.isDesktop]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dr-pwa-modal-title"
      className="fixed inset-0 z-[65] flex items-end justify-center bg-black/55 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panduan install"
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 pr-10">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 p-2 shadow-sm">
            <DrLogo size={32} className="h-8 w-8" />
          </div>
          <div>
            <h3
              id="dr-pwa-modal-title"
              className="font-display text-lg font-extrabold text-zinc-950 dark:text-white"
            >
              Install Aplikasi Dapur Remaja
            </h3>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Terdeteksi: {platformInfo.osName} ({platformInfo.browserName})
            </p>
          </div>
        </div>

        {platformInfo.isInAppBrowser && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Buka lewat Google Chrome</p>
              <p className="mt-0.5">
                Anda sedang membuka link dari browser dalam aplikasi. Ketuk menu{" "}
                <strong>⋮ → Buka di Chrome</strong> agar bisa memasang aplikasi
                dengan 1 klik.
              </p>
            </div>
          </div>
        )}

        {/* Tab Switcher: Android / Laptop & Chrome Web */}
        <div
          role="tablist"
          className="mt-4 grid grid-cols-2 rounded-2xl bg-zinc-100 p-1 dark:bg-zinc-950"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "android"}
            onClick={() => setActiveTab("android")}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === "android"
                ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            <Smartphone className="h-4 w-4" />
            <span>Android Chrome</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "desktop"}
            onClick={() => setActiveTab("desktop")}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === "desktop"
                ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            <Monitor className="h-4 w-4" />
            <span>Chrome Web / Laptop</span>
          </button>
        </div>

        {/* Steps */}
        <div className="mt-4 space-y-2.5 text-xs">
          {activeTab === "android" ? (
            <>
              <div className="flex items-start gap-3 rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-950">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                  <MoreVertical className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white">
                    1. Ketuk Menu Titik Tiga (⋮) di Pojok Kanan Atas
                  </p>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                    Pastikan situs dibuka lewat Google Chrome atau Samsung
                    Internet.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-950">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  <Download className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white">
                    2. Pilih &ldquo;Tambahkan ke layar utama&rdquo; / &ldquo;Install Aplikasi&rdquo;
                  </p>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                    Chrome akan memasang aplikasi ringan Dapur Remaja tanpa perlu
                    Play Store.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-950">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white">
                    3. Tekan &ldquo;Install&rdquo; &amp; Selesai
                  </p>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                    Buka langsung dari layar utama HP seperti aplikasi native!
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3 rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-950">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  <Download className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white">
                    1. Klik Ikon Install di Kanan Address Bar Chrome / Edge
                  </p>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                    Cari ikon layar dengan panah ke bawah di sebelah kanan URL{" "}
                    <code>dapurremaja.id</code>.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-950">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                  <MoreVertical className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white">
                    2. Atau Lewat Menu ⋮ → Cast, simpan, dan bagikan → Install
                  </p>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                    Aplikasi Dapur Remaja akan muncul di Desktop / Start Menu
                    laptop Anda.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 flex min-h-[46px] w-full items-center justify-center rounded-2xl bg-indigo-600 px-4 text-sm font-extrabold text-white transition hover:bg-indigo-700 active:scale-[0.98]"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
