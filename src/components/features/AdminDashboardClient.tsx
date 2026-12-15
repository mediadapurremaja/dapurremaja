"use client";

import { useCallback, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Users,
  Video,
  X,
} from "lucide-react";
import type { AdminUsersData, AdminUserRow } from "@/lib/admin-users";
import { DrLogo } from "@/components/ui/DrLogo";

type FilterKey = "all" | "google" | "email" | "active";

const PAGE_SIZE = 20;

function formatDateTime(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

export function AdminDashboardClient({
  initialAuthenticated,
  initialData,
}: {
  initialAuthenticated: boolean;
  initialData: AdminUsersData | null;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [secretInput, setSecretInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [data, setData] = useState<AdminUsersData | null>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = (await res.json()) as (AdminUsersData & { error?: string });
      if (!res.ok) throw new Error(json.error || "Gagal memuat pengguna.");
      setData({ stats: json.stats, users: json.users });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: secretInput }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Gagal masuk admin.");
      setSecretInput("");
      setAuthenticated(true);
      void loadUsers();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Akses ditolak.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setData(null);
  }

  const filteredUsers = useMemo(() => {
    const list = data?.users ?? [];
    const q = query.trim().toLowerCase();
    return list.filter((u) => {
      if (filter === "google" && !u.methods.includes("google")) return false;
      if (filter === "email" && !u.methods.includes("email")) return false;
      if (filter === "active" && u.activeSessions <= 0) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [data, filter, query]);

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#101017] p-6 shadow-2xl sm:p-8">
        <div className="flex items-center gap-3">
          <DrLogo size={42} className="h-10 w-10" />
          <div>
            <h1 className="font-display text-xl font-extrabold text-white">
              Panel Admin DR
            </h1>
            <p className="text-xs text-zinc-400">
              Masukkan kunci akses admin yang sama
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-secret"
              className="block text-xs font-bold text-zinc-300"
            >
              Kunci Akses Admin
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="admin-secret"
                type="password"
                required
                value={secretInput}
                onChange={(e) => setSecretInput(e.target.value)}
                placeholder="Masukkan kunci akses admin..."
                className="h-12 w-full rounded-2xl border border-white/15 bg-white/[0.05] pr-4 pl-10 text-sm text-white placeholder:text-zinc-500 focus:border-[#FE2C55] focus:outline-none"
              />
            </div>
          </div>

          {authError && (
            <div className="rounded-xl bg-rose-500/15 p-3 text-xs font-bold text-rose-300">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FE2C55] to-[#FF7828] px-5 text-sm font-extrabold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {authLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            <span>Masuk Panel Admin</span>
          </button>
        </form>
      </div>
    );
  }

  const stats = data?.stats;
  const shownUsers = filteredUsers.slice(0, visibleCount);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/10 bg-[#101017] p-5">
        <div>
          <h1 className="font-display text-xl font-extrabold text-white sm:text-2xl">
            Daftar Pengguna Login
          </h1>
          <p className="mt-0.5 text-xs text-zinc-400">
            Pantau pengguna yang masuk lewat Google atau email di DR.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadUsers()}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 px-3.5 text-xs font-bold text-zinc-200 hover:bg-white/[0.06] disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span>Segarkan</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold text-zinc-950 hover:bg-zinc-200"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs font-bold text-rose-300">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-white/10 bg-[#101017] p-4">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
            <Users className="h-3.5 w-3.5" /> Total Pengguna
          </span>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-white">
            {stats?.totalUsers ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101017] p-4">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
            <Globe className="h-3.5 w-3.5 text-[#25F4EE]" /> Login Google
          </span>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-[#25F4EE]">
            {stats?.googleUsers ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101017] p-4">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
            <Mail className="h-3.5 w-3.5 text-amber-400" /> Login Email
          </span>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-amber-300">
            {stats?.emailUsers ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101017] p-4">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Sesi Aktif
          </span>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-emerald-400">
            {stats?.activeSessions ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101017] p-4">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
            <Clock className="h-3.5 w-3.5 text-[#FE2C55]" /> Baru 7 Hari
          </span>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-[#FE2C55]">
            {stats?.newUsers7d ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101017] p-4">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
            <Video className="h-3.5 w-3.5 text-violet-400" /> Video Tersimpan
          </span>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-violet-300">
            {stats?.totalVideos ?? 0}
          </p>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Cari nama atau email pengguna..."
            className="min-h-[44px] w-full rounded-2xl border border-white/15 bg-white/[0.05] pr-9 pl-10 text-sm text-white placeholder:text-zinc-500 focus:border-[#FE2C55] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-zinc-300"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          {(
            [
              { key: "all", label: `Semua (${data?.users.length ?? 0})` },
              { key: "google", label: "Google" },
              { key: "email", label: "Email" },
              { key: "active", label: "Sesi Aktif" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setFilter(t.key);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-extrabold transition ${
                filter === t.key
                  ? "bg-white text-zinc-950"
                  : "border border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Users List */}
      {shownUsers.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-10 text-center text-sm text-zinc-400">
          Tidak ada pengguna yang cocok dengan pencarian.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-3xl border border-white/10 bg-[#101017] md:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-[11px] font-bold tracking-wide text-zinc-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Pengguna</th>
                  <th className="px-4 py-3">Metode Login</th>
                  <th className="px-4 py-3">Gabung</th>
                  <th className="px-4 py-3">Login Terakhir</th>
                  <th className="px-4 py-3">Sesi</th>
                  <th className="px-4 py-3">Perangkat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {shownUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {u.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={u.avatarUrl}
                            alt={u.fullName}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-full object-cover ring-1 ring-white/20"
                          />
                        ) : (
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FE2C55] to-[#FF951A] text-[11px] font-extrabold text-white">
                            {initials(u.fullName)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-bold text-white">
                            {u.fullName}
                          </p>
                          <p className="truncate text-[11px] text-zinc-400">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <MethodBadges user={u} />
                    </td>
                    <td className="px-4 py-3 font-mono-num text-[11px] text-zinc-300">
                      {formatDateTime(u.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-mono-num text-[11px] text-zinc-300">
                      {formatDateTime(u.lastLoginAt)}
                    </td>
                    <td className="px-4 py-3">
                      <SessionBadge user={u} />
                    </td>
                    <td className="px-4 py-3 text-[11px] text-zinc-400">
                      {u.lastDevice || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {shownUsers.map((u) => (
              <div
                key={u.id}
                className="rounded-2xl border border-white/10 bg-[#101017] p-4"
              >
                <div className="flex items-start gap-3">
                  {u.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={u.avatarUrl}
                      alt={u.fullName}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-white/20"
                    />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FE2C55] to-[#FF951A] text-xs font-extrabold text-white">
                      {initials(u.fullName)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-white">
                      {u.fullName}
                    </p>
                    <p className="truncate text-xs text-zinc-400">{u.email}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <MethodBadges user={u} />
                      <SessionBadge user={u} />
                    </div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-zinc-400">
                  <div>
                    <span className="block font-bold text-zinc-500">Gabung</span>
                    <span className="font-mono-num text-zinc-200">
                      {formatDateTime(u.createdAt)}
                    </span>
                  </div>
                  <div>
                    <span className="block font-bold text-zinc-500">
                      Login terakhir
                    </span>
                    <span className="font-mono-num text-zinc-200">
                      {formatDateTime(u.lastLoginAt)}
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5">
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>{u.lastDevice || "Perangkat tidak diketahui"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredUsers.length > visibleCount && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="min-h-[44px] rounded-full border border-white/15 bg-white/[0.05] px-6 text-xs font-extrabold text-white hover:bg-white/10"
              >
                Muat {Math.min(PAGE_SIZE, filteredUsers.length - visibleCount)}{" "}
                Pengguna Lagi
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function MethodBadges({ user }: { user: AdminUserRow }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {user.methods.includes("google") && (
        <span className="inline-flex items-center gap-1 rounded-lg bg-[#25F4EE]/15 px-2 py-1 text-[10px] font-extrabold text-[#25F4EE]">
          <Globe className="h-3 w-3" /> Google
        </span>
      )}
      {user.methods.includes("email") && (
        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400/15 px-2 py-1 text-[10px] font-extrabold text-amber-300">
          <Mail className="h-3 w-3" /> Email
        </span>
      )}
      {user.emailVerified ? (
        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-extrabold text-emerald-300">
          <ShieldCheck className="h-3 w-3" /> Terverifikasi
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-500/20 px-2 py-1 text-[10px] font-bold text-zinc-300">
          Belum verifikasi
        </span>
      )}
      {user.role !== "USER" && (
        <span className="inline-flex items-center gap-1 rounded-lg bg-[#FE2C55]/20 px-2 py-1 text-[10px] font-extrabold text-[#FE2C55]">
          {user.role}
        </span>
      )}
    </span>
  );
}

function SessionBadge({ user }: { user: AdminUserRow }) {
  if (user.activeSessions > 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-extrabold text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {user.activeSessions} aktif · total {user.sessionsTotal}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-500/20 px-2 py-1 text-[10px] font-bold text-zinc-300">
      {user.sessionsTotal} sesi
    </span>
  );
}
