import { admin, same } from "../../../../../lib/admin";

export async function POST(req: Request) {
  if (!same(req.headers.get("x-agent-token") ?? "", process.env.AGENT_TOKEN)) return new Response(null, { status: 401 });
  const raw = await req.text();
  if (raw.length > 200_000) return new Response(null, { status: 413 });
  let state: object;
  try { state = JSON.parse(raw); } catch { return new Response(null, { status: 400 }); }
  const db = admin();
  const user_id = process.env.OWNER_USER_ID!;
  const saved = await db.from("agent_state").upsert({ user_id, state, seen_at: new Date().toISOString() });
  if (saved.error) return new Response(null, { status: 500 });
  // Klaim sekali; perintah lebih tua dari 15 detik diabaikan.
  const { data } = await db.from("obs_commands").update({ taken_at: new Date().toISOString() })
    .eq("user_id", user_id).is("taken_at", null).gt("created_at", new Date(Date.now() - 15000).toISOString()).select("command,created_at");
  return Response.json((data ?? []).sort((a, b) => a.created_at.localeCompare(b.created_at)).map((r) => r.command));
}
