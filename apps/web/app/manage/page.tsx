"use client";
import { useCallback, useEffect, useState } from "react";
import { SessionTools } from "./session-tools";

type Row = { id: string; name: string; status?: string };
const sections = [
  { key: "sessions", title: "Sesi", fields: ["name"] },
  { key: "devices", title: "Perangkat", fields: ["name", "kind"] },
  { key: "profiles", title: "Profil stream", fields: ["name", "height", "fps", "bitrate_kbps"] },
];
const labels: Record<string, string> = { name: "Nama", kind: "phone atau computer", height: "Tinggi (720)", fps: "FPS (30)", bitrate_kbps: "Bitrate kbps (3000)" };
const button = "rounded-lg border border-[#E5E7EB] px-3 py-2";

function Section({ id, title, fields }: { id: string; title: string; fields: string[] }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/v1/${id}`);
    if (res.ok) setRows(await res.json());
    else setError("Gagal memuat. Muat ulang halaman.");
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function send(path: string, method: string, body?: object) {
    const res = await fetch(`/api/v1/${path}`, { method, body: body && JSON.stringify(body) });
    setError(res.ok ? "" : (await res.json()).error);
    await load();
    return res.ok;
  }

  return (
    <section className="rounded-xl border border-[#E5E7EB] bg-white p-4">
      <h2 className="font-semibold">{title}</h2>
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        if (await send(id, "POST", Object.fromEntries(new FormData(form)))) form.reset();
      }}>
        {fields.map((f) => <input key={f} name={f} required aria-label={labels[f]} placeholder={labels[f]} className={button} />)}
        <button className={button}>Tambah</button>
      </form>
      {error && <p role="alert" className="mt-2 text-[#DC2626]">{error}</p>}
      {rows?.length === 0 && <p className="mt-3 text-[#737373]">Belum ada data. Tambahkan lewat form di atas.</p>}
      <ul className="mt-2 divide-y divide-[#E5E7EB]">
        {rows?.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-2 py-2">
            <span className="mr-auto">{r.name} <span className="text-[#737373]">{r.status}</span></span>
            {r.status === "created" && <button className={button} onClick={() => send(`${id}/${r.id}/start`, "POST")}>Mulai</button>}
            {r.status === "started" && <button className={button} onClick={() => send(`${id}/${r.id}/stop`, "POST")}>Akhiri</button>}
            <button className={button} onClick={() => confirm(`Hapus ${r.name}?`) && send(`${id}/${r.id}`, "DELETE")}>Hapus</button>
            {id === "sessions" && <SessionTools id={r.id} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Manage() {
  return <main className="mx-auto max-w-2xl space-y-4 p-4">{sections.map((s) => <Section key={s.key} id={s.key} title={s.title} fields={s.fields} />)}</main>;
}
