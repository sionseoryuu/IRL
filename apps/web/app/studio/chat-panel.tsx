"use client";
import { useEffect, useState } from "react";
import { TwitchChat } from "../chat";

export function ChatPanel() {
  const [channel, setChannel] = useState("");
  useEffect(() => { try { setChannel(localStorage.getItem("twitch") ?? ""); } catch {} }, []);

  return (
    <section className="rounded-xl border border-[#E5E7EB] bg-white p-3">
      <input className="w-full rounded-lg border border-[#E5E7EB] p-2" aria-label="Channel Twitch" placeholder="Channel Twitch untuk membaca chat" value={channel}
        onChange={(e) => { const v = e.target.value.toLowerCase().trim(); setChannel(v); try { localStorage.setItem("twitch", v); } catch {} }} />
      {channel && <TwitchChat channel={channel} className="mt-2 flex max-h-60 flex-col justify-end overflow-hidden text-sm" />}
    </section>
  );
}
