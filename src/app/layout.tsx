import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PWAInstallProvider } from "@/components/pwa/PWAInstallProvider";
import {
  SITE_NAME,
  SITE_URL,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  getAdSenseClient,
} from "@/lib/seo";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const GSC_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  "eeihzLHNU1Otco2NIlE75f22yywAQDABctyFpJNMTag";

const ADSENSE_CLIENT = getAdSenseClient();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07070a",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DR — Dapur Remaja | Hiburan Video Pendek & YouTube Shorts Nonstop",
    template: "%s | DR — Dapur Remaja",
  },
  description:
    "DR (Dapur Remaja — dapurremaja.id) — jendela hiburan video pendek & YouTube Shorts nonstop bergaya TikTok: komedi, musik, gaming, kuliner, anime, hewan lucu, dan konten viral Indonesia.",
  applicationName: "DR — Dapur Remaja",
  category: "entertainment",
  authors: [{ name: "Dapur Remaja", url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: SITE_URL,
    languages: {
      "id-ID": SITE_URL,
      "x-default": SITE_URL,
    },
    types: {
      "application/rss+xml": `${SITE_URL}/rss.xml`,
    },
  },
  keywords: [
    "DR",
    "DR TV",
    "Dapur Remaja",
    "dapurremaja.id",
    "video pendek indonesia",
    "youtube shorts indonesia",
    "hiburan anak muda",
    "fyp indonesia",
    "video viral",
    "komedi indonesia",
  ],
  verification: {
    google: GSC_VERIFICATION,
  },
  icons: {
    icon: [
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
    shortcut: [{ url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  ...(ADSENSE_CLIENT
    ? {
        other: {
          "google-adsense-account": ADSENSE_CLIENT,
        },
      }
    : {}),
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "DR — Dapur Remaja",
    title: "DR — Dapur Remaja | Hiburan Video Pendek & YouTube Shorts",
    description:
      "Nonton & cari jutaan video YouTube Shorts bergaya TikTok di DR (Dapur Remaja — dapurremaja.id): komedi, musik, gaming, kuliner, anime, dan konten viral.",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "DR — Dapur Remaja (dapurremaja.id)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DR — Dapur Remaja | Hiburan Video Pendek Nonstop",
    description:
      "Swipe & cari jutaan video YouTube Shorts bergaya TikTok di DR (Dapur Remaja — dapurremaja.id).",
    images: [`${SITE_URL}/opengraph-image`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

const pwaInitScript = `
(function() {
  document.documentElement.classList.add('dark');
  window.addEventListener('beforeinstallprompt', function(e) {
    e.preventDefault();
    window.__drDeferredPrompt = e;
  });
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = buildOrganizationJsonLd();
  const webSiteJsonLd = buildWebSiteJsonLd();

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`dark ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head suppressHydrationWarning>
        <link rel="preconnect" href="https://www.youtube.com" />
        <link rel="preconnect" href="https://i.ytimg.com" />
        <link rel="dns-prefetch" href="https://i.ytimg.com" />
        <link rel="dns-prefetch" href="https://yt3.ggpht.com" />
        {ADSENSE_CLIENT && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        )}
        <script
          id="dr-pwa-init"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: pwaInitScript }}
        />
      </head>
      <body className="min-h-[100dvh] bg-[#07070a] text-white antialiased selection:bg-[#FE2C55] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
        />
        {process.env.NODE_ENV === "production" && (
          <>
            <Script id="google-analytics-init" strategy="afterInteractive">
              {`
                if (["dapurremaja.id", "www.dapurremaja.id"].includes(window.location.hostname)) {
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){window.dataLayer.push(arguments);}
                  gtag("js", new Date());
                  gtag("config", "G-KYRBL7ZTJB", {
                    allow_google_signals: false,
                    allow_ad_personalization_signals: false
                  });
                }
              `}
            </Script>
            <Script
              src="https://www.googletagmanager.com/gtag/js?id=G-KYRBL7ZTJB"
              strategy="afterInteractive"
            />
          </>
        )}
        <PWAInstallProvider>{children}</PWAInstallProvider>
      </body>
    </html>
  );
}
