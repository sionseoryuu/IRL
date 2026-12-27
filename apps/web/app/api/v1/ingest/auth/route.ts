import { admin, same, sha } from "../../../../../lib/admin";

// Dipanggil MediaMTX untuk setiap aksi. 200 = izinkan.
export async function POST(req: Request) {
  const deny = new Response(null, { status: 401 });
  if (!same(new URL(req.url).searchParams.get("key") ?? "", process.env.INGEST_SECRET)) return deny;
  const { user = "", password = "", path = "", action = "" } = await req.json().catch(() => ({}));
  const ok = new Response(null, { status: 200 });
  if (action === "api") return user === "monitor" && same(password, process.env.MEDIAMTX_API_PASS) ? ok : deny;
  if (!/^live\/[0-9a-f-]{36}$/.test(path)) return deny;
  if (action === "read") return user === "obs" && same(password, process.env.READ_PASS) ? ok : deny;
  if (action !== "publish" || path !== `live/${user}`) return deny;
  const { data } = await admin().from("stream_credentials")
    .select("id, stream_sessions!inner(status)")
    .eq("session_id", user).eq("secret_hash", sha(password)).is("revoked_at", null)
    .gt("expires_at", new Date().toISOString()).neq("stream_sessions.status", "ended").limit(1);
  return data?.length ? ok : deny;
}
