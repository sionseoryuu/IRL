import { z } from "zod";

// Allowlist: hanya perintah ini yang diteruskan ke OBS.
const text = z.string().min(1).max(200);
export const command = z.discriminatedUnion("type", [
  z.object({ type: z.literal("SetCurrentProgramScene"), args: z.object({ sceneName: text }) }),
  z.object({ type: z.literal("SetSceneItemEnabled"), args: z.object({ sceneName: text, sceneItemId: z.number().int(), sceneItemEnabled: z.boolean() }) }),
  // Soundboard: hanya media source berawalan "SFX", hanya restart.
  z.object({ type: z.literal("TriggerMediaInputAction"), args: z.object({ inputName: text.startsWith("SFX"), mediaAction: z.literal("OBS_WEBSOCKET_MEDIA_INPUT_ACTION_RESTART") }) }),
  z.object({ type: z.literal("StartStream"), args: z.object({}) }),
  z.object({ type: z.literal("StopStream"), args: z.object({}) }),
  z.object({ type: z.literal("ToggleInputMute"), args: z.object({ inputName: text }) }),
]);
