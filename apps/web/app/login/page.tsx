import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { admin } from "../../lib/admin";
import { db } from "../../lib/supabase";

async function login(form: FormData) {
  "use server";
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const { data: allowed } = await admin().rpc("login_ok", { ip });
  if (allowed !== true) redirect("/login?gagal=2");
  const { error } = await (await db()).auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
  redirect(error ? "/login?gagal=1" : "/");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ gagal?: string }> }) {
  const { gagal } = await searchParams;
  const field = "w-full rounded-lg border border-[#E5E7EB] bg-white p-3";
  return (
    <form action={login} className="mx-auto max-w-sm space-y-3 p-6">
      <h1 className="text-xl font-semibold">Masuk ke IRL Studio</h1>
      {gagal && <p role="alert" className="text-[#DC2626]">{gagal === "2" ? "Terlalu banyak percobaan. Tunggu 1 menit." : "Email atau password salah."}</p>}
      <input className={field} name="email" type="email" aria-label="Email" placeholder="Email" required />
      <input className={field} name="password" type="password" aria-label="Password" placeholder="Password" required />
      <button className="w-full rounded-lg bg-[#171717] p-3 text-white">Masuk</button>
    </form>
  );
}
