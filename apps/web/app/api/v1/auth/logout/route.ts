import { db } from "../../../../../lib/supabase";

export async function POST(req: Request) {
  await (await db()).auth.signOut();
  return Response.redirect(new URL("/login", req.url), 303);
}
