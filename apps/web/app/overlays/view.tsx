import { TwitchChat } from "../chat";
import type { Settings } from "../../lib/overlay";

export function View({ settings, seconds }: { settings: Settings; seconds: number | null }) {
  const [v, h] = settings.position.split("-");
  const time = seconds === null ? null : [seconds / 3600, (seconds / 60) % 60, seconds % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");
  // Chat diletakkan di sisi vertikal yang berlawanan dengan label.
  const chatAt = v === "top" ? "bottom-6" : "top-6";
  return (
    <>
    {settings.chat && <TwitchChat channel={settings.chat} className={`absolute ${chatAt} ${h === "left" ? "left-6" : "right-6"} flex max-h-[40%] w-3/4 flex-col justify-end overflow-hidden rounded-xl bg-black/70 p-3 text-white`} />}
    <div style={{ position: "absolute", [v]: 24, [h]: 24, padding: "10px 16px", borderRadius: 10, background: "rgba(23,23,23,.85)", color: "#fff", fontSize: 24, display: "flex", gap: 16 }}>
      {settings.label && <span>{settings.label}</span>}
      {time && <span style={{ fontVariantNumeric: "tabular-nums" }}>{time}</span>}
    </div>
    </>
  );
}
