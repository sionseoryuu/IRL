import { admin, sha } from "../../../../../../lib/admin";

// Akses baca saja untuk OBS Browser Source; token adalah kuncinya.
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const db = admin();
  const { data: o } = await db.from("overlays").select("user_id,settings").eq("token_hash", sha((await params).token)).maybeSingle();
  if (!o) return new Response(null, { status: 404 });
  let seconds: number | null = null;
  if (o.settings.sessionId) {
    const { data: s } = await db.from("stream_sessions").select("status,started_at").eq("id", o.settings.sessionId).eq("user_id", o.user_id).maybeSingle();
    if (s?.status === "started") seconds = Math.max(0, (Date.now() - Date.parse(s.started_at)) / 1000);
  }
  return Response.json({ settings: o.settings, seconds }, { headers: { "Cache-Control": "no-store" } });
}
