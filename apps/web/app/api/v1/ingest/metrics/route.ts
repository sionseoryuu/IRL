import { z } from "zod";
import { admin, same } from "../../../../../lib/admin";

const num = z.number().nonnegative().nullable();
const body = z.array(z.object({ session_id: z.string().uuid(), bitrate_kbps: num, rtt_ms: num, packet_loss: num })).max(20);

export async function POST(req: Request) {
  if (!same(req.headers.get("x-ingest-secret") ?? "", process.env.INGEST_SECRET)) return new Response(null, { status: 401 });
  const input = body.safeParse(await req.json().catch(() => null));
  if (!input.success) return new Response(null, { status: 400 });
  const db = admin();
  for (const m of input.data) {
    const { data: s } = await db.from("stream_sessions").select("user_id").eq("id", m.session_id).maybeSingle();
    if (s) await db.from("stream_metrics").insert({ ...m, bitrate_kbps: m.bitrate_kbps && Math.round(m.bitrate_kbps), user_id: s.user_id });
  }
  return new Response(null, { status: 204 });
}
