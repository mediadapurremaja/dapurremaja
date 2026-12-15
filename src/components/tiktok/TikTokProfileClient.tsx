"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  CheckCircle2,
  Download,
  Heart,
  Info,
  Loader2,
  LogOut,
  Play,
  RefreshCw,
  Settings,
  Users,
  Video,
} from "lucide-react";
import type { PublicUser } from "@/lib/auth";
import type { UserEntertainmentSummary } from "@/lib/video-service";
import type { YouTubeVideoItem } from "@/lib/youtube";
import { TikTokNavShell } from "@/components/tiktok/TikTokNavShell";
import { DrLogo } from "@/components/ui/DrLogo";
import { usePWAInstallContext } from "@/components/pwa/PWAInstallProvider";
import { formatCompactCount, getInitials } from "@/components/tiktok/formatters";

interface TikTokProfileClientProps {
  initialUser: PublicUser | null;
  initialSummary: UserEntertainmentSummary | null;
  googleEnabled: boolean;
  smtpEnabled?: boolean;
  nextPath: string | null;
  authError: string | null;
  authMethod?: string | null;
  verified?: boolean;
  isNewUser?: boolean;
  resetToken?: string | null;
}

type ProfileTab = "liked" | "bookmarked" | "submitted" | "following" | "settings";
type AuthMode = "login" | "signup" | "forgot" | "reset";

const FRIENDLY_AUTH_NOTICES: Record<
  string,
  { message: string; tone: "info" | "warning" }
> = {
  google_cancelled: {
    message:
      "Login Google dibatalkan. Klik tombol di bawah kapan saja jika ingin masuk.",
    tone: "info",
  },
  google_not_configured: {
    message:
      "Login Google sedang disiapkan. Silakan masuk menggunakan email untuk sementara.",
    tone: "warning",
  },
  google_invalid_state: {
    message:
      "Sesi login Google sudah diperbarui. Klik 'Lanjut dengan Google' sekali lagi.",
    tone: "info",
  },
  google_state_mismatch: {
    message:
      "Sesi verifikasi login perlu diulang. Klik 'Lanjut dengan Google' sekali lagi.",
    tone: "info",
  },
  google_oauth_error: {
    message:
      "Proses otorisasi Google belum selesai. Silakan coba masuk kembali.",
    tone: "warning",
  },
  google_token_failed: {
    message:
      "Gagal menyelesaikan otorisasi Google. Silakan coba klik masuk sekali lagi.",
    tone: "warning",
  },
  google_profile_failed: {
    message:
      "Gagal membaca profil Google. Silakan coba masuk sekali lagi.",
    tone: "warning",
  },
  google_callback_error: {
    message:
      "Terjadi kendala sementara saat menyambungkan akun Google. Silakan coba lagi.",
    tone: "warning",
  },
  invalid_verify_link: {
    message:
      "Tautan verifikasi email tidak valid. Kirim ulang tautan baru di bawah.",
    tone: "warning",
  },
  expired_verify_link: {
    message:
      "Tautan verifikasi email sudah kedaluwarsa atau sudah dipakai. Kirim ulang verifikasi di bawah.",
    tone: "warning",
  },
  verify_failed: {
    message:
      "Verifikasi email belum berhasil diproses. Coba kirim ulang tautan verifikasi.",
    tone: "warning",
  },
};

export function TikTokProfileClient({
  initialUser,
  initialSummary,
  googleEnabled,
  smtpEnabled = true,
  nextPath,
  authError,
  authMethod = null,
  verified = false,
  isNewUser = false,
  resetToken = null,
}: TikTokProfileClientProps) {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(initialUser);
  const [tab, setTab] = useState<ProfileTab>("liked");
  const { canInstall, isInstalled, isInstalling, promptInstall } =
    usePWAInstallContext();

  const [authMode, setAuthMode] = useState<AuthMode>(
    resetToken ? "reset" : "login"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(
    null
  );

  const [notice, setNotice] = useState<{
    message: string;
    tone: "success" | "info" | "warning";
  } | null>(() => {
    if (verified) {
      return {
        message: "Email berhasil diverifikasi! Akun Dapur Remaja kamu sudah aktif.",
        tone: "success",
      };
    }
    if (authMethod === "google" && initialUser) {
      return {
        message: isNewUser
          ? `Akun barumu aktif lewat Google! Selamat datang, ${initialUser.fullName}.`
          : `Berhasil masuk dengan Google sebagai ${initialUser.fullName}.`,
        tone: "success",
      };
    }
    if (authError) {
      const mapped = FRIENDLY_AUTH_NOTICES[authError];
      if (mapped) return mapped;
      return {
        message: "Proses masuk belum selesai. Silakan coba masuk kembali.",
        tone: "info",
      };
    }
    return null;
  });

  // Clean one-time auth query parameters from URL so reloads stay spotless
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (authError || authMethod || verified || isNewUser) {
      const cleanUrl = nextPath
        ? `/profil?next=${encodeURIComponent(nextPath)}`
        : "/profil";
      window.history.replaceState(null, "", cleanUrl);
    }
  }, [authError, authMethod, verified, isNewUser, nextPath]);

  // Profile edit state
  const [editName, setEditName] = useState(initialUser?.fullName ?? "");
  const [editCity, setEditCity] = useState(initialUser?.city ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setNotice(null);
    try {
      if (authMode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = (await res.json()) as { error?: string; message?: string };
        if (!res.ok) {
          setNotice({
            message: data.error || "Gagal mengirim tautan reset kata sandi.",
            tone: "warning",
          });
          return;
        }
        setNotice({
          message:
            data.message ||
            "Tautan reset kata sandi sudah dikirim ke email kamu jika terdaftar.",
          tone: "success",
        });
        return;
      }

      if (authMode === "reset") {
        if (password !== confirmPassword) {
          setNotice({
            message: "Konfirmasi kata sandi baru belum cocok.",
            tone: "warning",
          });
          return;
        }
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: resetToken || "", password }),
        });
        const data = (await res.json()) as { error?: string; message?: string };
        if (!res.ok) {
          setNotice({
            message: data.error || "Gagal memperbarui kata sandi.",
            tone: "warning",
          });
          return;
        }
        setNotice({
          message:
            data.message || "Kata sandi diperbarui! Mengarahkan ke akunmu...",
          tone: "success",
        });
        setPassword("");
        setConfirmPassword("");
        router.push(nextPath || "/profil");
        router.refresh();
        return;
      }

      const endpoint =
        authMode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          authMode === "login"
            ? { email, password }
            : { email, password, fullName }
        ),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        user?: PublicUser;
        error?: string;
        message?: string;
        needsVerification?: boolean;
        requiresVerification?: boolean;
        email?: string;
      };
      if (!res.ok) {
        if (data.needsVerification && data.email) {
          setPendingVerifyEmail(data.email);
        }
        setNotice({
          message: data.error || "Gagal memproses autentikasi.",
          tone: "warning",
        });
        return;
      }

      if (authMode === "signup" || data.requiresVerification) {
        setPendingVerifyEmail(data.email || email.trim().toLowerCase());
        setPassword("");
        setNotice({
          message:
            data.message ||
            "Pendaftaran berhasil! Cek inbox atau folder Spam untuk verifikasi email kamu.",
          tone: "success",
        });
        return;
      }

      if (data.user) {
        setUser(data.user);
        setEditName(data.user.fullName);
        setEditCity(data.user.city ?? "");
      }
      setPassword("");
      setPendingVerifyEmail(null);
      if (nextPath && nextPath !== "/profil") {
        router.push(nextPath);
      } else {
        router.refresh();
      }
    } catch {
      setNotice({
        message: "Gagal terhubung ke server. Periksa koneksi internetmu ya.",
        tone: "warning",
      });
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleResendVerification() {
    const targetEmail = pendingVerifyEmail || email.trim().toLowerCase();
    if (!targetEmail || resending) return;
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      setNotice({
        message: res.ok
          ? data.message || `Email verifikasi baru sudah dikirim ke ${targetEmail}.`
          : data.error || "Gagal mengirim ulang email verifikasi.",
        tone: res.ok ? "success" : "warning",
      });
    } catch {
      setNotice({
        message: "Gagal menghubungi server. Coba beberapa saat lagi.",
        tone: "warning",
      });
    } finally {
      setResending(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSavedMsg(null);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: editName, city: editCity }),
      });
      if (res.ok) {
        setUser((prev) =>
          prev ? { ...prev, fullName: editName, city: editCity } : prev
        );
        setProfileSavedMsg("Profil berhasil diperbarui!");
        router.refresh();
      } else {
        const data = (await res.json()) as { error?: string };
        setProfileSavedMsg(data.error || "Gagal memperbarui profil.");
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setNotice({
        message: "Kamu telah keluar dari akun Dapur Remaja.",
        tone: "info",
      });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const renderVideoGrid = (items: YouTubeVideoItem[], emptyText: string) => {
    if (items.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] py-16 text-center">
          <Video className="h-10 w-10 text-zinc-600" />
          <p className="mt-3 text-sm font-bold text-zinc-300">{emptyText}</p>
          <Link
            href="/"
            className="mt-4 rounded-full bg-gradient-to-r from-[#FE2C55] to-[#FF7828] px-5 py-2.5 text-xs font-extrabold text-white"
          >
            Jelajahi Video FYP
          </Link>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {items.map((video) => (
          <Link
            key={video.youtubeId}
            href={`/watch/${video.youtubeId}`}
            className="group relative flex aspect-[9/16] flex-col justify-end overflow-hidden rounded-2xl bg-zinc-900 ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-[#FE2C55]/60"
          >
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />
            <div className="relative z-10 p-3">
              <p className="line-clamp-2 text-xs font-bold text-white">
                {video.title}
              </p>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-300">
                <span className="truncate">{video.channelHandle}</span>
                <span className="flex items-center gap-1 font-mono-num">
                  <Play className="h-3 w-3 fill-white" />
                  {formatCompactCount(video.likesCount)}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  const renderPwaCard = () => {
    if (!canInstall || isInstalled) return null;

    return (
      <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-amber-400/25 bg-gradient-to-r from-[#FF5A36]/15 via-[#FE2C55]/10 to-[#FFB008]/15 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black/50 ring-1 ring-white/15">
            <DrLogo size={32} />
          </div>
          <div>
            <h2 className="font-display text-sm font-black text-white sm:text-base">
              Install Aplikasi DR di HP Kamu
            </h2>
            <p className="mt-0.5 text-xs text-zinc-300">
              Buka layar penuh tanpa address bar browser, super ringan, dan langsung siap swipe!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void promptInstall()}
          disabled={isInstalling}
          className="flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF5A36] via-[#FE2C55] to-[#FFB008] px-5 text-xs font-extrabold text-white shadow-[0_8px_24px_rgba(254,44,85,0.4)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 sm:w-auto"
        >
          {isInstalling ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span>{isInstalling ? "Memasang..." : "Install Sekarang"}</span>
        </button>
      </div>
    );
  };

  const renderNotice = () => {
    if (!notice) return null;
    const toneStyles =
      notice.tone === "success"
        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
        : notice.tone === "info"
          ? "border-sky-500/30 bg-sky-500/10 text-sky-200"
          : "border-amber-500/30 bg-amber-500/10 text-amber-200";
    return (
      <div
        role="status"
        className={`space-y-2.5 rounded-2xl border px-4 py-3 text-xs leading-relaxed font-medium ${toneStyles}`}
      >
        <div className="flex items-start gap-2">
          {notice.tone === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-current" />
          )}
          <span>{notice.message}</span>
        </div>
        {pendingVerifyEmail && (
          <button
            type="button"
            disabled={resending}
            onClick={() => void handleResendVerification()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-bold text-white transition hover:bg-white/20 disabled:opacity-50"
          >
            {resending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>Kirim Ulang Email Verifikasi</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <TikTokNavShell
      initialUser={
        user
          ? {
              id: user.id,
              fullName: user.fullName,
              email: user.email,
              avatarUrl: user.avatarUrl,
            }
          : null
      }
    >
      <div className="min-h-[100dvh] w-full bg-[#07070a] px-4 pt-6 pb-24 text-white sm:px-6 lg:px-10 lg:pb-12">
        {!user ? (
          /* Guest Login View — 100% Connected to Google OAuth & Email Auth */
          <div className="mx-auto mt-4 max-w-md space-y-5">
            {renderPwaCard()}
            <div className="space-y-6 rounded-3xl border border-white/10 bg-[#101017] p-6 shadow-2xl sm:p-8">
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.06] ring-1 ring-white/15 shadow-[0_0_30px_rgba(255,90,54,0.28)]">
                  <DrLogo size={42} />
                </div>
                <h1 className="font-display mt-4 text-2xl font-black text-white">
                  {authMode === "login" && "Masuk ke DR"}
                  {authMode === "signup" && "Daftar Akun DR"}
                  {authMode === "forgot" && "Atur Ulang Kata Sandi"}
                  {authMode === "reset" && "Buat Kata Sandi Baru"}
                </h1>
                <p className="mt-1.5 text-sm text-zinc-400">
                  {authMode === "forgot"
                    ? "Masukkan email terdaftar untuk menerima tautan reset kata sandi."
                    : authMode === "reset"
                      ? "Gunakan kombinasi huruf dan angka minimal 8 karakter."
                      : "Simpan video favorit, kasih like, ikut komentar seru, dan bagikan YouTube Shorts pilihanmu."}
                </p>
              </div>

              {renderNotice()}

              {googleEnabled && (authMode === "login" || authMode === "signup") && (
                <a
                  href={`/api/auth/google?next=${encodeURIComponent(nextPath || "/")}`}
                  className="flex min-h-[50px] w-full items-center justify-center gap-3 rounded-2xl bg-white px-5 text-sm font-extrabold text-zinc-950 shadow-lg transition hover:bg-zinc-100 active:scale-[0.98]"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  <span>Lanjut dengan Google</span>
                </a>
              )}

              {(authMode === "login" || authMode === "signup") && (
                <div className="relative flex items-center justify-center">
                  <div className="h-px w-full bg-white/10" />
                  <span className="bg-[#101017] px-3 text-[11px] font-bold text-zinc-500">
                    ATAU EMAIL
                  </span>
                  <div className="h-px w-full bg-white/10" />
                </div>
              )}

              <form onSubmit={handleEmailAuth} className="space-y-3">
                {authMode === "signup" && (
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama Lengkap"
                    className="min-h-[46px] w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#FE2C55] focus:outline-none"
                  />
                )}
                {authMode !== "reset" && (
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email kamu"
                    className="min-h-[46px] w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#FE2C55] focus:outline-none"
                  />
                )}
                {authMode !== "forgot" && (
                  <input
                    type="password"
                    required
                    minLength={authMode === "login" ? 1 : 8}
                    autoComplete={
                      authMode === "login" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      authMode === "login"
                        ? "Kata sandi"
                        : "Kata sandi (minimal 8 karakter, huruf & angka)"
                    }
                    className="min-h-[46px] w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#FE2C55] focus:outline-none"
                  />
                )}
                {authMode === "reset" && (
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="min-h-[46px] w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#FE2C55] focus:outline-none"
                  />
                )}
                {authMode === "login" && smtpEnabled && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("forgot");
                        setNotice(null);
                      }}
                      className="text-xs font-semibold text-zinc-400 transition hover:text-white"
                    >
                      Lupa sandi?
                    </button>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={authLoading}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FE2C55] to-[#FF7828] text-sm font-extrabold text-white transition hover:brightness-110 disabled:opacity-50"
                >
                  {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {authMode === "login" && "Masuk dengan Email"}
                    {authMode === "signup" && "Daftar Akun Baru"}
                    {authMode === "forgot" && "Kirim Tautan Reset Sandi"}
                    {authMode === "reset" && "Simpan Kata Sandi Baru"}
                  </span>
                </button>
              </form>

              <p className="text-center text-xs text-zinc-400">
                {authMode === "login" ? (
                  <>
                    Belum punya akun?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("signup");
                        setNotice(null);
                      }}
                      className="font-bold text-[#FE2C55] hover:underline"
                    >
                      Daftar sekarang
                    </button>
                  </>
                ) : (
                  <>
                    Sudah punya akun?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("login");
                        setNotice(null);
                      }}
                      className="font-bold text-[#FE2C55] hover:underline"
                    >
                      Masuk di sini
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        ) : (
          /* Logged-in TikTok-Style Profile View */
          <div className="mx-auto max-w-5xl space-y-6">
            {renderPwaCard()}
            {renderNotice()}
            {/* Profile Hero */}
            <div className="flex flex-col items-center gap-5 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 text-center sm:flex-row sm:text-left">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 shrink-0 rounded-full object-cover ring-4 ring-[#FE2C55]/60 shadow-xl"
                />
              ) : (
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FE2C55] via-[#FF5A36] to-[#FFB008] text-2xl font-black text-white ring-4 ring-white/15">
                  {getInitials(user.fullName)}
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <h1 className="font-display text-2xl font-black text-white">
                    {user.fullName}
                  </h1>
                  {user.providers.includes("google") && (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                      Google Connected
                    </span>
                  )}
                </div>
                <p className="text-sm text-zinc-400">
                  {user.email} {user.city ? `• ${user.city}` : ""}
                </p>

                {/* Stats */}
                <div className="flex flex-wrap items-center justify-center gap-6 pt-2 sm:justify-start">
                  <div>
                    <span className="font-mono-num text-lg font-black text-white">
                      {initialSummary?.stats.followingCount ?? 0}
                    </span>
                    <span className="ml-1.5 text-xs text-zinc-400">Mengikuti</span>
                  </div>
                  <div>
                    <span className="font-mono-num text-lg font-black text-white">
                      {initialSummary?.stats.likesCount ?? 0}
                    </span>
                    <span className="ml-1.5 text-xs text-zinc-400">Disukai</span>
                  </div>
                  <div>
                    <span className="font-mono-num text-lg font-black text-white">
                      {initialSummary?.stats.bookmarksCount ?? 0}
                    </span>
                    <span className="ml-1.5 text-xs text-zinc-400">Tersimpan</span>
                  </div>
                  <div>
                    <span className="font-mono-num text-lg font-black text-white">
                      {initialSummary?.stats.submittedCount ?? 0}
                    </span>
                    <span className="ml-1.5 text-xs text-zinc-400">Dibagikan</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={loggingOut}
                className="flex min-h-[42px] items-center gap-2 rounded-full bg-white/10 px-4 text-xs font-bold text-zinc-200 transition hover:bg-rose-500/20 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
              </button>
            </div>

            {/* Tabs */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-white/10 pb-3">
              {[
                { id: "liked", label: "Disukai", icon: Heart },
                { id: "bookmarked", label: "Tersimpan", icon: Bookmark },
                { id: "submitted", label: "Video Saya", icon: Video },
                { id: "following", label: "Mengikuti", icon: Users },
                { id: "settings", label: "Pengaturan", icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id as ProfileTab)}
                    className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 text-xs font-bold transition ${
                      active
                        ? "bg-white text-zinc-950 shadow"
                        : "bg-white/[0.04] text-zinc-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            {tab === "liked" &&
              renderVideoGrid(
                initialSummary?.likedVideos ?? [],
                "Belum ada video yang kamu sukai. Tap dua kali di feed untuk kasih love!"
              )}

            {tab === "bookmarked" &&
              renderVideoGrid(
                initialSummary?.bookmarkedVideos ?? [],
                "Belum ada video tersimpan. Klik ikon bookmark untuk menonton ulang kapan saja."
              )}

            {tab === "submitted" &&
              renderVideoGrid(
                initialSummary?.submittedVideos ?? [],
                "Kamu belum membagikan link YouTube. Klik tombol + untuk menambahkan video seru!"
              )}

            {tab === "following" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(initialSummary?.followingCreators ?? []).length === 0 ? (
                  <div className="col-span-full rounded-3xl border border-white/10 bg-white/[0.02] py-14 text-center text-sm text-zinc-400">
                    Belum mengikuti kreator mana pun. Klik tombol + di avatar kreator favoritmu!
                  </div>
                ) : (
                  (initialSummary?.followingCreators ?? []).map((creator) => (
                    <Link
                      key={creator.channelHandle}
                      href={`/jelajah?q=${encodeURIComponent(creator.channelName)}`}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:bg-white/[0.08]"
                    >
                      {creator.channelAvatar ? (
                        <img
                          src={creator.channelAvatar}
                          alt={creator.channelName}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#FE2C55] to-[#FFB008] text-sm font-black text-white">
                          {getInitials(creator.channelName)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-white">
                          {creator.channelName}
                        </p>
                        <p className="truncate text-xs text-zinc-400">
                          {creator.channelHandle}
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}

            {tab === "settings" && (
              <form
                onSubmit={handleSaveProfile}
                className="max-w-lg space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6"
              >
                <h2 className="font-display text-lg font-bold text-white">
                  Edit Informasi Profil
                </h2>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-400">
                    Nama Tampilan
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="min-h-[46px] w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 text-sm text-white focus:border-[#FE2C55] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-400">
                    Kota
                  </label>
                  <input
                    type="text"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    placeholder="Contoh: Depok, Jakarta, Bandung"
                    className="min-h-[46px] w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 text-sm text-white focus:border-[#FE2C55] focus:outline-none"
                  />
                </div>
                {profileSavedMsg && (
                  <p className="text-xs font-semibold text-emerald-400">
                    {profileSavedMsg}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="min-h-[46px] rounded-full bg-gradient-to-r from-[#FE2C55] to-[#FF7828] px-6 text-sm font-extrabold text-white transition hover:brightness-110 disabled:opacity-50"
                >
                  {savingProfile ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </TikTokNavShell>
  );
}
