import { NextResponse } from "next/server";

export const revalidate = 3600;

function extractPublisherId(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const match = trimmed.match(/^(?:ca-)?(pub-\d{10,20})$/);
  return match ? match[1]! : null;
}

const DEFAULT_PUB_ID = "pub-8271695638446759";

export async function GET() {
  const pubId =
    extractPublisherId(process.env.NEXT_PUBLIC_ADSENSE_CLIENT) ?? DEFAULT_PUB_ID;

  const body = `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`;

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
