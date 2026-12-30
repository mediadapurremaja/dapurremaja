import type { Metadata } from "next";
import Link from "next/link";
import { Flame, Radio, Sparkles, CheckCircle2 } from "lucide-react";
import { DrLogo } from "@/components/ui/DrLogo";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Tentang Dapur Remaja",
  description:
    "Mengenal DR (Dapur Remaja — dapurremaja.id), platform hiburan video pendek & YouTube Shorts bergaya TikTok untuk generasi muda Indonesia.",
  path: "/tentang",
});

export default function TentangPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Tentang Kami", path: "/tentang" },
  ]);

  return (
    <div className="min-h-[100dvh] bg-[#07070a] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
        />

        <header className="rounded-3xl border border-white/10 bg-[#101017] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <DrLogo size={48} className="h-12 w-12" />
            <div>
              <p className="text-xs font-bold tracking-wide text-[#FE2C55] uppercase">
                Dapur Remaja • Hiburan Video Pendek
              </p>
              <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Tentang dapurremaja.id
              </h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
            <strong>dapurremaja.id</strong> adalah ruang untuk menemukan video pendek, video panjang,
            dan tulisan tentang budaya anak muda yang dikelola resmi oleh{" "}
            <strong>Dapur Remaja</strong>. Pengguna bisa swipe cepat, mencari
            video YouTube, menyimpan favorit, berkomentar, dan mengikuti kreator
            favorit. Baca juga <a className="font-bold underline" href="/original">DR Original</a> untuk latihan membuat karya sendiri. Video yang disematkan berasal dari YouTube dan kreditnya tetap milik kreator masing-masing.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-white/10 bg-[#101017] p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FE2C55]/15 text-[#FE2C55]">
              <Flame className="h-5 w-5" />
            </span>
            <h2 className="mt-3 font-display text-lg font-extrabold text-white">
              Hiburan Nonstop, Super Ringan
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Feed vertikal ringan dengan pemutar hemat data, tanpa boros
                  animasi.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Pencarian video YouTube dengan hasil lengkap dari sumber resmi.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Bisa dipasang sebagai aplikasi (PWA) di HP Android dan laptop.
                </span>
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#101017] p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <Radio className="h-5 w-5" />
            </span>
            <h2 className="mt-3 font-display text-lg font-extrabold text-white">
              Ekosistem Lokal &amp; Nasional
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Berakar di Kota Depok dan Jabodetabek, Dapur Remaja terintegrasi
              dengan ekosistem media{" "}
              <strong>Radio DRFM 107.8 FM</strong> dan jaringan infrastruktur{" "}
              <strong>DR Network</strong> (PT Dapur Remaja Multi Sarana).
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/resmi"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white/10 px-3.5 text-xs font-bold text-white hover:bg-white/15"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#25F4EE]" />
                Klarifikasi Domain Resmi
              </Link>
              <Link
                href="/kontak"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#FE2C55] px-3.5 text-xs font-bold text-white hover:brightness-110"
              >
                Hubungi Tim DR
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
