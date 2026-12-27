import { db } from "../../../../../lib/supabase";

export async function GET() {
  const { data } = await (await db()).from("agent_state").select("state,seen_at").maybeSingle();
  const online = !!data && Date.now() - Date.parse(data.seen_at) < 10000;
  return Response.json({ agent: online, state: online ? data.state : null });
}
