import { NextResponse } from "next/server";
import { isAdminRequestAuthorized } from "@/lib/admin-auth";
import { getAdminUsersData } from "@/lib/admin-users";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const authenticated = await isAdminRequestAuthorized(req);
  if (!authenticated) {
    return NextResponse.json(
      { error: "Akses admin diperlukan.", authenticated: false },
      { status: 401 }
    );
  }
  try {
    const data = await getAdminUsersData();
    return NextResponse.json({ authenticated: true, ...data });
  } catch (error) {
    console.error("[api/admin/users] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pengguna." },
      { status: 500 }
    );
  }
}
