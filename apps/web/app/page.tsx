"use client";
import { useEffect, useRef, useState } from "react";

type Health = { server: "online" | "error"; live: boolean; bytes: number };

export default function Dashboard() {
  const [data, setData] = useState<Health | null>(null);
  const [kbps, setKbps] = useState<number | null>(null);
  const last = useRef<{ bytes: number; at: number } | null>(null);

  useEffect(() => {
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const res = await fetch("/api/v1/servers/health", { cache: "no-store" });
        if (!res.ok) throw new Error();
        const next: Health = await res.json();
        const at = Date.now();
        const prev = last.current;
        setKbps(next.live && prev && next.bytes >= prev.bytes ? Math.round(((next.bytes - prev.bytes) * 8) / (at - prev.at)) : null);
        last.current = next.live ? { bytes: next.bytes, at } : null;
        if (!stop) setData(next);
      } catch {
        last.current = null;
        setKbps(null);
        if (!stop) setData({ server: "error", live: false, bytes: 0 });
      }
      if (!stop) timer = setTimeout(poll, 3000);
    }
    poll();
    return () => { stop = true; clearTimeout(timer); };
  }, []);

  const status = !data ? "Connecting" : data.server === "error" ? "Server Error" : data.live ? "Live" : "Disconnected";
  const color = status === "Live" ? "bg-[#16A34A]" : status === "Server Error" ? "bg-[#DC2626]" : "bg-[#D97706]";
  const rows = [
    ["Media server", data ? (data.server === "online" ? "Online" : "Tidak terjangkau") : "Memeriksa"],
    ["Bitrate masuk", kbps === null ? "Belum ada data" : `${kbps.toLocaleString("id-ID")} kbps`],
    ["Data diterima", data?.live ? `${(data.bytes / 1e6).toFixed(1)} MB` : "Belum ada data"],
  ];

  return (
    <main className="mx-auto max-w-2xl p-4 sm:p-8">
      <h1 className="text-lg font-semibold">IRL Studio</h1>
      <section aria-live="polite" className="mt-6 rounded-xl border border-[#E5E7EB] bg-white p-6">
        <p className="flex items-center gap-3 text-4xl font-semibold"><span className={`h-4 w-4 rounded-full ${color}`} />{status}</p>
        {status === "Disconnected" && <p className="mt-2 text-[#737373]">Mulai kirim dari encoder di HP untuk melihat stream.</p>}
        {status === "Server Error" && <p className="mt-2 text-[#737373]">Periksa VPS dan variabel MEDIAMTX_API_*.</p>}
      </section>
      <dl className="mt-4 divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between p-4"><dt className="text-[#737373]">{k}</dt><dd className="tabular-nums">{v}</dd></div>)}
      </dl>
    </main>
  );
}
