"use client";
import { useEffect, useState } from "react";
import { SessionTools } from "../manage/session-tools";

type Session = { id: string; name: string; created_at: string; started_at: string | null; ended_at: string | null };
const box = "rounded-lg border border-[#E5E7EB] bg-white p-2";
const day = (iso: string) => new Date(iso).toLocaleDateString("sv-SE"); // YYYY-MM-DD waktu lokal

export default function History() {
  const [rows, setRows] = useState<Session[] | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/v1/sessions").then((r) => (r.ok ? r.json() : Promise.reject())).then(setRows).catch(() => setError("Gagal memuat riwayat. Muat ulang halaman."));
  }, []);

  const shown = rows?.filter((s) => {
    const d = day(s.started_at ?? s.created_at);
    return (!from || d >= from) && (!to || d <= to);
  });

  return (
    <main className="mx-auto max-w-2xl space-y-3 p-4">
      <h1 className="text-xl font-semibold">Riwayat siaran</h1>
      <div className="flex gap-2">
        <label className="flex-1">Dari<input type="date" className={`${box} w-full`} value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="flex-1">Sampai<input type="date" className={`${box} w-full`} value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      <p className="text-sm text-[#737373]">Menampilkan paling banyak 100 sesi terbaru.</p>
      {error && <p role="alert" className="text-[#DC2626]">{error}</p>}
      {shown?.length === 0 && <p className="text-[#737373]">Tidak ada sesi pada rentang ini.</p>}
      {shown?.map((s) => (
        <article key={s.id} className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <h2 className="font-semibold">{s.name}</h2>
          <p className="mb-2 text-sm text-[#737373]">
            {s.started_at ? `Mulai ${new Date(s.started_at).toLocaleString("id-ID")}` : "Belum dimulai"}
            {s.started_at && s.ended_at && `, durasi ${Math.round((Date.parse(s.ended_at) - Date.parse(s.started_at)) / 60000)} menit`}
          </p>
          <SessionTools id={s.id} />
        </article>
      ))}
    </main>
  );
}
