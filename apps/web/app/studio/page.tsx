"use client";
import { useEffect, useRef, useState } from "react";
import { ChatPanel } from "./chat-panel";
import { useGuardian } from "./guardian";
import { publish, setBitrate, type Target } from "./whip";

const presets = { "480p": [480, 1500], "720p": [720, 3000], "1080p": [1080, 5000] } as const;
const box = "rounded-lg border border-[#E5E7EB] bg-white p-3";
type Session = { id: string; name: string; status: string };

export default function Studio() {
  const video = useRef<HTMLVideoElement>(null);
  const media = useRef<MediaStream | null>(null);
  const link = useRef<Awaited<ReturnType<typeof publish>> | null>(null);
  const run = useRef(0); // naik setiap stop, membatalkan reconnect lama
  const [sessions, setSessions] = useState<Session[]>([]);
  const [id, setId] = useState("");
  const [facing, setFacing] = useState("environment");
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [mic, setMic] = useState("");
  const [height, setHeight] = useState(720);
  const [portrait, setPortrait] = useState(true);
  const [fps, setFps] = useState(30);
  const [kbps, setKbps] = useState(3000);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("Disconnected");
  const [error, setError] = useState("");
  const [since, setSince] = useState(0);
  const [now, setNow] = useState(0);
  const [locked, setLocked] = useState(false);
  const [battery, setBattery] = useState<number | null>(null);
  const [zoom, setZoom] = useState<{ min: number; max: number } | null>(null);
  const [torch, setTorch] = useState<boolean | null>(null);
  const busy = status !== "Disconnected";

  const guard = useGuardian(link, busy, kbps);
  const [marks, setMarks] = useState(0);
  const wasLive = useRef(false);

  function log(type: string, detail?: Record<string, number | null>) {
    fetch(`/api/v1/sessions/${id}/events`, { method: "POST", body: JSON.stringify({ type, detail }), keepalive: true }).catch(() => {});
  }
  useEffect(() => {
    if (status === "Live") { wasLive.current = true; log("connected"); }
    if (status === "Reconnecting") log("reconnecting");
    if (status === "Disconnected" && wasLive.current) { wasLive.current = false; log("disconnected"); }
  }, [status]);
  useEffect(() => {
    if (status === "Live" && guard.kbps !== kbps) log("bitrate_changed", { kbps: guard.kbps, loss: guard.stats?.loss ?? null, rtt: guard.stats?.rtt ?? null });
  }, [guard.kbps]);

  useEffect(() => {
    fetch("/api/v1/sessions").then((r) => r.json()).then((list: Session[]) => setSessions(list.filter((s) => s.status !== "ended"))).catch(() => setError("Gagal memuat sesi."));
    (navigator as Navigator & { getBattery?: () => Promise<{ level: number }> }).getBattery?.().then((b) => setBattery(Math.round(b.level * 100)));
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(timer); stop(); media.current?.getTracks().forEach((t) => t.stop()); };
  }, []);

  useEffect(() => {
    if (!busy) return;
    let wake: WakeLockSentinel | undefined;
    navigator.wakeLock?.request("screen").then((w) => (wake = w)).catch(() => {});
    return () => { wake?.release(); };
  }, [busy]);

  async function camera(nextFacing = facing) {
    setError("");
    media.current?.getTracks().forEach((t) => t.stop());
    setReady(false);
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: nextFacing, width: { ideal: portrait ? height : Math.round((height * 16) / 9) }, height: { ideal: portrait ? Math.round((height * 16) / 9) : height }, aspectRatio: { ideal: portrait ? 9 / 16 : 16 / 9 }, frameRate: { ideal: fps } },
        audio: mic ? { deviceId: { exact: mic } } : true,
      });
      media.current = s;
      if (video.current) video.current.srcObject = s;
      setFacing(nextFacing);
      setMics((await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput"));
      const caps = (s.getVideoTracks()[0].getCapabilities?.() ?? {}) as { zoom?: { min: number; max: number }; torch?: boolean };
      setZoom(caps.zoom ?? null);
      setTorch(caps.torch ? false : null);
      setReady(true);
    } catch {
      setError("Kamera atau mikrofon tidak bisa dibuka. Periksa izin browser.");
    }
  }

  const apply = (c: object) => media.current?.getVideoTracks()[0].applyConstraints({ advanced: [c as MediaTrackConstraintSet] }).catch(() => setError("Kamera menolak pengaturan ini."));

  async function connect(target: Target, token: number, attempt = 0) {
    try {
      const conn = await publish(media.current!, target, kbps);
      if (token !== run.current) return conn.close();
      link.current = conn;
      conn.pc.onconnectionstatechange = () => {
        const state = conn.pc.connectionState;
        if (state === "connected") { attempt = 0; setStatus("Live"); setSince((v) => v || Date.now()); }
        if (state === "failed" || state === "disconnected") retry(target, token, attempt);
      };
    } catch (e) {
      if (token !== run.current) return;
      setError((e as Error).message);
      retry(target, token, attempt);
    }
  }

  function retry(target: Target, token: number, attempt: number) {
    if (link.current) link.current.pc.onconnectionstatechange = null;
    link.current?.close();
    link.current = null;
    if (attempt >= 5) return stop();
    setStatus("Reconnecting");
    setTimeout(() => token === run.current && connect(target, token, attempt + 1), 2000 * 2 ** attempt);
  }

  async function start() {
    setError("");
    setStatus("Connecting");
    const token = ++run.current;
    const res = await fetch(`/api/v1/sessions/${id}/credentials/rotate`, { method: "POST" }).catch(() => null);
    if (!res?.ok) { setError("Gagal membuat kunci stream."); return stop(); }
    const { whip } = await res.json();
    await fetch(`/api/v1/sessions/${id}/start`, { method: "POST" }); // 409 berarti sudah berjalan
    if (token === run.current) connect(whip, token);
  }

  function stop() {
    run.current++;
    if (link.current) link.current.pc.onconnectionstatechange = null;
    link.current?.close();
    link.current = null;
    setStatus("Disconnected");
    setSince(0);
  }

  const secs = since ? Math.max(0, Math.floor((now - since) / 1000)) : 0;
  const clock = [secs / 3600, (secs / 60) % 60, secs % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");

  return (
    <main className="mx-auto max-w-2xl space-y-3 p-4">
      <video ref={video} autoPlay muted playsInline className={`mx-auto rounded-xl bg-black object-contain ${portrait ? "aspect-[9/16] max-h-[60vh]" : "aspect-video w-full"}`} />
      <p aria-live="polite" className="flex justify-between text-xl font-semibold"><span>{status}</span><span className="tabular-nums">{clock}</span></p>
      {guard.stats && <dl className={`${box} grid grid-cols-2 gap-x-4 text-sm tabular-nums`}>
        {([["Upload", guard.stats.up, "kbps"], ["RTT", guard.stats.rtt, "ms"], ["Packet loss", guard.stats.loss, "%"], ["Jitter", guard.stats.jitter, "ms"], ["Estimasi bandwidth", guard.stats.estimate, "kbps"], ["Data terpakai", guard.stats.mb.toFixed(1), "MB"]] as const).map(([k, v, unit]) => (
          <div key={k} className="flex justify-between"><dt className="text-[#737373]">{k}</dt><dd>{v === null ? "-" : `${v} ${unit}`}</dd></div>
        ))}
      </dl>}
      {guard.stats && guard.kbps < kbps && <p role="status" className="text-[#D97706]">Jaringan menurun. Bitrate diturunkan ke {guard.kbps} kbps.</p>}
      {battery !== null && <p className="text-[#737373]">Baterai saat halaman dibuka: {battery}%</p>}
      {error && <p role="alert" className="text-[#DC2626]">{error}</p>}
      {status === "Live" && <button className={`${box} w-full`} onClick={async () => {
        const res = await fetch(`/api/v1/sessions/${id}/events`, { method: "POST", body: JSON.stringify({ type: "marker", detail: { detik: secs } }) }).catch(() => null);
        if (res?.ok) setMarks((n) => n + 1); else setError("Marker gagal disimpan.");
      }}>Tandai momen ({marks} tersimpan)</button>}
      <ChatPanel />
      <fieldset disabled={busy} className="grid grid-cols-2 gap-2 disabled:opacity-50">
        <select className={`${box} col-span-2`} aria-label="Sesi" value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Pilih sesi (buat di Kelola)</option>
          {sessions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className={`${box} col-span-2`} aria-label="Orientasi" value={portrait ? "v" : "h"} onChange={(e) => { setPortrait(e.target.value === "v"); setReady(false); }}>
          <option value="v">Vertikal 9:16 (TikTok)</option><option value="h">Horizontal 16:9</option>
        </select>
        <select className={box} aria-label="Preset" onChange={(e) => { const [h, k] = presets[e.target.value as keyof typeof presets]; setHeight(h); setKbps(k); setReady(false); }} defaultValue="720p">
          {Object.keys(presets).map((p) => <option key={p}>{p}</option>)}
        </select>
        <select className={box} aria-label="FPS" value={fps} onChange={(e) => { setFps(+e.target.value); setReady(false); }}>
          <option value={24}>24 fps</option><option value={30}>30 fps</option><option value={60}>60 fps</option>
        </select>
        <select className={`${box} col-span-2`} aria-label="Mikrofon" value={mic} onChange={(e) => { setMic(e.target.value); setReady(false); }}>
          <option value="">Mikrofon bawaan</option>
          {mics.map((m) => <option key={m.deviceId} value={m.deviceId}>{m.label}</option>)}
        </select>
        <button className={box} onClick={() => camera()}>Buka kamera</button>
        <button className={box} onClick={() => camera(facing === "user" ? "environment" : "user")}>Ganti kamera</button>
      </fieldset>
      <label className="block">Bitrate maksimum: {kbps} kbps
        <input type="range" className="w-full" min={500} max={8000} step={250} value={kbps} onChange={(e) => { setKbps(+e.target.value); if (link.current) setBitrate(link.current.pc, +e.target.value); }} />
      </label>
      {zoom && <label className="block">Zoom<input type="range" className="w-full" min={zoom.min} max={zoom.max} step={0.1} defaultValue={zoom.min} onChange={(e) => apply({ zoom: +e.target.value })} /></label>}
      {torch !== null && <button className={box} onClick={() => { apply({ torch: !torch }); setTorch(!torch); }}>{torch ? "Matikan" : "Nyalakan"} senter</button>}
      <button className={`w-full rounded-xl p-4 text-lg text-white ${busy ? "bg-[#DC2626]" : "bg-[#171717] disabled:opacity-40"}`} disabled={!busy && (!ready || !id)} onClick={() => busy ? confirm("Hentikan siaran?") && stop() : start()}>
        {busy ? "Hentikan siaran" : "Mulai siaran"}
      </button>
      <button className={`${box} w-full`} onClick={() => setLocked(true)}>Kunci layar</button>
      <p className="text-sm text-[#737373]">Biarkan halaman terbuka dan layar menyala. Siaran dari browser bisa berhenti saat layar terkunci atau aplikasi berpindah.</p>
      {locked && <div className="fixed inset-0 z-50 flex items-end bg-black/40 p-6"><button className="w-full rounded-xl bg-white p-5" onDoubleClick={() => setLocked(false)}>Ketuk dua kali untuk membuka kunci</button></div>}
    </main>
  );
}
