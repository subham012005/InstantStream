import { NextResponse } from "next/server";
import { getUpstashConfig, parseTHashExpiry } from "@/lib/cookieHash";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const adminKey = process.env.ADMIN_KEY;
  if (adminKey && req.headers.get("x-admin-key") !== adminKey) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: { t_hash_p?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const tHashP = typeof body?.t_hash_p === "string" ? body.t_hash_p.trim() : "";
  if (!tHashP) {
    return NextResponse.json({ error: "Missing t_hash_p" }, { status: 400 });
  }

  const { url, token } = getUpstashConfig();
  if (!url || !token) {
    return NextResponse.json(
      { error: "Upstash Redis is not configured" },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(`${url}/set/t_hash_p`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: tHashP,
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstash error: ${res.status}` },
        { status: 502 }
      );
    }

    const { expiresAt } = parseTHashExpiry(tHashP);
    return NextResponse.json({ ok: true, expiresAt });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to save to Upstash" },
      { status: 500 }
    );
  }
}
