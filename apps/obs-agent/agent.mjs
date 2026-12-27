// Hanya koneksi keluar. OBS WebSocket tetap di localhost.
import OBSWebSocket from "obs-websocket-js";

const { APP_URL, AGENT_TOKEN, OBS_URL = "ws://127.0.0.1:4455", OBS_PASSWORD } = process.env;
if (!APP_URL?.startsWith("https://") || !AGENT_TOKEN) throw new Error("Isi APP_URL (https) dan AGENT_TOKEN di .env");
const allowed = new Set(["SetCurrentProgramScene", "SetSceneItemEnabled", "ToggleInputMute", "StartStream", "StopStream", "TriggerMediaInputAction"]);
const obs = new OBSWebSocket();
let connected = false;
obs.on("ConnectionClosed", () => (connected = false));

async function snapshot() {
  const { currentProgramSceneName: scene, scenes } = await obs.call("GetSceneList");
  const { sceneItems } = await obs.call("GetSceneItemList", { sceneName: scene });
  const audio = [];
  const { inputs } = await obs.call("GetInputList");
  const sounds = inputs.map((i) => i.inputName).filter((n) => n.startsWith("SFX"));
  for (const { inputName } of inputs) {
    try {
      audio.push({ name: inputName, muted: (await obs.call("GetInputMute", { inputName })).inputMuted });
    } catch {} // input tanpa audio
  }
  const shot = await obs.call("GetSourceScreenshot", { sourceName: scene, imageFormat: "jpg", imageWidth: 320, imageCompressionQuality: 40 });
  return {
    obs: true, streaming: (await obs.call("GetStreamStatus")).outputActive, scene, audio, sounds, preview: shot.imageData,
    scenes: scenes.map((s) => s.sceneName).reverse(),
    items: sceneItems.map((i) => ({ id: i.sceneItemId, name: i.sourceName, enabled: i.sceneItemEnabled })),
  };
}

async function tick() {
  if (!connected) {
    try { await obs.connect(OBS_URL, OBS_PASSWORD); connected = true; } catch (e) { console.error("OBS:", e.message); }
  }
  const state = connected ? await snapshot() : { obs: false };
  const res = await fetch(`${APP_URL}/api/v1/ingest/obs`, { method: "POST", headers: { "x-agent-token": AGENT_TOKEN }, body: JSON.stringify(state), signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Aplikasi ${res.status}`);
  for (const c of await res.json()) {
    if (connected && allowed.has(c.type) && (c.type !== "TriggerMediaInputAction" || c.args.inputName.startsWith("SFX"))) await obs.call(c.type, c.args).catch((e) => console.error(c.type, e.message));
  }
}

for (;;) {
  await tick().catch((e) => console.error(e.message));
  await new Promise((r) => setTimeout(r, 2000));
}
