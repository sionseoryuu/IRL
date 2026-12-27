"use client";
import { useEffect, useState } from "react";

type Msg = { id: number; user: string; text: string };

// Baca chat Twitch secara anonim (hanya baca) lewat IRC WebSocket.
export function TwitchChat({ channel, className }: { channel: string; className?: string }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [online, setOnline] = useState(false);

  useEffect(() => {
    setMessages([]);
    if (!/^[a-z0-9_]{1,25}$/.test(channel)) return;
    let socket: WebSocket;
    let retry: ReturnType<typeof setTimeout>;
    let stopped = false;
    let id = 0;
    function connect() {
      socket = new WebSocket("wss://irc-ws.chat.twitch.tv:443");
      socket.onopen = () => {
        socket.send(`NICK justinfan${Math.floor(Math.random() * 80000) + 1000}`);
        socket.send(`JOIN #${channel}`);
      };
      socket.onmessage = (e) => {
        for (const line of String(e.data).split("\r\n")) {
          if (line.startsWith("PING")) socket.send("PONG :tmi.twitch.tv");
          if (line.includes(" 366 ")) setOnline(true);
          const m = line.match(/^:(\w+)!\S+ PRIVMSG #\w+ :(.*)$/);
          if (m) setMessages((old) => [...old.slice(-19), { id: ++id, user: m[1], text: m[2] }]);
        }
      };
      socket.onclose = () => {
        setOnline(false);
        if (!stopped) retry = setTimeout(connect, 5000);
      };
    }
    connect();
    return () => { stopped = true; clearTimeout(retry); socket.close(); };
  }, [channel]);

  return (
    <div className={className}>
      {!online && <p>Menghubungkan chat</p>}
      {messages.map((m) => <p key={m.id} className="break-words"><b>{m.user}</b>: {m.text}</p>)}
    </div>
  );
}
