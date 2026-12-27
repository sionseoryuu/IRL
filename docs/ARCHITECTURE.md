# Arsitektur
- Media plane: HP (Larix) -> SRT -> MediaMTX (VPS) -> SRT -> OBS
- Control plane: Browser -> Next.js (Vercel) -> HTTPS -> API MediaMTX
- Data: Supabase (skema siap, belum dipakai aplikasi)

Media tidak pernah lewat Vercel.

# Roadmap
1. UI + PWA: sebagian (dashboard, offline). Belum: navigasi, shadcn/ui, skeleton, dark mode, Mobile Studio.
2. Supabase Auth, sesi, perangkat, profil: kode tersedia, belum diuji. Belum: rotasi kredensial, metrics, rate limiting, audit log.
3. Media server: konfigurasi tersedia, belum diuji di VPS. Belum: kredensial per sesi.
4. OBS: Media Source manual. Companion Agent: Not implemented.
5. Network Guardian, latency, packet loss: Not implemented.
6. SRTLA (Requires server configuration), overlay, chat, soundboard, analytics: Planned.
