"use client";
import { useEffect, useState } from "react";

type State = {
  obs: boolean; scene?: string; scenes?: string[]; preview?: string;
  items?: { id: number; name: string; enabled: boolean }[];
  sounds?: string[];
  streaming?: boolean;
  audio?: { name: string; muted: boolean }[];
};
const button = "rounded-lg border border-[#E5E7EB] bg-white px-3 py-3";

export default function Obs() {
  const [data, setData] = useState<{ agent: boolean; state: State | null } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const poll = () => fetch("/api/v1/obs/status").then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setData({ agent: false, state: null }));
    poll();
    const timer = setInterval(poll, 2000);
    return () => clearInterval(timer);
  }, []);

  async function send(type: string, args: object) {
    const res = await fetch("/api/v1/obs/commands", { method: "POST", body: JSON.stringify({ type, args }) }).catch(() => null);
    setError(res?.ok ? "" : "Perintah gagal dikirim.");
  }
  const s = data?.state;

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <h1 className="text-xl font-semibold">{!data ? "Memeriksa OBS" : !data.agent ? "Agent belum terhubung" : s?.obs ? "OBS terhubung" : "Agent aktif, OBS tidak terjangkau"}</h1>
      {data && !data.agent && <p className="text-[#737373]">Jalankan OBS Agent di komputer untuk mengontrol scene.</p>}
      {error && <p role="alert" className="text-[#DC2626]">{error}</p>}
      {s?.preview && <img src={s.preview} alt="Preview program OBS" className="w-full rounded-xl" />}
      {s?.obs && <>
        <button className={`w-full rounded-xl p-4 text-white ${s.streaming ? "bg-[#DC2626]" : "bg-[#171717]"}`} onClick={() => confirm(s.streaming ? "Akhiri live?" : "Mulai live ke tujuan yang diatur di OBS?") && send(s.streaming ? "StopStream" : "StartStream", {})}>{s.streaming ? "Akhiri live" : "Mulai live"}</button>
        <h2 className="font-semibold">Scene</h2>
        <div className="grid grid-cols-2 gap-2">{s.scenes?.map((n) => <button key={n} className={`${button} ${n === s.scene ? "!bg-[#171717] text-white" : ""}`} onClick={() => send("SetCurrentProgramScene", { sceneName: n })}>{n}</button>)}</div>
        <h2 className="font-semibold">Source</h2>
        <div className="grid gap-2">{s.items?.map((i) => <button key={i.id} className={button} onClick={() => send("SetSceneItemEnabled", { sceneName: s.scene, sceneItemId: i.id, sceneItemEnabled: !i.enabled })}>{i.name}: {i.enabled ? "tampil" : "tersembunyi"}</button>)}</div>
        <h2 className="font-semibold">Soundboard</h2>
        {!s.sounds?.length && <p className="text-[#737373]">Buat Media Source di OBS dengan nama berawalan SFX.</p>}
        <div className="grid grid-cols-2 gap-2">{s.sounds?.map((n) => <button key={n} className={button} onClick={() => send("TriggerMediaInputAction", { inputName: n, mediaAction: "OBS_WEBSOCKET_MEDIA_INPUT_ACTION_RESTART" })}>{n.replace(/^SFX\s*/, "") || n}</button>)}</div>
        <h2 className="font-semibold">Audio</h2>
        <div className="grid gap-2">{s.audio?.map((a) => <button key={a.name} className={button} onClick={() => send("ToggleInputMute", { inputName: a.name })}>{a.name}: {a.muted ? "bisu" : "aktif"}</button>)}</div>
      </>}
    </main>
  );
}
