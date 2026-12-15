"use client";

import { useEffect, useRef, useState } from "react";
import { getPWAPlatformInfo, type PWAPlatformInfo } from "@/lib/pwa-device";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface RelatedApp {
  platform?: string;
  url?: string;
  id?: string;
  version?: string;
}

type NavigatorWithInstalledApps = Navigator & {
  getInstalledRelatedApps?: () => Promise<RelatedApp[]>;
};

declare global {
  interface Window {
    __drDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

const INSTALLED_STORAGE_KEY = "dr_pwa_installed";
const IOS_INSTALLED_STORAGE_KEY = "dr_pwa_ios_installed";

export function usePWAInstall() {
  const [mounted, setMounted] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [platformInfo, setPlatformInfo] = useState<PWAPlatformInfo>(() =>
    getPWAPlatformInfo()
  );
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installStatus, setInstallStatus] = useState<
    "idle" | "installing" | "success" | "dismissed"
  >("idle");

  const isInstallingRef = useRef(false);
  const isPromptingRef = useRef(false);
  const hasCompletedRef = useRef(false);
  const installAcceptedAtRef = useRef<number>(0);
  const appInstalledEventCountRef = useRef<number>(0);
  const finishTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completeInstallationRef = useRef<() => void>(() => {});

  useEffect(() => {
    setMounted(true);
    const info = getPWAPlatformInfo();
    setPlatformInfo(info);

    const clearTimers = () => {
      if (finishTimeoutRef.current) {
        clearTimeout(finishTimeoutRef.current);
        finishTimeoutRef.current = null;
      }
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };

    const queryOSInstalledApps = async (): Promise<boolean> => {
      if (typeof navigator === "undefined") return false;
      const nav = navigator as NavigatorWithInstalledApps;
      if (typeof nav.getInstalledRelatedApps !== "function") return false;
      try {
        const apps = await nav.getInstalledRelatedApps();
        return Array.isArray(apps) && apps.length > 0;
      } catch {
        return false;
      }
    };

    const completeInstallation = () => {
      if (hasCompletedRef.current) return;
      clearTimers();
      hasCompletedRef.current = true;
      isInstallingRef.current = false;
      isPromptingRef.current = false;
      setIsInstalled(true);
      setDeferredPrompt(null);
      if (typeof window !== "undefined") {
        window.__drDeferredPrompt = null;
      }
      setShowInstallModal(false);
      setInstallStatus("success");

      try {
        localStorage.setItem(INSTALLED_STORAGE_KEY, "true");
      } catch {
        // ignore
      }

      finishTimeoutRef.current = setTimeout(() => {
        setIsInstalling(false);
        setInstallStatus("idle");
      }, 1600);
    };

    completeInstallationRef.current = completeInstallation;

    // 1. Standalone mode (sudah dibuka sebagai aplikasi terpasang)
    const isStandalone = info.isStandalone;

    // 2. Cek penyimpanan lokal
    let isStorageInstalled = false;
    try {
      isStorageInstalled =
        localStorage.getItem(INSTALLED_STORAGE_KEY) === "true" ||
        (info.isIOS &&
          localStorage.getItem(IOS_INSTALLED_STORAGE_KEY) === "true");
    } catch {
      // ignore
    }

    if (isStandalone || isStorageInstalled) {
      setIsInstalled(true);
      hasCompletedRef.current = true;
    }

    // 3. Verifikasi aplikasi terpasang lewat Android PackageManager
    void queryOSInstalledApps().then((osInstalled) => {
      if (osInstalled) {
        setIsInstalled(true);
        hasCompletedRef.current = true;
        try {
          localStorage.setItem(INSTALLED_STORAGE_KEY, "true");
        } catch {
          // ignore
        }
      }
    });

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__drDeferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);

      // Jika browser menembakkan beforeinstallprompt, berarti app belum/tidak lagi terpasang
      // (kecuali jika sedang berjalan dalam mode standalone atau sedang proses install)
      if (!isInstallingRef.current && !info.isStandalone) {
        setIsInstalled(false);
        hasCompletedRef.current = false;
        appInstalledEventCountRef.current = 0;
        installAcceptedAtRef.current = 0;
        try {
          localStorage.removeItem(INSTALLED_STORAGE_KEY);
        } catch {
          // ignore
        }
      }
    };

    if (window.__drDeferredPrompt) {
      handleBeforeInstallPrompt(window.__drDeferredPrompt);
    }

    const handleAppInstalled = () => {
      if (hasCompletedRef.current) return;

      appInstalledEventCountRef.current += 1;
      const now = Date.now();
      const elapsedSinceAccept =
        installAcceptedAtRef.current > 0
          ? now - installAcceptedAtRef.current
          : 0;

      if (info.isAndroid && (isInstallingRef.current || isPromptingRef.current)) {
        if (
          appInstalledEventCountRef.current === 1 &&
          (isPromptingRef.current || elapsedSinceAccept < 1500)
        ) {
          if (installAcceptedAtRef.current === 0) {
            installAcceptedAtRef.current = now;
          }
          return;
        }
        completeInstallation();
        return;
      }

      if (isInstallingRef.current) {
        completeInstallation();
        return;
      }

      // User memasang lewat menu browser (di luar tombol custom): langsung tandai terpasang
      hasCompletedRef.current = true;
      setIsInstalled(true);
      setDeferredPrompt(null);
      window.__drDeferredPrompt = null;
      setShowInstallModal(false);
      try {
        localStorage.setItem(INSTALLED_STORAGE_KEY, "true");
      } catch {
        // ignore
      }
    };

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        isInstallingRef.current &&
        !hasCompletedRef.current
      ) {
        const elapsed =
          installAcceptedAtRef.current > 0
            ? Date.now() - installAcceptedAtRef.current
            : 0;
        if (elapsed >= 1500) {
          void queryOSInstalledApps().then((osInstalled) => {
            if (
              osInstalled &&
              isInstallingRef.current &&
              !hasCompletedRef.current
            ) {
              completeInstallation();
            }
          });
        }
      }
    };

    // Juga dengarkan perubahan display-mode standalone / fullscreen secara langsung
    const mqlStandalone = window.matchMedia("(display-mode: standalone)");
    const mqlFullscreen = window.matchMedia("(display-mode: fullscreen)");
    const handleDisplayModeChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        setIsInstalled(true);
        hasCompletedRef.current = true;
        try {
          localStorage.setItem(INSTALLED_STORAGE_KEY, "true");
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    mqlStandalone.addEventListener("change", handleDisplayModeChange);
    mqlFullscreen.addEventListener("change", handleDisplayModeChange);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      mqlStandalone.removeEventListener("change", handleDisplayModeChange);
      mqlFullscreen.removeEventListener("change", handleDisplayModeChange);
      clearTimers();
    };
  }, []);

  const promptInstall = async () => {
    if (
      isInstalled ||
      platformInfo.isStandalone ||
      hasCompletedRef.current ||
      isInstallingRef.current
    ) {
      return;
    }

    const activePrompt =
      deferredPrompt ||
      (typeof window !== "undefined" ? window.__drDeferredPrompt : null);

    // 1. Prioritaskan native 1-klik install prompt di Android & Chrome/Edge Desktop
    if (activePrompt) {
      try {
        isPromptingRef.current = true;
        appInstalledEventCountRef.current = 0;
        installAcceptedAtRef.current = 0;

        setDeferredPrompt(null);
        window.__drDeferredPrompt = null;

        await activePrompt.prompt();
        const { outcome } = await activePrompt.userChoice;
        isPromptingRef.current = false;

        if (outcome === "accepted") {
          if (installAcceptedAtRef.current === 0) {
            installAcceptedAtRef.current = Date.now();
          }
          isInstallingRef.current = true;
          setIsInstalling(true);
          setInstallStatus("installing");

          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = setInterval(async () => {
            if (!isInstallingRef.current || hasCompletedRef.current) {
              if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
                pollIntervalRef.current = null;
              }
              return;
            }
            const elapsed = Date.now() - installAcceptedAtRef.current;
            if (elapsed < 1200) return;

            const nav = navigator as NavigatorWithInstalledApps;
            if (typeof nav.getInstalledRelatedApps === "function") {
              try {
                const apps = await nav.getInstalledRelatedApps();
                if (
                  Array.isArray(apps) &&
                  apps.length > 0 &&
                  isInstallingRef.current &&
                  !hasCompletedRef.current
                ) {
                  completeInstallationRef.current();
                }
              } catch {
                // ignore
              }
            }
          }, 300);

          if (finishTimeoutRef.current) clearTimeout(finishTimeoutRef.current);
          finishTimeoutRef.current = setTimeout(() => {
            if (!isInstallingRef.current || hasCompletedRef.current) return;
            completeInstallationRef.current();
          }, 25000);
        } else {
          isInstallingRef.current = false;
          setIsInstalling(false);
          setInstallStatus("idle");
        }
      } catch {
        isPromptingRef.current = false;
        isInstallingRef.current = false;
        setIsInstalling(false);
        setInstallStatus("idle");
        setShowInstallModal(true);
      }
    } else {
      // 2. Fallback modal panduan jelas (untuk browser yang belum memicu native prompt)
      setShowInstallModal(true);
    }
  };

  const closeInstallModal = () => {
    setShowInstallModal(false);
  };

  // Sembunyikan tombol di iPhone (sesuai permintaan user) & otomatis sembunyikan jika sudah terpasang
  const canInstall =
    mounted &&
    !platformInfo.isIOS &&
    !isInstalled &&
    !platformInfo.isStandalone &&
    !hasCompletedRef.current;

  return {
    mounted,
    deferredPrompt,
    isInstalled,
    isIOS: platformInfo.isIOS,
    isAndroid: platformInfo.isAndroid,
    isDesktop: platformInfo.isDesktop,
    platformInfo,
    showInstallModal,
    isInstalling,
    installStatus,
    promptInstall,
    closeInstallModal,
    canInstall,
    hasNativePrompt: Boolean(deferredPrompt),
  };
}
