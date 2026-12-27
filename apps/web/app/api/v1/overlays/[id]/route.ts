import { admin } from "../../../../../lib/admin";
import { overlayInput } from "../../../../../lib/overlay";
import { fail } from "../../../../../lib/resources";
import { db } from "../../../../../lib/supabase";

type Ctx = { params: Promise<{ id: string }> };
const userId = async () => (await (await db()).auth.getUser()).data.user?.id;

export async function PUT(req: Request, { params }: Ctx) {
  const input = overlayInput.safeParse(await req.json().catch(() => null));
  const user = await userId();
  if (!input.success || !user) return fail(400, "Input tidak valid");
  const { data } = await admin().from("overlays").update(input.data).eq("id", (await params).id).eq("user_id", user).select("id").maybeSingle();
  return data ? Response.json(data) : fail(404, "Tidak ditemukan");
}

export async function DELETE(_: Request, { params }: Ctx) {
  const user = await userId();
  if (!user) return fail(401, "Unauthorized");
  const { data } = await admin().from("overlays").delete().eq("id", (await params).id).eq("user_id", user).select("id").maybeSingle();
  return data ? new Response(null, { status: 204 }) : fail(404, "Tidak ditemukan");
}
