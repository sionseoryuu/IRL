// Kirim metrik nyata dari MediaMTX ke aplikasi setiap 10 detik.
const { APP_URL, INGEST_SECRET, API_PASS } = process.env;
const auth = { Authorization: "Basic " + Buffer.from(`monitor:${API_PASS}`).toString("base64") };
const last = new Map();

async function tick() {
  const list = async (kind) => {
    const res = await fetch(`http://mediamtx:9997/v3/${kind}/list`, { headers: auth });
    if (!res.ok) throw new Error(`MediaMTX ${res.status}`);
    return (await res.json()).items;
  };
  // Sesi WebRTC tidak memberi RTT/loss di sini, jadi hanya bitrate yang tercatat.
  const conns = [...(await list("srtconns")), ...(await list("webrtcsessions"))];
  const samples = [];
  for (const c of conns.filter((c) => c.state === "publish")) {
    const now = { at: Date.now(), bytes: c.bytesReceived, ok: c.packetsReceived ?? 0, lost: c.packetsReceivedLoss ?? 0 };
    const prev = last.get(c.id);
    last.set(c.id, now);
    if (!prev) continue;
    const total = now.ok - prev.ok + (now.lost - prev.lost);
    samples.push({
      session_id: c.path.slice("live/".length),
      bitrate_kbps: Math.max(0, ((now.bytes - prev.bytes) * 8) / (now.at - prev.at)),
      rtt_ms: c.msRTT ?? null,
      packet_loss: c.packetsReceivedLoss !== undefined && total > 0 ? (Math.max(0, now.lost - prev.lost) / total) * 100 : null,
    });
  }
  if (!samples.length) return;
  const sent = await fetch(`${APP_URL}/api/v1/ingest/metrics`, { method: "POST", headers: { "x-ingest-secret": INGEST_SECRET }, body: JSON.stringify(samples) });
  if (!sent.ok) throw new Error(`Aplikasi ${sent.status}`);
}
setInterval(() => tick().catch((e) => console.error(e.message)), 10000);
