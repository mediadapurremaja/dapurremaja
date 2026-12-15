import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Megaphone, Radio, Video } from "lucide-react";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Kontak Tim DR & Kerja Sama Iklan",
  description:
    "Hubungi tim Dapur Remaja (dapurremaja.id) di Depok untuk kirim video, kerja sama iklan digital, dan Radio DRFM 107.8 FM.",
  path: "/kontak",
});

export default function KontakPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Kontak", path: "/kontak" },
  ]);

  return (
    <div className="min-h-[100dvh] bg-[#07070a] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
        />

        <header className="rounded-3xl bg-gradient-to-r from-[#FE2C55] to-[#FF7828] p-6 sm:p-8">
          <p className="text-xs font-bold tracking-wide text-white/80 uppercase">
            Dapur Remaja • Depok, Jawa Barat
          </p>
          <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
            Hubungi Tim DR &amp; Kemitraan
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/90">
            Kirim video YouTube pilihanmu, laporkan konten bermasalah, atau
            diskusikan kerja sama iklan digital dan Radio DRFM 107.8 FM.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#101017] p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#25F4EE]/15 text-[#25F4EE]">
              <Mail className="h-5 w-5" />
            </span>
            <h2 className="mt-3 font-display text-lg font-extrabold text-white">
              Email Resmi
            </h2>
            <p className="mt-1.5 text-sm text-zinc-300">
              Untuk kerja sama, koreksi konten, atau permintaan penghapusan
              video:
            </p>
            <a
              href="mailto:mediadapurremaja@gmail.com"
              className="mt-3 block font-mono-num text-sm font-bold text-[#25F4EE] underline hover:text-[#25F4EE]/80"
            >
              mediadapurremaja@gmail.com
            </a>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101017] p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Megaphone className="h-5 w-5" />
            </span>
            <h2 className="mt-3 font-display text-lg font-extrabold text-white">
              Iklan &amp; Media Kit
            </h2>
            <p className="mt-1.5 text-sm text-zinc-300">
              Pasang iklan banner di aplikasi DR atau bundel siaran Radio DRFM
              107.8 FM.
            </p>
            <Link
              href="/pasang-iklan"
              className="mt-3 inline-flex min-h-[44px] items-center rounded-xl bg-emerald-600 px-4 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              Lihat Paket Media Kit &amp; Iklan →
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101017] p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FE2C55]/15 text-[#FE2C55]">
              <Video className="h-5 w-5" />
            </span>
            <h2 className="mt-3 font-display text-lg font-extrabold text-white">
              Kirim Video YouTube
            </h2>
            <p className="mt-1.5 text-sm text-zinc-300">
              Punya video seru? Masuk dengan Google lalu tekan tombol + di
              aplikasi untuk membagikan link YouTube.
            </p>
            <Link
              href="/"
              className="mt-3 inline-flex min-h-[44px] items-center rounded-xl bg-[#FE2C55] px-4 text-xs font-extrabold text-white hover:brightness-110"
            >
              Buka Feed DR →
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101017] p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
              <MapPin className="h-5 w-5" />
            </span>
            <h2 className="mt-3 font-display text-lg font-extrabold text-white">
              Kantor &amp; Studio
            </h2>
            <p className="mt-1.5 text-sm text-zinc-300">
              <strong>Dapur Remaja</strong>
              <br />
              Sawangan, Kota Depok, Jawa Barat — Indonesia
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
              <Radio className="h-3.5 w-3.5 text-rose-500" />
              Terhubung dengan Radio DRFM 107.8 FM &amp; DR Network
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
