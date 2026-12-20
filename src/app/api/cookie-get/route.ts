import { NextResponse } from "next/server";
import { getUpstashConfig, parseTHashExpiry } from "@/lib/cookieHash";

export const dynamic = "force-dynamic";

export async function GET() {
  let tHashP = "";
  const { url, token } = getUpstashConfig();

  if (url && token) {
    try {
      const res = await fetch(`${url}/get/t_hash_p`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.result === "string" && data.result.length > 0) {
          tHashP = data.result;
        }
      }
    } catch {
      // Fall back to NET_T_HASH_P below
    }
  }

  if (!tHashP) {
    tHashP = process.env.NET_T_HASH_P || "";
  }

  const { expiresAt, expired } = parseTHashExpiry(tHashP);

  return NextResponse.json({
    t_hash_p: tHashP || null,
    expiresAt,
    expired,
  });
}
