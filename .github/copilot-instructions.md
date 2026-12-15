# PERINGATAN KERAS — ATURAN DEPLOYMENT & ARSITEKTUR `dapurremaja.id`

File ini dibaca otomatis oleh GitHub Copilot / VS Code Agent. Wajib dipatuhi tanpa pengecualian!

## 1. DILARANG KERAS DEPLOY KE `Irham Saleh's projects` (VERCEL CLI / MCP `vercel` PRIBADI)
- **JANGAN PERNAH** menjalankan perintah `vercel`, `vercel deploy`, `vercel --prod`, `vercel link`, atau `npx vercel` di terminal proyek ini.
  - Alasan: Vercel CLI lokal terautentikasi ke akun pribadi `irhamsaleh` (`Irham Saleh's projects` / `team_M8Tuq6KCaadNoo9hkxzc7EvC`), **BUKAN** akun resmi Dapur Remaja. Menjalankan `vercel` CLI akan membuat proyek duplikat di akun pribadi yang selalu gagal build dan memicu peringatan error terus-menerus.
- **JANGAN PERNAH** memanggil MCP server `vercel` pribadi untuk proyek ini, dan **JANGAN PERNAH** menimpa atau menghapus `.vercel/project.json`.
- **JALUR DEPLOY RESMI HANYA SATU:**
  - Commit dan `git push origin main` ke repositori resmi `mediadapurremaja/dapurremaja` (Vercel pada team resmi **Dapur Remaja** akan otomatis mem-build & mempublikasikan ke `https://dapurremaja.id`).
  - Untuk pengecekan status deploy / env var via MCP, gunakan **HANYA** MCP server **`vercel-dapurremaja`** (`teamId: team_9qYVW6uiTudwwEN9ib67zmzD`, `projectId: prj_GveqQJTlwONfGWcbUrjJXLZ5vg5a`).
  - Untuk operasi GitHub via MCP, gunakan **HANYA** MCP server **`github-dapurremaja`**.

## 2. Pedoman Lengkap Proyek
- Selalu baca dan patuhi seluruh aturan arsitektur, UI/UX Gen-Z responsif, 100% Serverless (Next.js App Router, Neon + Drizzle, Upstash Redis/QStash, Cloudinary, Groq `gpt-oss`), dan SEO teknis pada file `AGENTS.md` di root repositori.
- Sebelum `git push origin main`, wajib pastikan `npx tsc --noEmit` lulus tanpa error.
