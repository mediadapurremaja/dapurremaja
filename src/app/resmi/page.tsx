import type { Metadata } from "next";
import { ShieldAlert, ShieldCheck, Radio, Globe } from "lucide-react";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Pernyataan Resmi & Klarifikasi Domain (.id)",
  description:
    "Pengumuman resmi Dapur Remaja bahwa platform resmi hanya beroperasi di dapurremaja.id.",
  path: "/resmi",
});

export default function ResmiPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Pernyataan Domain Resmi", path: "/resmi" },
  ]);

  return (
    <div className="min-h-[100dvh] bg-[#07070a] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
        />
        <header className="rounded-3xl border border-emerald-500/30 bg-emerald-950/30 p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
            <ShieldCheck className="h-3.5 w-3.5" />
            Pengumuman Resmi Dapur Remaja
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Platform Resmi Dapur Remaja Hanya di{" "}
            <span className="text-emerald-400">dapurremaja.id</span>
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            Seluruh layanan hiburan video pendek dan YouTube Shorts milik{" "}
            <strong>Dapur Remaja</strong> secara sah hanya beroperasi melalui
            domain resmi Indonesia{" "}
            <strong>https://dapurremaja.id</strong>.
          </p>
        </header>

        <section className="rounded-3xl border border-rose-500/30 bg-rose-950/30 p-6">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-rose-400" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-rose-200">
                Klarifikasi Domain Lama (<code>.com</code>)
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-rose-200/90">
                Domain lama berakhiran <code>.com</code> yang sudah kedaluwarsa{" "}
                <strong>bukan lagi milik, kelolaan, maupun tanggung jawab</strong>{" "}
                Dapur Remaja. Segala konten negatif atau perjudian daring pada
                domain lain di luar <code>dapurremaja.id</code> adalah
                penyalahgunaan oleh pihak tidak bertanggung jawab.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-3xl border border-white/10 bg-[#101017] p-6">
          <h2 className="font-display text-lg font-extrabold text-white">
            Jaringan Aset Digital Resmi Grup Dapur Remaja
          </h2>
          <ul className="space-y-2.5 text-sm text-zinc-300">
            <li className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-[#25F4EE]" />
              <span>
                <strong>dapurremaja.id</strong> — Platform Hiburan Video Pendek
                &amp; YouTube Shorts
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Radio className="h-4 w-4 text-rose-400" />
              <span>
                <strong>Radio DRFM 107.8 FM Depok</strong> (
                <code>radiodrfm.com</code>) — Stasiun Radio Anak Muda &amp;
                Informasi Depok
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-emerald-400" />
              <span>
                <strong>DR Network</strong> (<code>dapurremaja.net.id</code>) —
                PT Dapur Remaja Multi Sarana (ISP Sawangan, Depok)
              </span>
            </li>
          </ul>
        </section>

        <section className="space-y-3 rounded-3xl border border-white/10 bg-[#101017] p-6 text-sm leading-relaxed text-zinc-300">
          <h2 className="font-display text-lg font-extrabold text-white">
            Disclaimer &amp; Kontak Resmi
          </h2>
          <p>
            Video yang ditampilkan berasal dari pemutar resmi YouTube. Seluruh
            hak cipta video tetap milik kreator masing-masing.
          </p>
          <p>
            Kontak resmi:{" "}
            <a
              href="mailto:mediadapurremaja@gmail.com"
              className="font-bold text-[#25F4EE] underline"
            >
              mediadapurremaja@gmail.com
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
