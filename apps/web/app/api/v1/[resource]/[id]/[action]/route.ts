import { fail } from "../../../../../../lib/resources";
import { db } from "../../../../../../lib/supabase";

export async function POST(_: Request, { params }: { params: Promise<{ resource: string; id: string; action: string }> }) {
  const { resource, id, action } = await params;
  if (resource !== "sessions" || (action !== "start" && action !== "stop")) return fail(404, "Tidak ditemukan");
  const now = new Date().toISOString();
  const change = action === "start" ? { status: "started", started_at: now } : { status: "ended", ended_at: now };
  const { data } = await (await db()).from("stream_sessions").update(change)
    .eq("id", id).eq("status", action === "start" ? "created" : "started").select().maybeSingle();
  return data ? Response.json(data) : fail(409, "Status sesi tidak sesuai");
}
