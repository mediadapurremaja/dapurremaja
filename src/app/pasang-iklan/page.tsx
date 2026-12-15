import type { Metadata } from "next";
import { Megaphone, Radio, CheckCircle2, Mail } from "lucide-react";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Pasang Iklan & Bundel Radio DRFM 107.8 FM",
  description:
    "Media Kit resmi Dapur Remaja (dapurremaja.id): pasang iklan di aplikasi video pendek DR dan paket bundel siaran Radio DRFM 107.8 FM.",
  path: "/pasang-iklan",
});

const PACKAGES = [
  {
    name: "Iklan In-Feed + On-Air DRFM",
    price: "Mulai Rp150.000",
    tag: "Paling Laris UMKM & Brand Lokal",
    features: [
      "Iklan tampil di sela feed video pendek DR",
      "Disebutkan on-air di segmen hiburan Radio DRFM 107.8 FM",
      "Dibagikan ke kanal komunitas resmi Dapur Remaja",
      "Laporan impresi sederhana",
    ],
  },
  {
    name: "Banner Direct Ads (Web Zero-CLS)",
    price: "Mulai Rp500.000 / minggu",
    tag: "Cocok untuk Brand & Event Anak Muda",
    features: [
      "Penempatan strategis di halaman jelajah & profil",
      "Tampil instan tanpa menggeser tata letak (0 CLS)",
      "Audiens tertarget usia 16–27 tahun (pelajar & mahasiswa)",
      "Laporan jumlah klik & impresi transparan",
    ],
  },
];

export default function PasangIklanPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Pasang Iklan & Media Kit", path: "/pasang-iklan" },
  ]);

  return (
    <div className="min-h-[100dvh] bg-[#07070a] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
        />
        <header className="rounded-3xl bg-gradient-to-br from-[#FE2C55] via-[#FF5A36] to-[#FFB008] p-6 text-white sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            <Megaphone className="h-3.5 w-3.5" />
            Media Kit &amp; Kerja Sama Langsung
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
            Jangkau Generasi Muda Indonesia di DR
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/90">
            Platform hiburan video pendek yang terintegrasi dengan{" "}
            <strong>Radio DRFM 107.8 FM Depok</strong> dan komunitas lokal
            Jabodetabek.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.name}
              className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#101017] p-6"
            >
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#25F4EE]/15 px-3 py-1 text-xs font-bold text-[#25F4EE]">
                  <Radio className="h-3.5 w-3.5" />
                  {pkg.tag}
                </span>
                <h2 className="mt-3 font-display text-xl font-extrabold text-white">
                  {pkg.name}
                </h2>
                <p className="mt-1 font-mono-num text-2xl font-extrabold text-amber-300">
                  {pkg.price}
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={`mailto:mediadapurremaja@gmail.com?subject=${encodeURIComponent(
                  `Kerja Sama Iklan dapurremaja.id — ${pkg.name}`
                )}`}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#FE2C55] px-5 text-sm font-extrabold text-white transition hover:brightness-110 active:scale-[0.98]"
              >
                <Mail className="h-4 w-4" />
                <span>Hubungi Tim Iklan Langsung</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
