import { randomBytes } from "node:crypto";
import { admin, sha } from "../../../../lib/admin";
import { overlayInput } from "../../../../lib/overlay";
import { fail } from "../../../../lib/resources";
import { db } from "../../../../lib/supabase";

export async function GET() {
  const { data, error } = await (await db()).from("overlays").select("id,name,settings").order("created_at");
  return error ? fail(500, "Gagal memuat") : Response.json(data);
}

export async function POST(req: Request) {
  const input = overlayInput.safeParse(await req.json().catch(() => null));
  if (!input.success) return fail(400, "Input tidak valid");
  const { data: { user } } = await (await db()).auth.getUser();
  if (!user) return fail(401, "Unauthorized");
  const token = randomBytes(24).toString("hex");
  const { error } = await admin().from("overlays").insert({ ...input.data, user_id: user.id, token_hash: sha(token) });
  return error ? fail(500, "Gagal menyimpan") : Response.json({ path: `/overlay/${token}` }, { status: 201 });
}
