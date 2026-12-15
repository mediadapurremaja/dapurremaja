export type PWAOperatingSystem = "ios" | "android" | "desktop" | "other";

export type PWABrowser =
  | "safari"
  | "chrome"
  | "samsung"
  | "edge"
  | "firefox"
  | "inapp"
  | "other";

export interface PWAPlatformInfo {
  os: PWAOperatingSystem;
  browser: PWABrowser;
  isIOS: boolean;
  isAndroid: boolean;
  isDesktop: boolean;
  isSafari: boolean;
  isChrome: boolean;
  isSamsung: boolean;
  isEdge: boolean;
  isFirefox: boolean;
  isInAppBrowser: boolean;
  isStandalone: boolean;
  browserName: string;
  osName: string;
}

export function isRealAndroidDevice(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const ua = navigator.userAgent || "";
  if (!/Android/i.test(ua)) return false;

  const navWithUAData = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const clientPlatform = (navWithUAData.userAgentData?.platform || "").toString();
  if (/Android/i.test(clientPlatform)) return true;

  const legacyPlatform = (navigator.platform || "").toString();
  if (/Win32|Win64|MacIntel/i.test(legacyPlatform)) return false;

  return true;
}

export function isRealIOSDevice(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const ua = navigator.userAgent || "";
  const isIOSUA = /iPhone|iPad|iPod/i.test(ua);
  const isIPadOS =
    navigator.platform === "MacIntel" && (navigator.maxTouchPoints || 0) > 1;
  return isIOSUA || isIPadOS;
}

export function isInAppBrowser(ua: string): boolean {
  return /FBAN|FBAV|Instagram|ByteLocale|TikTok|Line\/|Twitter|Snapchat|WhatsApp/i.test(
    ua
  );
}

export function getPWAPlatformInfo(): PWAPlatformInfo {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return {
      os: "other",
      browser: "other",
      isIOS: false,
      isAndroid: false,
      isDesktop: false,
      isSafari: false,
      isChrome: false,
      isSamsung: false,
      isEdge: false,
      isFirefox: false,
      isInAppBrowser: false,
      isStandalone: false,
      browserName: "Browser",
      osName: "Perangkat",
    };
  }

  const ua = navigator.userAgent || "";
  const navPlatform = (navigator.platform || "").toString();

  const isStandalone =
    Boolean(window.matchMedia("(display-mode: standalone)").matches) ||
    Boolean(window.matchMedia("(display-mode: fullscreen)").matches) ||
    Boolean(window.matchMedia("(display-mode: minimal-ui)").matches) ||
    Boolean(window.matchMedia("(display-mode: window-controls-overlay)").matches) ||
    Boolean((navigator as unknown as { standalone?: boolean }).standalone) ||
    Boolean(
      typeof document !== "undefined" &&
        document.referrer.startsWith("android-app://")
    );

  const inApp = isInAppBrowser(ua);
  const isIOS = isRealIOSDevice();
  const isAndroid = isRealAndroidDevice();
  const isDesktop =
    !isIOS &&
    !isAndroid &&
    /Win32|Win64|Windows|Macintosh|MacIntel|Linux|CrOS/i.test(navPlatform || ua);

  let os: PWAOperatingSystem = "other";
  let osName = "Perangkat";
  if (isIOS) {
    os = "ios";
    osName =
      /iPad/i.test(ua) ||
      (navPlatform === "MacIntel" && navigator.maxTouchPoints > 1)
        ? "iPad (iOS)"
        : "iPhone (iOS)";
  } else if (isAndroid) {
    os = "android";
    osName = "Android";
  } else if (isDesktop) {
    os = "desktop";
    if (/Win32|Win64|Windows/i.test(navPlatform || ua)) {
      osName = "Windows";
    } else if (/Macintosh|MacIntel/i.test(navPlatform || ua)) {
      osName = "macOS";
    } else if (/CrOS/i.test(ua)) {
      osName = "ChromeOS";
    } else {
      osName = "Linux / Laptop";
    }
  }

  const isSamsung = /SamsungBrowser/i.test(ua);
  const isEdge = /Edg|EdgiOS/i.test(ua);
  const isFirefox = /Firefox|FxiOS/i.test(ua);
  const isChrome = !isSamsung && !isEdge && /Chrome|CriOS/i.test(ua);
  const isSafari =
    !isSamsung &&
    !isEdge &&
    !isFirefox &&
    !isChrome &&
    /Safari/i.test(ua) &&
    /AppleWebKit/i.test(ua);

  let browser: PWABrowser = "other";
  let browserName = "Browser";
  if (inApp) {
    browser = "inapp";
    browserName = "Browser Dalam Aplikasi";
  } else if (isSamsung) {
    browser = "samsung";
    browserName = "Samsung Internet";
  } else if (isEdge) {
    browser = "edge";
    browserName = "Microsoft Edge";
  } else if (isFirefox) {
    browser = "firefox";
    browserName = "Firefox";
  } else if (isChrome) {
    browser = "chrome";
    browserName = "Google Chrome";
  } else if (isSafari) {
    browser = "safari";
    browserName = "Safari";
  }

  return {
    os,
    browser,
    isIOS,
    isAndroid,
    isDesktop,
    isSafari,
    isChrome,
    isSamsung,
    isEdge,
    isFirefox,
    isInAppBrowser: inApp,
    isStandalone,
    browserName,
    osName,
  };
}
