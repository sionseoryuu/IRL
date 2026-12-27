// Hanya untuk route server: service role melewati RLS.
import { createClient } from "@supabase/supabase-js";
import { createHash, timingSafeEqual } from "node:crypto";

export const admin = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const same = (a: string, b: string | undefined) => !!b && timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
