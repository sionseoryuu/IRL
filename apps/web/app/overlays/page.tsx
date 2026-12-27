"use client";
import { useEffect, useState } from "react";
import type { Settings } from "../../lib/overlay";
import { View } from "./view";

type Item = { id: string; name: string; settings: Settings };
const box = "rounded-lg border border-[#E5E7EB] bg-white p-3";
const blank = { name: "", settings: { label: "", sessionId: null, position: "top-left" } as Settings };

export default function Overlays() {
  const [items, setItems] = useState<Item[]>([]);
  const [sessions, setSessions] = useState<{ id: string; name: string }[]>([]);
  const [draft, setDraft] = useState<{ id?: string; name: string; settings: Settings }>(blank);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const set = (s: Partial<Settings>) => setDraft((d) => ({ ...d, settings: { ...d.settings, ...s } }));
  const load = () => fetch("/api/v1/overlays").then((r) => (r.ok ? r.json() : Promise.reject())).then(setItems).catch(() => setError("Gagal memuat overlay."));

  useEffect(() => {
    load();
    fetch("/api/v1/sessions").then((r) => r.json()).then(setSessions).catch(() => setError("Gagal memuat sesi."));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(draft.id ? `/api/v1/overlays/${draft.id}` : "/api/v1/overlays", { method: draft.id ? "PUT" : "POST", body: JSON.stringify(draft) });
    setError(res.ok ? "" : "Gagal menyimpan overlay.");
    if (!res.ok) return;
    if (!draft.id) setUrl(location.origin + (await res.json()).path);
    setDraft(blank);
    load();
  }

  return (
    <main className="mx-auto max-w-2xl space-y-3 p-4">
      <div className="relative mx-auto aspect-[9/16] w-72 overflow-hidden rounded-xl bg-[#737373]"><View settings={draft.settings} seconds={draft.settings.sessionId ? 754 : null} /></div>
      <p className="text-sm text-[#737373]">Pratinjau tata letak. Angka timer di sini hanya contoh.</p>
      <form onSubmit={save} className="grid gap-2">
        <input className={box} required aria-label="Nama overlay" placeholder="Nama overlay" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        <input className={box} aria-label="Label" placeholder="Teks yang tampil di stream" value={draft.settings.label} onChange={(e) => set({ label: e.target.value })} />
        <input className={box} aria-label="Channel Twitch" placeholder="Channel Twitch (kosongkan bila tanpa chat)" value={draft.settings.chat ?? ""} onChange={(e) => set({ chat: e.target.value.toLowerCase().trim() })} />
        <select className={box} aria-label="Timer sesi" value={draft.settings.sessionId ?? ""} onChange={(e) => set({ sessionId: e.target.value || null })}>
          <option value="">Tanpa timer</option>
          {sessions.map((s) => <option key={s.id} value={s.id}>Timer: {s.name}</option>)}
        </select>
        <select className={box} aria-label="Posisi" value={draft.settings.position} onChange={(e) => set({ position: e.target.value as Settings["position"] })}>
          <option value="top-left">Kiri atas</option><option value="top-right">Kanan atas</option><option value="bottom-left">Kiri bawah</option><option value="bottom-right">Kanan bawah</option>
        </select>
        <button className="rounded-lg bg-[#171717] p-3 text-white">{draft.id ? "Simpan perubahan" : "Buat overlay"}</button>
      </form>
      {error && <p role="alert" className="text-[#DC2626]">{error}</p>}
      {url && <p className={`${box} break-all`}>URL Browser Source (hanya tampil sekali, samakan dengan canvas OBS, TikTok 1080x1920): {url}</p>}
      {items.map((i) => (
        <div key={i.id} className={`${box} flex items-center gap-3`}>
          <span className="mr-auto">{i.name}</span>
          <button onClick={() => setDraft(i)}>Ubah</button>
          <button onClick={async () => { if (!confirm(`Hapus ${i.name}?`)) return; const r = await fetch(`/api/v1/overlays/${i.id}`, { method: "DELETE" }); setError(r.ok ? "" : "Gagal menghapus."); load(); }}>Hapus</button>
        </div>
      ))}
    </main>
  );
}
