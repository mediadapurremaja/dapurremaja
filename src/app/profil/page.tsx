import type { Metadata } from "next";
import { getCurrentUser, sanitizeNextPath } from "@/lib/auth";
import { isGoogleOAuthConfigured, isSmtpConfigured } from "@/env";
import { getUserEntertainmentProfile } from "@/lib/video-service";
import { TikTokProfileClient } from "@/components/tiktok/TikTokProfileClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil & Koleksi Video Saya",
  description:
    "Masuk dengan Google atau kelola video yang kamu sukai, simpan, bagikan, serta kreator favoritmu di Dapur Remaja.",
  robots: {
    index: false,
    follow: true,
  },
};

interface ProfilPageProps {
  searchParams: Promise<{
    auth?: string;
    auth_error?: string;
    verified?: string;
    new_user?: string;
    reset_token?: string;
    next?: string;
  }>;
}

export default async function ProfilPage({ searchParams }: ProfilPageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const summary = user ? await getUserEntertainmentProfile(user.id) : null;
  const nextPath = sanitizeNextPath(params.next);

  return (
    <TikTokProfileClient
      initialUser={user}
      initialSummary={summary}
      googleEnabled={isGoogleOAuthConfigured()}
      smtpEnabled={isSmtpConfigured()}
      nextPath={nextPath}
      authError={params.auth_error ?? null}
      authMethod={params.auth ?? null}
      verified={params.verified === "1"}
      isNewUser={params.new_user === "1"}
      resetToken={params.reset_token ?? null}
    />
  );
}
