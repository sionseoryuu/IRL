import { z } from "zod";
import { admin } from "../../../../../../lib/admin";
import { fail } from "../../../../../../lib/resources";
import { db } from "../../../../../../lib/supabase";

const schema = z.object({ type: z.enum(["connected", "reconnecting", "disconnected", "bitrate_changed", "marker"]), detail: z.record(z.number().nullable()).optional() });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return fail(400, "Input tidak valid");
  const { id } = await params;
  const { data: s } = await (await db()).from("stream_sessions").select("user_id").eq("id", id).maybeSingle();
  if (!s) return fail(404, "Tidak ditemukan");
  const { error } = await admin().from("stream_events").insert({ ...input.data, session_id: id, user_id: s.user_id });
  return error ? fail(500, "Gagal mencatat") : new Response(null, { status: 201 });
}
