import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Kebijakan Privasi (Privacy Policy)",
  description:
    "Kebijakan privasi resmi Dapur Remaja (dapurremaja.id) mengenai pengumpulan data, cookie, layanan iklan Google AdSense, dan perlindungan privasi pengguna.",
  path: "/kebijakan-privasi",
});

export default function KebijakanPrivasiPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Kebijakan Privasi", path: "/kebijakan-privasi" },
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
              Dokumen Legal Resmi • dapurremaja.id
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Kebijakan Privasi
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Terakhir diperbarui: Desember 2026 — Dapur Remaja
            </p>
          </header>

          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-display text-lg font-extrabold text-white">
              1. Informasi yang Kami Kumpulkan
            </h2>
            <p>
              Saat Anda mengakses <strong>dapurremaja.id</strong>, kami
              meminimalkan pengumpulan data pribadi. Data teknis dasar seperti
              jenis peramban dan preferensi lokal (misalnya status instal
              aplikasi) digunakan untuk meningkatkan kecepatan dan keamanan
              layanan.
            </p>
            <p>
              Saat Anda masuk dengan Google atau email, kami menyimpan nama,
              alamat email, foto profil (jika dari Google), serta data aktivitas
              seperti like, simpan video, komentar, dan kreator yang diikuti.
              Kata sandi akun email disimpan dalam bentuk hash yang aman. Mohon
              tidak mengirim data rahasia seperti NIK, nomor rekening, atau kata
              sandi melalui kolom komentar.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-display text-lg font-extrabold text-white">
              2. Penggunaan Cookie &amp; Google AdSense
            </h2>
            <p>
              Untuk mendukung operasional dan pengembangan aplikasi,{" "}
              <strong>dapurremaja.id</strong> bekerja sama dengan mitra
              periklanan pihak ketiga termasuk <strong>Google AdSense</strong>.
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Vendor pihak ketiga, termasuk Google, menggunakan{" "}
                <em>cookie</em> untuk menayangkan iklan berdasarkan kunjungan
                pengguna sebelumnya ke situs web kami atau situs web lain di
                internet.
              </li>
              <li>
                Penggunaan <em>cookie</em> periklanan oleh Google memungkinkan
                Google dan mitranya menayangkan iklan yang relevan kepada Anda.
              </li>
              <li>
                Anda dapat menonaktifkan personalisasi iklan kapan saja melalui{" "}
                <a
                  href="https://www.google.com/settings/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#25F4EE] underline"
                >
                  Pengaturan Iklan Google (Google Ads Settings)
                </a>{" "}
                atau melalui pengaturan cookie di browser Anda.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-display text-lg font-extrabold text-white">
              3. Tautan ke Situs Pihak Ketiga
            </h2>
            <p>
              Video yang diputar di situs ini dimuat melalui pemutar resmi
              YouTube. Kami tidak bertanggung jawab atas kebijakan privasi atau
              praktik pengolahan data pada situs eksternal di luar domain{" "}
              <strong>dapurremaja.id</strong>.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-display text-lg font-extrabold text-white">
              4. Hak Pengguna &amp; Kontak Privasi
            </h2>
            <p>
              Anda berhak meminta klarifikasi, pembaruan, atau penghapusan data
              akun Anda. Silakan hubungi tim kami melalui halaman{" "}
              <Link
                href="/kontak"
                className="font-bold text-[#25F4EE] underline"
              >
                Kontak
              </Link>{" "}
              atau email resmi{" "}
              <a
                href="mailto:mediadapurremaja@gmail.com"
                className="font-bold text-[#25F4EE] underline"
              >
                mediadapurremaja@gmail.com
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
