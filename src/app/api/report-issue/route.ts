import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
} as const;

interface ReportIssuePayload {
  screen?: unknown;
  error?: unknown;
  title?: unknown;
  videoId?: unknown;
  userNote?: unknown;
  platform?: unknown;
  message?: unknown;
  timestamp?: unknown;
}

function asString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatTelegramMessage(payload: ReportIssuePayload): string {
  const fields: Array<[string, string]> = [
    ["Title", asString(payload.title)],
    ["Screen", asString(payload.screen)],
    ["Platform", asString(payload.platform)],
    ["Video ID", asString(payload.videoId)],
    ["Timestamp", asString(payload.timestamp) || new Date().toISOString()],
    ["Error", asString(payload.error)],
    ["Message", asString(payload.message)],
    ["User Note", asString(payload.userNote)],
  ];

  const lines = ["🚨 <b>Issue Report</b>", ""];
  for (const [label, value] of fields) {
    if (!value) continue;
    if (label === "Error" || label === "Message" || label === "User Note") {
      lines.push(`<b>${label}:</b>\n<pre>${escapeHtml(value)}</pre>`);
    } else {
      lines.push(`<b>${label}:</b> ${escapeHtml(value)}`);
    }
  }

  const fullText = lines.join("\n");
  if (fullText.length <= 4000) return fullText;
  return `${fullText.slice(0, 3980)}\n\n<i>…(truncated)</i>`;
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      "Access-Control-Max-Age": "86400",
    },
  });
}

export async function POST(req: NextRequest) {
  let body: ReportIssuePayload;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { ok: false, error: "Invalid JSON payload" },
        { status: 400, headers: CORS_HEADERS }
      );
    }
    body = parsed as ReportIssuePayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const hasContent = [
    body.screen,
    body.error,
    body.title,
    body.videoId,
    body.userNote,
    body.platform,
    body.message,
  ].some((v) => asString(v).length > 0);

  if (!hasContent) {
    return NextResponse.json(
      { ok: false, error: "Issue report must include at least one field" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    console.error("[report-issue] Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID");
    return NextResponse.json(
      { ok: false, error: "Telegram reporting is not configured" },
      { status: 500, headers: CORS_HEADERS }
    );
  }

  const text = formatTelegramMessage(body);

  try {
    const tgResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );

    const tgData = (await tgResponse.json().catch(() => null)) as {
      ok?: boolean;
      description?: string;
    } | null;

    if (!tgResponse.ok || !tgData?.ok) {
      console.error("[report-issue] Telegram API error:", tgResponse.status, tgData);
      return NextResponse.json(
        { ok: false, error: "Failed to forward report to Telegram" },
        { status: 502, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    console.error("[report-issue] Unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to send issue report" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
