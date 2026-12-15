"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { PWAInstallModal } from "@/components/pwa/PWAInstallModal";
import { PWAInstallOverlay } from "@/components/pwa/PWAInstallOverlay";

type PWAInstallContextValue = ReturnType<typeof usePWAInstall>;

const PWAInstallContext = createContext<PWAInstallContextValue | null>(null);

export function PWAInstallProvider({ children }: { children: ReactNode }) {
  const install = usePWAInstall();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {
          // non-fatal di browser yang menonaktifkan SW
        });
    }
  }, []);

  return (
    <PWAInstallContext.Provider value={install}>
      {children}
      <PWAInstallModal
        isOpen={install.showInstallModal}
        onClose={install.closeInstallModal}
        platformInfo={install.platformInfo}
      />
      <PWAInstallOverlay
        status={install.installStatus}
        isDesktop={install.isDesktop}
      />
    </PWAInstallContext.Provider>
  );
}

export function usePWAInstallContext() {
  const ctx = useContext(PWAInstallContext);
  if (!ctx) {
    throw new Error(
      "usePWAInstallContext must be used within PWAInstallProvider"
    );
  }
  return ctx;
}
