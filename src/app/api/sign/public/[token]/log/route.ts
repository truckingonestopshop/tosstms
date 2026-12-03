import { NextResponse, type NextRequest } from "next/server";
import { adminClient, adminConfigured } from "@/lib/server/admin";
import { logEvent } from "@/lib/server/signing";

export const runtime = "nodejs";

/**
 * POST { message, where }: the signing page reports an error that happened in the signer's
 * browser (Vercel never sees those). It goes into the document's history as "page error", with the
 * phone / browser, so TOSS can see what went wrong. At most 10 per signer per 10 minutes.
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  if (!adminConfigured()) return NextResponse.json({ ok: false });
  const { token } = await ctx.params;
  if (!/^[a-f0-9]{48}$/.test(token)) return NextResponse.json({ ok: false }, { status: 404 });
  const db = adminClient();
  const { data: me } = await db.from("tms_sign_recipients").select("id, request_id").eq("token", token).maybeSingle();
  if (!me) return NextResponse.json({ ok: false }, { status: 404 });

  const since = new Date(Date.now() - 10 * 60_000).toISOString();
  const { count } = await db.from("tms_sign_events").select("id", { count: "exact", head: true }).eq("recipient_id", me.id).eq("action", "page error").gte("created_at", since);
  if ((count || 0) >= 10) return NextResponse.json({ ok: true, skipped: true });

  const body = (await req.json().catch(() => ({}))) as { message?: string; where?: string };
  const detail = [String(body.where || "").slice(0, 60), String(body.message || "unknown").slice(0, 600)].filter(Boolean).join(": ");
  await logEvent({
    request_id: me.request_id as string,
    recipient_id: me.id as string,
    action: "page error",
    detail,
    ip: (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || null,
    user_agent: req.headers.get("user-agent"),
  });
  return NextResponse.json({ ok: true });
}
