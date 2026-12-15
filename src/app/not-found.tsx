import Link from "next/link";
import { Flame, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#07070a] px-6 text-center text-white">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-[#FE2C55] via-[#FF5A36] to-[#FFB008] shadow-[0_0_40px_rgba(254,44,85,0.4)]">
        <Flame className="h-8 w-8 text-white" />
      </div>
      <h1 className="font-display mt-6 text-3xl font-black tracking-tight">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-400">
        Video atau halaman yang kamu cari mungkin sudah pindah. Yuk balik ke FYP atau cari video seru lainnya!
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-[#FE2C55] to-[#FF7828] px-6 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
        >
          <Flame className="h-4 w-4" />
          <span>Kembali ke FYP</span>
        </Link>
        <Link
          href="/jelajah"
          className="flex min-h-[46px] items-center gap-2 rounded-full bg-white/10 px-6 text-sm font-bold text-white ring-1 ring-white/15 transition hover:bg-white/15"
        >
          <Search className="h-4 w-4" />
          <span>Cari Video YouTube</span>
        </Link>
      </div>
    </div>
  );
}
