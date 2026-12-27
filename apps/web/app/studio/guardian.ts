import { useEffect, useState, type RefObject } from "react";
import { decide, type Guard } from "./policy";
import { setBitrate } from "./whip";

export type Stats = { up: number | null; rtt: number | null; loss: number | null; jitter: number | null; estimate: number | null; mb: number };

export function useGuardian(link: RefObject<{ pc: RTCPeerConnection } | null>, active: boolean, target: number) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [kbps, setKbps] = useState(target);

  useEffect(() => {
    setKbps(target);
    if (!active) return setStats(null);
    let guard: Guard = { kbps: target, bad: 0, good: 0 };
    let prev: { pc: RTCPeerConnection; bytes: number; at: number } | null = null;
    let total = 0;
    const timer = setInterval(async () => {
      const pc = link.current?.pc;
      if (!pc || pc.connectionState !== "connected") return setStats(null);
      let bytes = 0, rtt: number | null = null, loss: number | null = null, jitter: number | null = null, estimate: number | null = null;
      (await pc.getStats()).forEach((r) => {
        if (r.type === "outbound-rtp") bytes += r.bytesSent;
        if (r.type === "remote-inbound-rtp" && r.kind === "video") {
          if (r.roundTripTime !== undefined) rtt = Math.round(r.roundTripTime * 1000);
          if (r.fractionLost !== undefined) loss = Math.round(r.fractionLost * 1000) / 10;
          if (r.jitter !== undefined) jitter = Math.round(r.jitter * 1000);
        }
        if (r.type === "candidate-pair" && r.nominated && r.availableOutgoingBitrate) estimate = Math.round(r.availableOutgoingBitrate / 1000);
      });
      const at = Date.now();
      const same = prev?.pc === pc ? prev : null;
      const sent = same ? Math.max(0, bytes - same.bytes) : 0;
      total += sent;
      prev = { pc, bytes, at };
      setStats({ up: same ? Math.round((sent * 8) / (at - same.at)) : null, rtt, loss, jitter, estimate, mb: total / 1e6 });
      guard = decide(guard, target, loss, rtt);
      setKbps(guard.kbps);
      await setBitrate(pc, guard.kbps).catch(() => {});
    }, 2000);
    return () => clearInterval(timer);
  }, [active, target, link]);

  return { stats, kbps };
}
