"use client";
import { useState } from "react";

type Keys = { phone: { url: string; streamid: string; passphrase: string }; obs: string };
type Report = { markers: string[]; reconnects: number | null; series: number[]; avg_bitrate: number | null; max_bitrate: number | null; avg_rtt: number | null; avg_loss: number | null };

export function SessionTools({ id }: { id: string }) {
  const [keys, setKeys] = useState<Keys | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const button = "rounded-lg border border-[#E5E7EB] px-3 py-2";

  async function call<T>(path: string, method: string, done: (v: T) => void) {
    const res = await fetch(`/api/v1/${path}`, { method });
    setError(res.ok ? "" : "Permintaan gagal. Coba lagi.");
    if (res.ok) done(await res.json());
  }
  const top = Math.max(report?.max_bitrate ?? 1, 1);

  return (
    <div className="w-full space-y-2">
      <div className="flex gap-2">
        <button className={button} onClick={() => confirm("Buat kunci baru? Kunci lama tidak berlaku.") && call<Keys>(`sessions/${id}/credentials/rotate`, "POST", setKeys)}>Kunci baru</button>
        <button className={button} onClick={() => call<Report>(`metrics/${id}`, "GET", setReport)}>Laporan</button>
        <a className={button} href={`/api/v1/metrics/${id}?format=csv`}>CSV</a>
      </div>
      {error && <p role="alert" className="text-[#DC2626]">{error}</p>}
      {keys && <pre className="overflow-x-auto rounded-lg bg-[#F1F3F5] p-3 text-xs">{`HP\nURL: ${keys.phone.url}\nstreamid: ${keys.phone.streamid}\npassphrase: ${keys.phone.passphrase}\n\nOBS\n${keys.obs}`}</pre>}
      {report && (report.series.length === 0 ? <p className="text-[#737373]">Belum ada metrik untuk sesi ini.</p> : <>
        <p className="text-sm">Rata-rata {report.avg_bitrate} kbps, maks {report.max_bitrate} kbps, RTT {report.avg_rtt ?? "tidak ada"} ms, loss {report.avg_loss ?? "tidak ada"}%, reconnect {report.reconnects ?? "tidak ada"}</p>
        {report.markers.length > 0 && <p className="text-sm">Marker: {report.markers.map((m) => new Date(m).toLocaleTimeString("id-ID")).join(", ")}</p>}
        <svg viewBox="0 0 300 60" className="w-full" role="img" aria-label="Grafik bitrate">
          <polyline fill="none" stroke="#171717" points={report.series.map((v, i) => `${(i / Math.max(report.series.length - 1, 1)) * 300},${58 - (v / top) * 56}`).join(" ")} />
        </svg>
      </>)}
    </div>
  );
}
