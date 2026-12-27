import { z } from "zod";

const name = z.string().trim().min(1).max(80);
export const resources = {
  sessions: { table: "stream_sessions", schema: z.object({ name }) },
  devices: { table: "devices", schema: z.object({ name, kind: z.enum(["phone", "computer"]) }) },
  profiles: {
    table: "stream_profiles",
    schema: z.object({
      name,
      height: z.coerce.number().int().min(240).max(2160),
      fps: z.coerce.number().int().min(15).max(60),
      bitrate_kbps: z.coerce.number().int().min(300).max(20000),
    }),
  },
};
export const find = (key: string) => (Object.hasOwn(resources, key) ? resources[key as keyof typeof resources] : null);
export const fail = (status: number, error: string) => Response.json({ error }, { status });
