import type { Metadata } from "next";
import { isAdminRequestAuthorized } from "@/lib/admin-auth";
import { getAdminUsersData } from "@/lib/admin-users";
import { AdminDashboardClient } from "@/components/features/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Admin — Daftar Pengguna Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authenticated = await isAdminRequestAuthorized();
  const initialData = authenticated ? await getAdminUsersData() : null;

  return (
    <div className="mx-auto min-h-[100dvh] w-full max-w-6xl bg-[#07070a] px-4 py-6 text-white sm:px-6 lg:px-8">
      <AdminDashboardClient
        initialAuthenticated={authenticated}
        initialData={initialData}
      />
    </div>
  );
}
