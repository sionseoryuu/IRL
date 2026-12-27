export const dynamic = "force-dynamic";

export async function GET() {
  const { MEDIAMTX_API_URL: url, MEDIAMTX_API_USER: user, MEDIAMTX_API_PASS: pass } = process.env;
  try {
    if (!url || !user || !pass) throw new Error("not configured");
    const res = await fetch(`${url}/v3/paths/list`, {
      headers: { Authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error("upstream");
    const body: { items: { name: string; ready: boolean; bytesReceived: number }[] } = await res.json();
    const path = body.items.find((p) => p.name.startsWith("live/") && p.ready);
    return Response.json({ server: "online", live: !!path?.ready, bytes: path?.bytesReceived ?? 0 });
  } catch {
    return Response.json({ server: "error", live: false, bytes: 0 });
  }
}
