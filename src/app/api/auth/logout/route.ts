import { NextResponse } from "next/server";
import { getRequestOrigin, revokeCurrentSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const origin = getRequestOrigin(req);
    await revokeCurrentSession(origin);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error POST /api/auth/logout:", error);
    return NextResponse.json({ ok: true });
  }
}
