import { z } from "zod";

export const overlayInput = z.object({
  name: z.string().trim().min(1).max(80),
  settings: z.object({
    chat: z.string().regex(/^[a-z0-9_]{0,25}$/).optional(),
    label: z.string().trim().max(80),
    sessionId: z.string().uuid().nullable(),
    position: z.enum(["top-left", "top-right", "bottom-left", "bottom-right"]),
  }),
});
export type Settings = z.infer<typeof overlayInput>["settings"];
