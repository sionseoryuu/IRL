import assert from "node:assert/strict";
import { test } from "node:test";
import { decide } from "./policy.ts";

const run = (n: number, start: number, loss: number | null) => {
  let g = { kbps: start, bad: 0, good: 0 };
  for (let i = 0; i < n; i++) g = decide(g, 3000, loss, loss === null ? null : 50);
  return g.kbps;
};
test("turun setelah 3 sampel buruk", () => { assert.equal(run(2, 3000, 10), 3000); assert.equal(run(3, 3000, 10), 2250); });
test("tidak turun di bawah 500", () => assert.equal(run(60, 3000, 30), 500));
test("pulih sampai target", () => assert.equal(run(200, 500, 0), 3000));
test("tanpa data tidak mengubah bitrate", () => assert.equal(run(20, 2000, null), 2000));
