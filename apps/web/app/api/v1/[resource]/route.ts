import { find, fail } from "../../../../lib/resources";
import { db } from "../../../../lib/supabase";

type Ctx = { params: Promise<{ resource: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const r = find((await params).resource);
  if (!r) return fail(404, "Tidak ditemukan");
  const { data, error } = await (await db()).from(r.table).select("*").order("created_at", { ascending: false }).limit(100);
  return error ? fail(500, "Gagal memuat data") : Response.json(data);
}

export async function POST(req: Request, { params }: Ctx) {
  const r = find((await params).resource);
  if (!r) return fail(404, "Tidak ditemukan");
  const input = r.schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return fail(400, "Input tidak valid");
  const client = await db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return fail(401, "Unauthorized");
  const { data, error } = await client.from(r.table).insert({ ...input.data, user_id: user.id }).select().single();
  return error ? fail(500, "Gagal menyimpan") : Response.json(data, { status: 201 });
}
