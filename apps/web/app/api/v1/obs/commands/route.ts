import { command } from "../../../../../lib/obs";
import { fail } from "../../../../../lib/resources";
import { db } from "../../../../../lib/supabase";

export async function POST(req: Request) {
  const input = command.safeParse(await req.json().catch(() => null));
  if (!input.success) return fail(400, "Perintah tidak diizinkan");
  const client = await db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return fail(401, "Unauthorized");
  const { data } = await client.from("agent_state").select("seen_at").maybeSingle();
  if (!data || Date.now() - Date.parse(data.seen_at) > 10000) return fail(409, "OBS Agent belum terhubung");
  const { error } = await client.from("obs_commands").insert({ user_id: user.id, command: input.data });
  return error ? fail(500, "Gagal mengirim perintah") : new Response(null, { status: 202 });
}
