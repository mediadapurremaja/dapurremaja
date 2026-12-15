import { ImageResponse } from "next/og";

export const alt =
  "DR — Dapur Remaja (dapurremaja.id) — Hiburan Video Pendek & YouTube Shorts";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #09090b 0%, #1e1b4b 52%, #312e81 100%)",
          padding: "56px 64px",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row: Brand Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "18px",
                background:
                  "radial-gradient(circle at 30% 20%, #1e1b4b 0%, #111226 55%, #09090b 100%)",
                border: "1.5px solid rgba(255, 148, 24, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "34px",
                fontWeight: 900,
              }}
            >
              DR
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "30px", fontWeight: 900 }}>
                dapurremaja.id
              </span>
              <span style={{ fontSize: "16px", color: "#cbd5e1" }}>
                Dapur Remaja • Hiburan Video Pendek
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(16, 185, 129, 0.2)",
              border: "1px solid rgba(52, 211, 153, 0.5)",
              borderRadius: "999px",
              padding: "10px 22px",
              fontSize: "18px",
              fontWeight: 800,
              color: "#6ee7b7",
            }}
          >
            Domain Resmi .ID
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
            }}
          >
            Hiburan Video Pendek &amp; YouTube Shorts Nonstop.
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#c7d2fe",
              lineHeight: 1.4,
            }}
          >
            Komedi • Musik • Gaming • Kuliner • Anime • Konten Viral Indonesia
          </div>
        </div>

        {/* Bottom Feature Pills */}
        <div style={{ display: "flex", gap: "14px" }}>
          {[
            "Swipe Cepat",
            "Super Ringan",
            "Cari Video YouTube",
            "Install PWA",
          ].map((label) => (
            <div
              key={label}
              style={{
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: "14px",
                padding: "12px 20px",
                fontSize: "18px",
                fontWeight: 700,
                color: "#f8fafc",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
