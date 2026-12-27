import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  // Endpoint mesin memeriksa INGEST_SECRET sendiri.
  if (req.nextUrl.pathname.startsWith("/api/v1/ingest/")) return NextResponse.next();
  const api = req.nextUrl.pathname.startsWith("/api/");
  if (req.method !== "GET" && api && req.headers.get("origin") !== req.nextUrl.origin)
    return NextResponse.json({ error: "Origin ditolak" }, { status: 403 });

  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" },
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach((c) => req.cookies.set(c.name, c.value));
        res = NextResponse.next({ request: req });
        list.forEach((c) => res.cookies.set(c.name, c.value, c.options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  // Instalasi satu pemilik: hanya OWNER_EMAIL yang boleh masuk.
  if (user?.email && user.email === process.env.OWNER_EMAIL) {
    // 60 permintaan tulis per menit. Gagal tertutup bila pemeriksaan error.
    if (api && req.method !== "GET" && !req.nextUrl.pathname.endsWith("/auth/logout")) {
      const { data } = await supabase.rpc("api_ok");
      if (data !== true) return NextResponse.json({ error: "Terlalu banyak permintaan. Tunggu sebentar." }, { status: 429 });
    }
    return res;
  }
  return api ? NextResponse.json({ error: "Unauthorized" }, { status: 401 }) : NextResponse.redirect(new URL("/login", req.url));
}
export const config = { matcher: ["/", "/manage", "/studio", "/obs", "/overlays", "/history", "/api/:path*"] };
