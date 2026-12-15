import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Syarat, Ketentuan & Disclaimer",
  description:
    "Syarat penggunaan layanan, disclaimer konten video YouTube, serta kebijakan hak cipta di Dapur Remaja (dapurremaja.id).",
  path: "/syarat-ketentuan",
});

export default function SyaratKetentuanPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Syarat & Ketentuan", path: "/syarat-ketentuan" },
  ]);

  return (
    <div className="min-h-[100dvh] bg-[#07070a] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
        />

        <article className="space-y-6 rounded-3xl border border-white/10 bg-[#101017] p-6 sm:p-8">
          <header className="border-b border-white/10 pb-5">
            <p className="text-xs font-bold tracking-wide text-[#25F4EE] uppercase">
              Ketentuan Layanan • Dapur Remaja
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Syarat, Ketentuan &amp; Disclaimer
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Berlaku untuk seluruh pengunjung situs dapurremaja.id
            </p>
          </header>

          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-display text-lg font-extrabold text-white">
              1. Sifat Layanan
            </h2>
            <p>
              <strong>dapurremaja.id</strong> adalah platform hiburan video
              pendek yang menampilkan video dari YouTube melalui pemutar resmi
              YouTube. Kami bukan pemilik video yang ditampilkan dan tidak
              mengunggah ulang konten kreator.
            </p>
            <p>
              Pengguna wajib menggunakan layanan secara wajar, tidak mengirim
              komentar yang melanggar hukum, SARA, perjudian, atau spam.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-display text-lg font-extrabold text-white">
              2. Hak Cipta &amp; Konten Pihak Ketiga
            </h2>
            <p>
              Seluruh tulisan, antarmuka, kode sumber, dan logo{" "}
              <strong>DR</strong> merupakan aset milik{" "}
              <strong>Dapur Remaja</strong>. Hak cipta video tetap milik kreator
              YouTube masing-masing. Jika Anda pemilik konten dan keberatan
              dengan tampilnya video di aplikasi kami, hubungi kami untuk
              penghapusan.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-display text-lg font-extrabold text-white">
              3. Pelaporan Koreksi atau Penyalahgunaan
            </h2>
            <p>
              Jika Anda menemukan konten bermasalah, tautan rusak, atau
              pelanggaran hak cipta, laporkan kepada tim kami melalui halaman{" "}
              <Link
                href="/kontak"
                className="font-bold text-[#25F4EE] underline"
              >
                Kontak
              </Link>{" "}
              agar dapat kami tindak lanjuti maksimal 1×24 jam.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
