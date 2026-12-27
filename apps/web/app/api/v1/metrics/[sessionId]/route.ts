import { fail } from "../../../../../lib/resources";
import { db } from "../../../../../lib/supabase";

export async function GET(req: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  // Maksimum 1000 sampel terbaru (batas bawaan Supabase), sekitar 2,7 jam.
  const { data, error } = await (await db()).from("stream_metrics").select("created_at,bitrate_kbps,rtt_ms,packet_loss")
    .eq("session_id", sessionId).order("created_at", { ascending: false }).limit(1000);
  if (error) return fail(500, "Gagal memuat metrik");
  const rows = data.reverse();
  if (new URL(req.url).searchParams.get("format") === "csv") {
    const csv = ["waktu,bitrate_kbps,rtt_ms,packet_loss_persen", ...rows.map((r) => [r.created_at, r.bitrate_kbps, r.rtt_ms, r.packet_loss].join(","))].join("\n");
    return new Response(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="metrik.csv"' } });
  }
  const values = (k: "bitrate_kbps" | "rtt_ms" | "packet_loss") => rows.map((r) => r[k]).filter((v): v is number => v !== null);
  const avg = (v: number[]) => (v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100) / 100 : null);
  const rate = values("bitrate_kbps");
  const events = await (await db()).from("stream_events").select("id", { count: "exact", head: true }).eq("session_id", sessionId).eq("type", "reconnecting");
  const markers = await (await db()).from("stream_events").select("created_at").eq("session_id", sessionId).eq("type", "marker").order("created_at");
  return Response.json({ markers: markers.data?.map((r) => r.created_at) ?? [], reconnects: events.count, series: rate, avg_bitrate: avg(rate), max_bitrate: rate.length ? Math.max(...rate) : null, avg_rtt: avg(values("rtt_ms")), avg_loss: avg(values("packet_loss")) });
}
