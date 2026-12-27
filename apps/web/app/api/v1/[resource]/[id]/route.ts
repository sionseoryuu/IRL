import { find, fail } from "../../../../../lib/resources";
import { db } from "../../../../../lib/supabase";
import { POST as create } from "../route";

type Ctx = { params: Promise<{ resource: string; id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { resource, id } = await params;
  if (resource !== "devices" || id !== "register") return fail(404, "Tidak ditemukan");
  return create(req, { params: Promise.resolve({ resource }) });
}

export async function GET(_: Request, { params }: Ctx) {
  const { resource, id } = await params;
  const r = find(resource);
  if (!r) return fail(404, "Tidak ditemukan");
  const { data } = await (await db()).from(r.table).select("*").eq("id", id).maybeSingle();
  return data ? Response.json(data) : fail(404, "Tidak ditemukan");
}

export async function PUT(req: Request, { params }: Ctx) {
  const { resource, id } = await params;
  const r = find(resource);
  if (!r || resource !== "profiles") return fail(404, "Tidak ditemukan");
  const input = r.schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return fail(400, "Input tidak valid");
  const { data } = await (await db()).from(r.table).update(input.data).eq("id", id).select().maybeSingle();
  return data ? Response.json(data) : fail(404, "Tidak ditemukan");
}

export async function DELETE(_: Request, { params }: Ctx) {
  const { resource, id } = await params;
  const r = find(resource);
  if (!r) return fail(404, "Tidak ditemukan");
  const { data } = await (await db()).from(r.table).delete().eq("id", id).select("id").maybeSingle();
  return data ? new Response(null, { status: 204 }) : fail(404, "Tidak ditemukan");
}
