import { randomBytes } from "node:crypto";
import { admin, sha } from "../../../../../../../lib/admin";
import { fail } from "../../../../../../../lib/resources";
import { db } from "../../../../../../../lib/supabase";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // RLS memastikan sesi ini milik pengguna.
  const { data: s } = await (await db()).from("stream_sessions").select("id,user_id,status").eq("id", id).maybeSingle();
  if (!s || s.status === "ended") return fail(404, "Sesi tidak tersedia");
  const secret = randomBytes(18).toString("hex");
  const a = admin();
  const revoked = await a.from("stream_credentials").update({ revoked_at: new Date().toISOString() }).eq("session_id", id).is("revoked_at", null);
  const saved = await a.from("stream_credentials").insert({ session_id: id, user_id: s.user_id, secret_hash: sha(secret), expires_at: new Date(Date.now() + 12 * 3600e3).toISOString() });
  if (revoked.error || saved.error) return fail(500, "Gagal membuat kunci");
  const { MEDIA_DOMAIN: host, READ_PASS: read, SRT_PASSPHRASE: phrase } = process.env;
  return Response.json({
    whip: { url: `https://${host}/live/${id}/whip`, user: id, password: secret },
    phone: { url: `srt://${host}:8890`, streamid: `publish:live/${id}:${id}:${secret}`, passphrase: phrase },
    obs: `srt://${host}:8890?streamid=read:live/${id}:obs:${read}&passphrase=${phrase}&latency=2000000`,
  }, { headers: { "Cache-Control": "no-store" } });
}
