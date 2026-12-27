export type Guard = { kbps: number; bad: number; good: number };

// 3 sampel buruk: turun 25%. 10 sampel baik: naik 10%, tidak melebihi target.
export function decide(g: Guard, target: number, loss: number | null, rtt: number | null): Guard {
  const kbps = Math.min(g.kbps, target);
  if (loss === null && rtt === null) return { kbps, bad: 0, good: 0 };
  const poor = (loss ?? 0) > 5 || (rtt ?? 0) > 800;
  const bad = poor ? g.bad + 1 : 0;
  const good = poor ? 0 : g.good + 1;
  if (bad >= 3) return { kbps: Math.max(Math.min(500, target), Math.round(kbps * 0.75)), bad: 0, good: 0 };
  if (good >= 10) return { kbps: Math.min(target, Math.round(kbps * 1.1)), bad: 0, good: 0 };
  return { kbps, bad, good };
}
