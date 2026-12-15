# AGENTS.md — Pedoman Arsitektur, UI/UX & Standar Kode `dapurremaja.id`

Dokumen ini adalah **aturan wajib (source of truth)** bagi seluruh AI Coding Agent maupun developer yang menulis, mengubah, atau meninjau kode pada repositori **Dapur Remaja (`dapurremaja.id`)**. Setiap perubahan kode wajib mematuhi seluruh standar di bawah ini tanpa pengecualian.

---

## 1. ATURAN UTAMA #1: UI/UX Ultra-Responsif & Estetika Gen-Z Modern

Lebih dari **85% target audiens `dapurremaja.id`** adalah pelajar SMA/SMK, mahasiswa, dan *fresh graduate* Indonesia yang mengakses situs melalui smartphone (mulai dari layar kompak 360px hingga flagship, tablet, dan laptop kampus). **Tampilan wajib terasa sekelas aplikasi native modern yang dicintai anak muda.**

### 1.1 Mobile-First & Multi-Device Fluidity (Wajib Mutlak)
- **Kanvas Desain Utama**: Bangun setiap komponen mulai dari lebar **`360px – 430px`** terlebih dahulu, lalu tingkatkan secara proporsional ke Tablet (`md: 768px`), Laptop (`lg: 1024px`), dan Desktop Lebar (`xl: 1280px`, `2xl: 1536px`).
- **Dilarang Overflow Horizontal**: Tidak boleh ada satu pun elemen, tabel daya tampung prodi, atau kode/teks URL panjang yang menyebabkan *horizontal scroll* tidak sengaja di layar HP (`overflow-x: clip` & pembungkus tabel responsif/kartu adaptif).
- **Navigasi Ramah Jempol (*Thumb-Zone Ergonomics*)**:
  - Pada layar mobile (`< 768px`), sediakan **Sticky Bottom Navigation Bar** bergaya aplikasi modern (maksimal 5 menu utama: *Beranda, Kalender, Loker, Kampus/Tryout, Cari*) dengan `padding-bottom: env(safe-area-inset-bottom)`.
  - Seluruh tombol interaktif, *chip* filter, dan link kartu wajib memiliki area sentuh minimal **`44px × 44px`**.
  - Gunakan **Bottom Sheet / Drawer** untuk filter pencarian loker/beasiswa di mobile, bukan *dropdown* bertumpuk yang sempit dan sulit disentuh.
- **Desktop Bento Grid**: Pada layar lebar (`>= 1024px`), manfaatkan ruang secara cerdas menggunakan **Bento Grid Layout** (misal: kolom utama daftar peluang + *sticky sidebar* hitung mundur SNPMB/beasiswa terdekat + filter cepat), jangan sekadar menarik tampilan mobile menjadi satu kolom raksasa yang melelahkan mata.

### 1.2 Bahasa Visual yang Disukai Anak Muda (Gen-Z Aesthetic)
- **Bersih, Tajam, Bukan Portal Berita Jadul**:
  - **DILARANG** membuat tampilan seperti portal berita konvensional yang penuh *banner* berkedip, teks berdesakan, *carousel* lambat, atau *pop-up* yang menutupi layar.
  - Gunakan pola **Bento Cards** dengan sudut membulat modern (`rounded-2xl`), *border* tipis bertekstur halus, hierarki visual tegas, dan *whitespace* yang lega.
- **Tipografi Modern & Mudah Dipindai (*Scannable*)**:
  - Gunakan font sans-serif geometris/humanis yang segar dan tajam di layar HP (seperti **Plus Jakarta Sans** untuk judul/UI dan **Inter** untuk teks bacaan panjang, serta **JetBrains Mono** untuk angka *countdown*, skor tryout, dan persentase keketatan).
  - Anak muda memindai (*scan*), bukan membaca dinding teks: setiap halaman lowongan/beasiswa wajib diawali kotak **"⚡ Intisari 10 Detik"** (Syarat Jenjang, Lokasi/Sistem Kerja, Gaji/Benefit, Deadline, Status Verifikasi).
- **Tema Terang & Gelap (*Light & Dark Mode* Kelas Satu)**:
  - Wajib mendukung *Light Mode* (cerah, bersih untuk dibaca siang hari di sekolah/kampus) dan *Dark Mode* (nyaman untuk belajar malam/tryout tanpa silau, memakai warna gelap pekat elegan seperti `zinc-950`/`slate-950`, bukan hitam mati `#000000` dengan kontras menyakitkan).
  - Warna aksen harus energik namun tetap menjaga rasio kontras keterbacaan minimal **WCAG AA (`4.5:1`)**.
- **Micro-Interactions & Feedback Instan**:
  - Berikan umpan balik visual cepat (`150ms – 200ms`) pada saat tombol ditekan (`active:scale-[0.98]`), saat menyimpan bookmark peluang, atau saat menyalin tautan.
  - Gunakan **Skeleton Shimmer** yang presisi sesuai bentuk kartu saat memuat data dinamis — hindari layar putih kosong atau *spinner* kaku di tengah halaman.
  - Hormati pengaturan aksesibilitas perangkat pengguna (`prefers-reduced-motion`).
- **Fitur "1-Tap Shareable" untuk TikTok / IG Story / WhatsApp**:
  - Setiap info penting (hasil tryout, jadwal penutupan pendaftaran, hasil cek loker palsu, loker pilihan) harus memiliki aksi berbagi cepat dengan teks ringkas + visual *Share Card* yang keren.

### 1.3 Anggaran Performa di Jaringan Seluler Indonesia
- Target wajib Core Web Vitals di perangkat Android kelas menengah (4G):
  - **LCP (Largest Contentful Paint)**: `< 2.0 detik`
  - **INP (Interaction to Next Paint)**: `< 150 ms`
  - **CLS (Cumulative Layout Shift)**: `< 0.05` (setiap gambar dan slot iklan wajib memiliki dimensi/rasio aspek yang sudah dipesan).
- Minimalkan pengiriman JavaScript ke browser: utamakan **React Server Components (RSC)** dan hanya gunakan `"use client"` pada komponen daun (*leaf components*) yang benar-benar membutuhkan state/event browser (seperti kalkulator, timer hitung mundur, pengerjaan soal tryout, dan drawer filter).

---

## 2. ATURAN #2: Arsitektur 100% Serverless (Tanpa Backend Terpisah)

Proyek ini **tidak menggunakan server backend terpisah** (tidak ada Express/Fastify/VPS/Docker daemon yang berjalan terus-menerus). Seluruh sistem berdiri di atas arsitektur serverless berikut:

### 2.1 Next.js App Router (TypeScript Strict)
- Gunakan **Next.js App Router** dengan TypeScript mode `strict: true` (dilarang menggunakan `any`).
- Gunakan **Incremental Static Regeneration (ISR)** dan `revalidateTag` / `revalidatePath` untuk halaman katalog loker, beasiswa, kalender, dan database kampus agar halaman terbuka secepat situs statis namun tetap terbarui otomatis saat pipeline AI selesai memverifikasi data baru.
- **Jangan menjalankan proses berat (> 3 detik)** secara sinkron di dalam Server Actions atau halaman user. Semua proses AI massal, *fetching* sumber eksternal, dan pembaruan batch wajib dilempar ke **Upstash QStash**.

### 2.2 Neon Serverless PostgreSQL (`@neondatabase/serverless` + Drizzle ORM)
- Gunakan driver HTTP/WebSocket resmi `@neondatabase/serverless` yang dipadukan dengan **Drizzle ORM**.
- **DILARANG** membuka koneksi TCP PostgreSQL tradisional tanpa pooling serverless karena akan menyebabkan habisnya koneksi (*connection exhaustion*) saat terjadi lonjakan trafik pengumuman SNBP/SNBT.
- Setiap query daftar publik wajib memakai *pagination* berbasis kursor atau batas (`LIMIT`) ketat dan indeks database pada kolom filter utama (`slug`, `category`, `deadline_at`, `city`, `education_level`, `status`).

### 2.3 Upstash (Redis & QStash / Workflow)
- **Upstash Redis (`@upstash/redis` & `@upstash/ratelimit`)**:
  - Gunakan melalui REST/HTTP (kompatibel penuh dengan Edge & Serverless).
  - Wajib pasang **Rate Limiting** pada seluruh endpoint sensitif: tool *Cek Loker Palsu AI*, submit jawaban *Tryout*, dan pencarian *autocomplete* untuk mencegah penyalahgunaan kuota API dan serangan bot.
  - Gunakan Redis untuk menyimpan cache perhitungan berat, sesi tryout aktif, dan *Live Leaderboard*.
- **Upstash QStash (`@upstash/qstash`)**:
  - Semua endpoint Next.js yang menerima tugas terjadwal/antrean dari QStash (`/api/workflows/*`) **WAJIB** memverifikasi tanda tangan kriptografis menggunakan `verifySignatureAppRouter`. Endpoint tanpa verifikasi signature dilarang keras naik ke produksi.
  - Desain setiap job agar **idempoten** (aman jika QStash melakukan *automatic retry* ketika terjadi gangguan jaringan sementara).

### 2.4 Cloudinary (Penyimpanan & Transformasi Gambar Otomatis)
- **DILARANG** menyimpan file gambar upload di filesystem lokal server atau melewatkan file biner besar melalui body request fungsi serverless Next.js.
- Untuk upload manual (misal logo perusahaan/poster oleh admin), gunakan **Direct Signed Upload** dari klien langsung ke Cloudinary.
- Seluruh gambar yang ditampilkan ke pengunjung wajib memakai optimasi otomatis Cloudinary (`f_auto,q_auto` dan lebar responsif `w_auto` / `sizes` yang tepat).
- Manfaatkan **Cloudinary URL Transformation / Text Overlays** untuk mencetak *OG Image* dan *Kartu Share Sosmed* secara otomatis ketika AI mempublikasikan peluang baru (menyimpan hanya `public_id` dan metadata ringan di Neon PostgreSQL).

---

## 3. ATURAN #3: Standar AI Otomasi & Verifikasi (Groq `gpt-oss`)

Kita menggunakan **Groq Cloud** untuk inferensi berkecepatan tinggi dengan dua model penalaran *open-weight*:
- **`openai/gpt-oss-20b`**: Untuk ekstraksi data terstruktur cepat, normalisasi format tanggal/gaji/lokasi, deduplikasi semantik, dan penyaringan *red-flag* tahap pertama.
- **`openai/gpt-oss-120b`**: Untuk penalaran verifikasi keamanan mendalam (*anti-scam reasoning*), penilaian `trust_score` (0–100), serta penulisan ulang konten yang orisinal, akurat, dan ramah pembaca muda Indonesia.

### Aturan Teknis Kritis Penggunaan `gpt-oss-20b` & `gpt-oss-120b` di Groq:
1. **Wajib Structured Outputs (`json_schema`)**: Selalu gunakan `response_format: { type: "json_schema", json_schema: { strict: true, ... } }` yang divalidasi ulang dengan **Zod** sebelum masuk ke Neon PostgreSQL.
2. **Larangan `reasoning_format: "raw"` Bersama JSON/Tools**: Karena `gpt-oss-20b` dan `gpt-oss-120b` adalah model *reasoning*, **JANGAN PERNAH** mengirim parameter `reasoning_format: "raw"` saat menggunakan Structured Outputs atau Tool Calling (akan menghasilkan error `400 Bad Request` dari API Groq). Gunakan konfigurasi `parsed` atau biarkan default.
3. **Jangan Gunakan Parallel Tool Calling**: Model keluarga `gpt-oss` di Groq mendukung *tool calling* tunggal/sekuensial, bukan paralel; utamakan pola ekstraksi `json_schema` terstruktur dalam pipeline bertahap.
4. **Prinsip Anti-Halusinasi & Anti-Scam (Zero Tolerance)**:
   - AI **dilarang keras mengarang** tautan pendaftaran, nominal gaji, atau tanggal penutupan yang tidak ada di sumber asli (gunakan `null` atau `"Tidak dicantumkan resmi"` jika data tidak tersedia).
   - Lowongan kerja yang meminta biaya dalam bentuk apa pun (biaya admin, pelatihan berbayar di awal, *reimburse* tiket travel/hotel, deposit *task scam*), atau mencatut nama BUMN/korporasi besar memakai email gratisan (`@gmail.com`, `@yahoo.com`) maupun formulir tidak resmi, **WAJIB** ditolak otomatis (`status = REJECTED_SCAM`).
   - Hanya item dari sumber *whitelist* resmi dengan `trust_score >= 85` yang boleh langsung `PUBLISHED`; skor `60 – 84` harus masuk ke `NEEDS_REVIEW` untuk disetujui admin dalam 1 klik.

---

## 4. ATURAN #4: SEO Teknis, Schema.org & Keamanan

Untuk mencapai target ratusan ribu hingga jutaan pengunjung harian secara organik di Indonesia:
1. **Dynamic Metadata & Bahasa**: Seluruh halaman publik menggunakan `lang="id"`, judul SEO yang menggugah klik namun jujur (tanpa *clickbait* murahan), canonical URL absolut ke `https://dapurremaja.id/...`, dan OpenGraph image berukuran `1200x630`.
2. **Structured Data (JSON-LD) Wajib**:
   - Halaman detail lowongan kerja: **`JobPosting`** (sesuai spesifikasi *Google for Jobs* termasuk `title`, `description`, `datePosted`, `validThrough`, `hiringOrganization`, `jobLocation` / `TELECOMMUTE`).
   - Halaman jadwal pendaftaran/beasiswa: **`Event`** & **`BreadcrumbList`**.
   - Halaman panduan SNBP/SNBT/Kampus: **`FAQPage`** & **`Article`**.
3. **Higiene URL (Programmatic SEO)**: Gunakan *slug* bersih berhuruf kecil tanpa parameter query berantakan (contoh: `/loker/fresh-graduate-analis-data-depok-pt-xyz`, `/kampus/universitas-indonesia/ilmu-komputer`).
4. **Keamanan & Rahasia**:
   - Validasi seluruh `process.env` saat *startup/build* menggunakan skema Zod terpusat (`src/env.ts`).
   - Jangan pernah mengekspos `DATABASE_URL`, `UPSTASH_REDIS_REST_TOKEN`, `QSTASH_TOKEN`, `CLOUDINARY_API_SECRET`, atau `GROQ_API_KEY` ke komponen klien atau variabel berawalan `NEXT_PUBLIC_`.
   - Sanitasi seluruh konten HTML/Markdown sebelum dirender untuk mencegah XSS.

---

## 5. ATURAN #5: Jalur Deployment Vercel & GitHub Resmi (WAJIB — DILARANG SALAH AKUN!)

> **PERINGATAN KERAS:** Proyek **`dapurremaja.id`** memiliki jalur akun Vercel dan GitHub **khusus milik Dapur Remaja**, terpisah sepenuhnya dari akun pribadi developer.

- **DILARANG KERAS mendeploy, menautkan, membuat env var, atau mengoperasikan proyek `dapurremaja` di akun/team `Irham Saleh's projects` (`team_M8Tuq6KCaadNoo9hkxzc7EvC` / MCP server `vercel` pribadi).**
- **WAJIB gunakan hanya jalur resmi Dapur Remaja:**
  - **MCP Vercel yang benar:** `vercel-dapurremaja`
  - **Team Vercel resmi:** `Dapur Remaja` (`team_9qYVW6uiTudwwEN9ib67zmzD`, slug `dapur-remaja`)
  - **Project ID Vercel resmi:** `prj_GveqQJTlwONfGWcbUrjJXLZ5vg5a` (`dapurremaja`, domain `dapurremaja.id` & `www.dapurremaja.id`)
  - **MCP GitHub & Remote resmi:** `github-dapurremaja` / `origin` → `mediadapurremaja/dapurremaja` (branch `main`, email `mediadapurremaja@gmail.com`)
- **Sebelum menjalankan perintah deploy/Vercel CLI atau memanggil tool MCP Vercel apa pun**, selalu verifikasi bahwa:
  1. Server MCP yang dipanggil adalah **`vercel-dapurremaja`** (BUKAN `vercel`).
  2. **JANGAN jalankan `vercel` / `vercel --prod` secara langsung di terminal lokal** tanpa token/scope Dapur Remaja, karena CLI lokal terautentikasi ke akun pribadi `irhamsaleh` (`irham-salehs-projects`).
  3. Deployment produksi **WAJIB** dipicu melalui `git push origin main` ke repositori resmi `mediadapurremaja/dapurremaja` atau dikelola melalui MCP **`vercel-dapurremaja`**.
