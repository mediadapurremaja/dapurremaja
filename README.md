# 🚀 Dapur Remaja (`dapurremaja.id`) — Master Blueprint

> **Transformasi dari Portal Berita Lokal menjadi Super-Portal Peluang, Kampus, Tryout & Karir Anak Muda #1 di Indonesia.**  
> Ekosistem Digital di bawah naungan **PT Media Dapur Remaja** (terintegrasi dengan **Radio DRFM 107.8 FM** & **DR Network ISP**).

---

## Daftar Isi
1. [Ringkasan Eksekutif & Visi Baru](#1-ringkasan-eksekutif--visi-baru)
2. [Hasil Riset Pola Trafik Web Indonesia (Mengapa Harus Pivot?)](#2-hasil-riset-pola-trafik-web-indonesia-mengapa-harus-pivot)
3. [Enam Pilar Produk Utama `dapurremaja.id`](#3-enam-pilar-produk-utama-dapurremajaid)
4. [Arsitektur Serverless Modern (Zero Dedicated Backend)](#4-arsitektur-serverless-modern-zero-dedicated-backend)
5. [Pipeline Otomasi & Verifikasi AI (Groq `gpt-oss-20b` / `120b`)](#5-pipeline-otomasi--verifikasi-ai-groq-gpt-oss-20b--120b)
6. [Mesin Pertumbuhan Trafik Menuju 1 Juta+ Kunjungan/Hari](#6-mesin-pertumbuhan-trafik-menuju-1-juta-kunjunganhari)
7. [Strategi Pemulihan Brand & Mitigasi Domain Lama (`.com`)](#7-strategi-pemulihan-brand--mitigasi-domain-lama-com)
8. [Model Bisnis & Monetisasi](#8-model-bisnis--monetisasi)
9. [Rencana Struktur Proyek Next.js (Pra-Inisialisasi)](#9-rencana-struktur-proyek-nextjs-pra-inisialisasi)
10. [Roadmap Eksekusi Bertahap](#10-roadmap-eksekusi-bertahap)

---

## 1. Ringkasan Eksekutif & Visi Baru

**Dapur Remaja** memiliki sejarah kuat sebagai media online kebanggaan warga Depok dengan puluhan ribu pembaca harian serta slogan legendaris *"Aulanya Anak Muda Dewasa Yang Berhati Remaja"*. Namun, lanskap internet Indonesia telah berubah drastis:
1. Domain lama (`dapurremaja.com`) telah lepas dan disalahgunakan pihak luar, sehingga **`dapurremaja.id`** hadir sebagai identitas resmi baru yang lebih kredibel, lokal, dan tepercaya di mata masyarakat Indonesia maupun mesin pencari Google.co.id.
2. Menghidupkan kembali situs **murni blog berita umum** tidak lagi cukup untuk menembus jutaan trafik harian akibat fenomena *Zero-Click Search* (Google AI Overviews) dan dominasi konglomerasi media nasional.

### Positioning Baru
**`dapurremaja.id`** dibangun ulang sebagai **Youth Opportunity & Utility Platform** — tempat jutaan pelajar SMA/SMK, mahasiswa, *fresh graduate*, dan pencari kerja muda Indonesia datang setiap hari untuk:
- Mengecek **Kalender Pendaftaran Nasional** (SNBP, UTBK-SNBT, SPMB, Beasiswa, BUMN, CPNS).
- Mencari **Lowongan Kerja Terverifikasi (Bebas Penipuan/Scam)** & mengecek keaslian loker.
- Mengikuti **Tryout Online Gratis** & memakai **Kalkulator Peluang Kampus/Karir**.
- Membaca **Info Kuliah, Beasiswa, dan Update Lokal Jabodetabek** yang relevan, ringkas, dan langsung ke inti.

---

## 2. Hasil Riset Pola Trafik Web Indonesia (Mengapa Harus Pivot?)

Berdasarkan analisis tren trafik pencarian, perilaku Gen Z, dan perubahan algoritma mesin pencari di Indonesia:

| Fakta Lapangan di Indonesia | Dampak pada Media Lama | Peluang Emas untuk `dapurremaja.id` |
|---|---|---|
| **Google AI Overviews (Zero-Click)** memangkas trafik artikel berita informatif umum hingga puluhan persen. | Artikel *"Apa itu SNBT?"* atau berita saduran langsung dijawab AI di halaman Google tanpa klik. | AI **tidak bisa** menggantikan *tools* interaktif: ikut tryout, hitung peluang lolos prodi, filter loker aktif, atau setel pengingat deadline. |
| **Indonesia #1 Pusat Scam Loker di Asia-Pasifik** (riset keamanan kerja regional). | Pencari kerja trauma dengan link palsu, modus biaya travel, dan loker bodong di medsos. | Fitur **"Loker Terverifikasi AI + Redaksi"** dan tool **"Cek Loker Palsu"** akan menjadi magnet kepercayaan & *word-of-mouth* luar biasa. |
| **34%+ Gen Z mencari info lewat TikTok/IG/WA**, bukan mengetik URL portal berita secara langsung. | Portal berita penuh iklan *pop-up* ditinggalkan anak muda dalam `< 3 detik`. | UI sekelas aplikasi modern (*mobile-first*), bebas iklan mengganggu, dilengkapi **Kartu Share Otomatis (Cloudinary)** yang siap viral di TikTok & WA. |
| **Siklus Musiman Raksasa (Mega-Spikes)** terjadi sepanjang tahun di pendidikan & rekrutmen. | Blog biasa hanya ramai saat ada isu viral sesaat. | Siklus sambung-menyambung: **SNPMB/SNBP (Des–Mar) → UTBK-SNBT (Mar–Mei) → SPMB & KIP (Mei–Jul) → LPDP/BUMN/CPNS (Sepanjang Tahun)**. |

---

## 3. Enam Pilar Produk Utama `dapurremaja.id`

### Pilar 1: Kalender Pendaftaran Nasional (*The Retention Engine*)
Satu halaman utama interaktif berisi seluruh jadwal krusial anak muda Indonesia dengan hitung mundur (*live countdown*) ke detik penutupan:
- Jalur Masuk Kampus: **SNPMB (SNBP, UTBK-SNBT), Ujian Mandiri PTN, Politeknik, Sekolah Kedinasan**.
- Beasiswa: **KIP Kuliah, LPDP, Beasiswa Unggulan, BPI, Djarum, BCA, Tanoto, Beasiswa Luar Negeri**.
- Karir Pemula: **Rekrutmen Bersama BUMN, CPNS/PPPK, Management Trainee (MT), Magang Nasional**.
- Fitur Kunci: Filter berdasarkan jenjang (SMA / Mahasiswa / Lulusan Baru) + tombol **"Ingatkan Saya via WhatsApp Channel / Kalender HP (.ics)"**.

### Pilar 2: Lowongan Kerja Terverifikasi & Alat "Cek Loker Palsu"
- **Direktori Loker Terkurasi AI**: Fokus pada *Fresh Graduate*, *Entry-Level*, Magang, *Part-Time* Mahasiswa, BUMN, dan UMKM/Perusahaan Terverifikasi (dimulai kuat dari Depok/Jabodetabek lalu nasional).
- **Sistem Skor Kepercayaan (`Trust Score 0–100`)**: Setiap loker menampilkan indikator verifikasi domain email perusahaan, ketiadaan pungutan biaya, dan tautan sumber resmi.
- **Tool Interaktif "Cek Loker Asli atau Tipu?"**: Pengunjung cukup *copy-paste* pesan broadcast WA/Telegram atau link loker; AI Groq menganalisis indikasi penipuan dalam 2 detik dan menghasilkan kartu peringatan yang bisa dibagikan ke grup WA keluarga/teman.

### Pilar 3: Hub Info Kuliah, Kampus & SNBT/SPMB (*Programmatic SEO Engine*)
- Database terstruktur seluruh PTN, Politeknik, Kedinasan, dan PTS populer di Indonesia.
- Halaman detail per **Program Studi (Prodi)**: Daya tampung, peminat tahun sebelumnya, persentase keketatan, kisaran UKT, dan prospek karir lulusannya.
- **Kalkulator Rasionalisasi SNBP & Target Skor SNBT**: Alat bantu simulasi pilihan 1 dan pilihan 2 agar peluang lolos lebih terukur.

### Pilar 4: Tryout Online Gratis & Mini-Quiz Harian
- **Mini-Tryout 15 Menit (Tanpa Ribet)** & **Tryout Penuh UTBK-SNBT / TKD BUMN / SKD CPNS**.
- *Live Leaderboard* nasional & per kota/sekolah menggunakan **Upstash Redis**.
- Setelah selesai, sistem otomatis membuat **Kartu Skor Estetik (via Cloudinary)** bertuliskan *"Skor Penalaran Umum Gue 745! Berani adu skor di dapurremaja.id?"* — mesin pemasaran viral gratis di TikTok, IG Story, dan X.

### Pilar 5: Pusat Beasiswa Anti-Terlewat
- Katalog beasiswa SMP, SMA/SMK, D3/D4/S1, hingga S2/S3.
- Filter cerdas yang paling dicari pelajar Indonesia: *"Tanpa Syarat TOEFL/IELTS"*, *"Tanpa Minimal IPK Tinggi"*, *"Full Funded + Uang Saku"*, *"Khusus Warga Daerah Tertentu"*.

### Pilar 6: Kanal Lokal Depok–Jabodetabek & Sinergi Grup Dapur Remaja
Menjaga audiens akar rumput yang dulu mencintai Dapur Remaja, namun dengan kemasan baru:
- **Loker & Magang Jabodetabek**, info event kampus (UI, Gunadarma, PNJ, UPNVJ, IPB, dll.), UMKM kuliner ramah kantong pelajar (*"Dapur Kos"*), dan info publik krusial (KRL, cuaca ekstrem, layanan pemkot).
- **Sinergi Radio DRFM 107.8 FM**: Segmen harian *on-air* *"Info Loker & Kampus Dapur Remaja"* yang mengarahkan pendengar ke `dapurremaja.id`.
- **Sinergi ISP DR Network**: Menjadikan widget info terbaru `dapurremaja.id` sebagai portal informasi komunitas bagi ribuan pelanggan rumah tangga & pelajar pengguna WiFi DR Network.

---

## 4. Arsitektur Serverless Modern (Zero Dedicated Backend)

Sesuai keputusan arsitektur, proyek ini **100% Serverless** tanpa VPS/server backend tradisional yang harus dirawat manual. Biaya awal nyaris \$0 (memanfaatkan *free/hobby tier* yang royal), namun sanggup menahan lonjakan ratusan ribu pengunjung serentak saat pengumuman SNBP/SNBT.

```mermaid
flowchart TD
    User["📱 Pengunjung (85%+ Mobile Gen-Z)"] --> Edge["⚡ Next.js App Router (Serverless / Edge)"]

    subgraph DataAndCache["Data, Cache & Media Layer"]
        Edge -->|"Cache Hit < 15ms / Rate Limit / Leaderboard"| Redis["🟥 Upstash Redis (HTTP REST)"]
        Edge -->|"Cache Miss / Transaksi Data"| Neon["🐘 Neon Serverless PostgreSQL"]
        Edge -->|"Gambar f_auto,q_auto & Dynamic Share Cards"| Cloud["☁️ Cloudinary CDN"]
    end

    subgraph AsyncAIPipeline["Zero-Backend Automation Layer"]
        QStash["⏱️ Upstash QStash / Workflow (Cron & Queue)"] -->|"Trigger Terjadwal & Webhook Signed"| Worker["🔄 Next.js Route Handler (/api/workflows/*)"]
        Worker -->|"Tier-1 Ekstraksi & Filter Cepat"| Groq20["🧠 Groq: openai/gpt-oss-20b"]
        Worker -->|"Tier-2 Verifikasi Anti-Scam & Ringkasan"| Groq120["🧠 Groq: openai/gpt-oss-120b"]
        Worker -->|"Simpan Konten Terverifikasi"| Neon
        Worker -->|"Generate Poster / OG Card"| Cloud
        Worker -->|"Invalidate ISR Cache"| Edge
    end
```

### Pembagian Peran Teknologi

| Komponen | Layanan | Peran Spesifik di `dapurremaja.id` |
|---|---|---|
| **Frontend & Serverless API** | **Next.js (App Router)** | React Server Components (RSC), Incremental Static Regeneration (ISR), Dynamic Metadata & JSON-LD SEO, Route Handlers untuk webhook QStash. |
| **Database Utama** | **Neon PostgreSQL** | Menyimpan data loker, beasiswa, kampus/prodi, kalender pendaftaran, bank soal tryout, dan pengguna menggunakan `@neondatabase/serverless` + **Drizzle ORM** (via HTTP/WebSocket tanpa masalah *connection pool exhaustion*). |
| **Cache, Queue & Cron** | **Upstash (Redis + QStash)** | **Redis**: Cache halaman trafik tinggi, *rate-limiting* API AI/tryout, *live counter* & *leaderboard*. **QStash**: Penjadwal otomatis (*serverless cron*) & antrean *background job* dengan *auto-retry* tanpa takut terkena timeout serverless. |
| **Media & Share Card Engine** | **Cloudinary** | Optimasi gambar otomatis (`f_auto,q_auto`) agar super ringan di sinyal 4G Indonesia, *Direct Signed Upload* untuk logo/poster, serta pembuatan **OG Image & Kartu Share Sosmed dinamis** lewat transformasi URL lapisan teks (*text overlays*). |
| **Otak Kurasi & Anti-Scam** | **Groq Cloud API** | Inferensi LPU ultra-cepat dengan model open-weight penalaran **`openai/gpt-oss-20b`** dan **`openai/gpt-oss-120b`** menggunakan *Structured Outputs* (`json_schema`). |

---

## 5. Pipeline Otomasi & Verifikasi AI (Groq `gpt-oss-20b` / `120b`)

Untuk menjaga kualitas dan **mencegah loker palsu/halusinasi AI**, sistem tidak pernah melakukan *scraping* asal-asalan lalu langsung tayang tanpa filter. Kita menerapkan **Arsitektur Verifikasi 3 Lapis**:

```mermaid
sequenceDiagram
    participant Q as Upstash QStash (Cron)
    participant API as Next.js Workflow API
    participant R as Upstash Redis (Dedup)
    participant G20 as Groq (gpt-oss-20b)
    participant G120 as Groq (gpt-oss-120b)
    participant C as Cloudinary
    participant DB as Neon PostgreSQL

    Q->>API: Trigger jadwal cek sumber resmi (Signed Request)
    API->>R: Cek Hash URL / Judul (Cegah duplikat)
    R-->>API: Item Baru Terdeteksi
    API->>G20: Ekstrak JSON terstruktur + Deteksi awal Red-Flag Scam
    G20-->>API: JSON {posisi, instansi, deadline, gaji, initial_risk_flags}
    alt Terindikasi Scam Berat (Minta uang / Task scam / Judol)
        API->>DB: Tolak & catat pola ke daftar hitam (Blacklist)
    else Lolos Tahap 1
        API->>G120: Penalaran mendalam: Validasi kesesuaian domain resmi, tulis ulang gaya bahasa remaja profesional, beri Trust Score (0-100)
        G120-->>API: JSON Terverifikasi + Trust Score + Ringkasan + SEO Meta
        API->>C: Siapkan URL Dynamic OG / Poster Loker (f_auto,q_auto)
        alt Trust Score >= 85 & Sumber Whitelist Resmi
            API->>DB: Simpan status = PUBLISHED + Revalidate Halaman & Sitemap
        else Trust Score 60 - 84
            API->>DB: Simpan status = NEEDS_REVIEW (Antrean moderasi 1-klik Admin)
        end
    end
```

### Mengapa Kombinasi `gpt-oss-20b` dan `gpt-oss-120b` Sangat Efisien?
1. **`openai/gpt-oss-20b` (Pekerja Cepat & Hemat Kuota)**:
   - Memproses ratusan teks mentah dari RSS/halaman karir resmi/pengumuman kampus.
   - Membuang konten tidak relevan, mengekstrak tanggal pendaftaran, syarat pendidikan, lokasi kota, dan memfilter kata kunci berbahaya.
2. **`openai/gpt-oss-120b` (Verifikator Senior & Editor Konten)**:
   - Melakukan penalaran silang (*cross-reasoning*): Apakah email pendaftaran memakai `@gmail.com` padahal mengaku perusahaan besar/BUMN? Apakah tautan pendaftaran mengarah ke domain resmi?
   - Menulis ulang deskripsi menjadi format bersih khas `dapurremaja.id` (**"Intisari 10 Detik"**, **"Syarat Wajib"**, **"Cara Daftar Resmi"**, **"Tips Lolos"**) sehingga lolos dari penalti konten duplikat Google SEO.

---

## 6. Mesin Pertumbuhan Trafik Menuju 1 Juta+ Kunjungan/Hari

Mencapai **1.000.000 kunjungan/hari (~30 juta/bulan)** membutuhkan penggabungan **4 Mesin Trafik** sekaligus (tidak bisa hanya mengandalkan satu sumber):

### Mesin 1: Google for Jobs & Rich Snippets (`250.000 – 400.000 klik/hari`)
- Setiap halaman loker di `dapurremaja.id` otomatis menyematkan **Schema.org `JobPosting` JSON-LD** yang valid 100%.
- Efeknya: Lowongan muncul di **kotak khusus paling atas halaman pencarian Google** (di atas hasil web biasa!) lengkap dengan logo perusahaan, lokasi, batas waktu, dan tombol *"Lamar di Dapur Remaja"*.
- Setiap jadwal pendaftaran menyematkan **`Event` Schema**, dan panduan SNBT menyematkan **`FAQPage` Schema**.

### Mesin 2: Programmatic SEO Berbasis Data Nyata (`200.000 – 350.000 klik/hari`)
Membangun ribuan halaman indeks otomatis yang benar-benar bermanfaat dari tabel Neon PostgreSQL:
- `/kampus/[slug-ptn]/[slug-prodi]` → Contoh: *Daya Tampung & Keketatan Teknik Informatika UI SNBP/SNBT 2027* (~4.500+ halaman prodi PTN se-Indonesia).
- `/loker/kota/[kota]` & `/loker/lulusan/[jenjang]` → Contoh: *Lowongan Kerja Lulusan SMA/SMK Depok Terbaru Terverifikasi*, *Magang Mahasiswa Jakarta*.
- `/beasiswa/jenjang/[jenjang]` → Contoh: *Beasiswa Kuliah S1 Tanpa TOEFL Aktif Bulan Ini*.

### Mesin 3: Viral Loop Alat Interaktif & Share Card (`200.000 – 300.000 kunjungan/hari`)
- Kartu hasil **Tryout UTBK**, **Rasionalisasi Peluang PTN**, dan **Hasil Cek Loker Palsu** didesain dengan rasio `9:16` (IG Story / TikTok / WA Status) melalui Cloudinary.
- Setiap kartu memuat QR / domain jelas **`dapurremaja.id`**. Satu kreator pendidikan atau sepuluh grup angkatan SMA membagikan kartu skornya dapat memicu puluhan ribu kunjungan organik dalam hitungan jam.

### Mesin 4: Retensi Komunitas & Ekosistem Milik Sendiri (`150.000+ kunjungan/hari`)
- **WhatsApp Channel Resmi Dapur Remaja**: Mengirimkan 3 info paling krusial setiap pagi & sore (*"H-3 Penutupan Pendaftaran..."*, *"5 Loker BUMN & Fresh Graduate Hari Ini"*). Klik dari WA Channel memiliki CTR sangat tinggi di Indonesia.
- **PWA (Progressive Web App) & Web Push Notification**: Pengunjung mobile bisa menekan *"Pasang Dapur Remaja di Layar Utama"* layaknya aplikasi native tanpa perlu download dari Play Store, lengkap dengan pengingat H-3 dan H-1 sebelum deadline pendaftaran ditutup.
- **Promosi Silang Radio DRFM 107.8 FM & Jaringan ISP DR Network**.

---

## 7. Strategi Pemulihan Brand & Mitigasi Domain Lama (`.com`)

Karena domain lama `dapurremaja.com` jatuh ke tangan situs judi online akibat keterlambatan perpanjangan, langkah penyelamatan reputasi ini **wajib** dijalankan paralel dengan pembangunan situs:

1. **Pelaporan Resmi ke Komdigi**: Laporkan `dapurremaja.com` melalui portal **`aduankonten.id`** dan kanal aduan judol resmi agar domain tersebut diblokir di jaringan ISP Indonesia sehingga warga tidak terkecoh.
2. **Halaman Klarifikasi Resmi (`/resmi`) & Banner Edukasi**: Sediakan halaman resmi di `dapurremaja.id/resmi` yang menyatakan bahwa **PT Media Dapur Remaja** hanya beroperasi secara sah di **`dapurremaja.id`** (dan jaringan resmi Radio DRFM / DR Network), serta tidak memiliki kaitan apa pun dengan domain `.com` lama.
3. **Dominasi Kata Kunci Brand di Google**: Optimalkan `Organization` JSON-LD, Wikipedia/profil media lokal Depok, media sosial resmi (Instagram, TikTok, YouTube, LinkedIn, Linktree DRFM), sehingga ketika publik mengetik *"Dapur Remaja"*, peringkat #1 mutlak dikuasai oleh **`dapurremaja.id`**.
4. **Pengamanan Aset Domain `.id`**: Aktifkan *Auto-Renew* multi-tahun (3–5 tahun), kunci *Registrar Lock*, dan pasang DNSSEC melalui Cloudflare.

---

## 8. Model Bisnis & Monetisasi

Trafik tinggi di ceruk **Pendidikan, Beasiswa, dan Karir** memiliki nilai iklan (*CPM / RPM*) **2x hingga 4x lebih tinggi** dibandingkan situs berita gosip/umum:

1. **Programmatic Ads Ramah Pengguna (AdSense / Google AdX)**: Penempatan slot iklan yang sudah dikunci ukurannya (*zero layout shift*, tidak menutupi tombol baca/tryout) sehingga pendapatan tinggi tanpa merusak kenyamanan Gen Z.
2. **B2B Verified Job Posting (UMKM & Perusahaan)**: Pasang loker standar gratis (setelah lolos verifikasi), namun perusahaan bisa membayar paket terjangkau (misal Rp50.000 – Rp250.000) untuk label **"🔥 Prioritas / Featured + Siaran On-Air di Radio DRFM 107.8 FM"** — paket bundel unik yang tidak dimiliki Jobstreet atau Glints!
3. **Afiliasi Pendidikan & Karir**: Komisi afiliasi dari platform kursus bahasa Inggris (TOEFL/IELTS untuk syarat beasiswa), buku/paket belajar UTBK, sertifikasi skill digital, atau review CV.
4. **Freemium Tryout & Pembahasan AI**: Tryout & skor nasional **100% gratis** (untuk menarik jutaan user), sedangkan fitur opsional seperti *Download PDF Pembahasan Lengkap Step-by-Step* atau *Simulasi Tanpa Batas* bisa dibuka dengan *micro-payment* QRIS sangat murah (misal Rp5.000 – Rp15.000) atau gratis dengan membagikan link ke 3 teman.
5. **Sponsorship Kampus Swasta (PTS)**: Saat musim pengumuman SNBP/SNBT (banyak siswa belum lolos PTN), ruang rekomendasi **Jalur Beasiswa & Pendaftaran PTS Unggulan** bernilai sangat tinggi bagi bagian pemasaran universitas swasta.

---

## 9. Rencana Struktur Proyek Next.js (Pra-Inisialisasi)

> *Catatan: Proyek belum diinisialisasi pada tahap blueprint ini. Struktur di bawah adalah cetak biru saat masuk tahap eksekusi kode.*

```text
dapurremaja/
├── README.md                 # Master Blueprint (dokumen ini)
├── AGENTS.md                 # Standar UI/UX responsif & aturan arsitektur serverless
├── .env.example              # Template variabel environment (Neon, Upstash, Cloudinary, Groq)
├── .gitignore                # Proteksi file rahasia, build, & catatan strategi internal
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx                  # Bento Homepage: Live Countdown + Loker + Beasiswa + Tools
│   │   │   ├── kalender/                 # Kalender Pendaftaran Nasional Interaktif
│   │   │   ├── loker/                    # Direktori Loker Terverifikasi + Google for Jobs Schema
│   │   │   ├── cek-loker/                # Tool AI Pendeteksi Loker Palsu / Scam
│   │   │   ├── beasiswa/                 # Direktori & Filter Beasiswa
│   │   │   ├── kampus/                   # Info Kuliah, SNPMB, Database PTN & Prodi (Programmatic SEO)
│   │   │   ├── tryout/                   # Tryout Online Gratis & Leaderboard
│   │   │   ├── depok/                    # Kanal Spesial Akar Lokal Depok-Jabodetabek & Radio DRFM
│   │   │   └── resmi/                    # Klarifikasi Resmi Brand PT Media Dapur Remaja
│   │   ├── (admin)/                      # Dashboard Moderasi 1-Klik (Review AI Queue)
│   │   ├── api/
│   │   │   ├── workflows/                # Endpoint Upstash QStash (Groq AI Ingestion & Verification)
│   │   │   ├── cloudinary/               # Endpoint Signed Upload & Share Card Helper
│   │   │   └── og/                       # Fallback / Dynamic Metadata Helpers
│   │   ├── sitemap.ts                    # Dynamic Multi-Sitemap (Kampus, Loker, Beasiswa)
│   │   └── robots.ts                     # Pengaturan Crawler SEO
│   ├── components/
│   │   ├── ui/                           # Komponen UI ultra-responsif, cepat & ramah jempol
│   │   ├── cards/                        # BentoCard, VerifiedBadge, CountdownPill, ShareCardModal
│   │   └── layout/                       # Responsive Header + Mobile Bottom Navigation Bar
│   ├── db/
│   │   ├── index.ts                      # Koneksi Neon Serverless (@neondatabase/serverless)
│   │   └── schema.ts                     # Skema Drizzle ORM (opportunities, campuses, prodi, tryouts)
│   └── lib/
│       ├── groq.ts                       # Klien Groq (gpt-oss-20b & gpt-oss-120b Structured Outputs)
│       ├── redis.ts                      # Upstash Redis Cache, Leaderboard & Rate Limiter
│       ├── qstash.ts                     # Upstash QStash Publisher & Signature Verifier
│       ├── cloudinary.ts                 # Transformasi URL f_auto,q_auto & Dynamic Text Overlay
│       └── seo.ts                        # Generator JSON-LD (JobPosting, Event, FAQPage)
```

---

## 10. Roadmap Eksekusi Bertahap

### ⚡ Fase 0: Tangkap Momentum SNPMB 2027 (Minggu 1–2)
- Inisialisasi proyek Next.js Serverless + koneksi Neon, Upstash, dan Cloudinary.
- Rilis **Homepage Bento Ultra-Responsif**, **Kalender Pendaftaran Nasional 2027** (fokus langsung pada jadwal resmi SNBP & UTBK-SNBT 2027), serta halaman klarifikasi resmi `/resmi`.
- Luncurkan WhatsApp Channel & akun TikTok/IG `dapurremaja.id` berkolaborasi dengan siaran Radio DRFM 107.8 FM.

### 🔥 Fase 1: Mesin Loker Terverifikasi, Beasiswa & Anti-Scam (Bulan 1)
- Aktifkan pipeline otomatis **Upstash QStash + Groq (`gpt-oss-20b` & `gpt-oss-120b`)** untuk kurasi lowongan kerja & beasiswa terverifikasi.
- Pasang integrasi penuh **Google for Jobs (`JobPosting` Schema)** dan Google Search Console Indexing.
- Rilis fitur viral **"Cek Loker Asli atau Palsu?"** berbasis AI dengan kartu peringatan siap bagikan.

### 🚀 Fase 2: Programmatic SEO Kampus & Kalkulator PTN (Bulan 2–3)
- Publikasikan ribuan halaman database **Kampus & Daya Tampung/Keketatan Prodi** menjelang pendaftaran SNBP dan UTBK-SNBT.
- Rilis **Kalkulator Rasionalisasi Peluang Kampus** & **Mini-Tryout UTBK Gratis** lengkap dengan *Live Leaderboard* Upstash Redis dan *Share Card* Cloudinary.

### 🏆 Fase 3: Skala Nasional & Jutaan Trafik (Bulan 4–12)
- Perluas cakupan ke **Rekrutmen Bersama BUMN, Sekolah Kedinasan, CPNS/PPPK, dan SPMB Sekolah**.
- Aktifkan PWA + *Web Push Pengingat Deadline*, akun pengguna ringan (simpan loker/target prodi), dan portal mandiri pasang loker terverifikasi untuk UMKM & perusahaan nasional.
