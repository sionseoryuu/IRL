# Catatan serah terima (lampirkan bersama zip saat melanjutkan di chat baru)

## Status
Kode BELUM pernah di-build atau dijalankan; hanya cek sintaks. Prioritas pertama: `npm install && npm run build && npm run typecheck`, lalu perbaiki error.

## Sudah ditulis
- Dashboard status/bitrate, PWA dasar
- Login Supabase (satu pemilik), API sessions/devices/profiles
- Kunci stream per sesi + rotasi (auth HTTP MediaMTX)
- Collector metrik, laporan, grafik, CSV
- Mobile Studio browser (WHIP), reconnect, bitrate, kunci layar
- OBS Agent + halaman /obs (lihat docs/OBS_AGENT.md)
- Network Guardian (Studio browser saja), event gangguan, unit test kebijakan bitrate
- Overlay (label, timer, token), marker
- Soundboard lewat OBS Agent; gateway SRTLA (docs/SRTLA.md)
- Migrasi SQL + RLS, Docker Compose, CI

## Perlu diverifikasi
- Nama field `/v3/srtconns/list` dan auth HTTP pada versi MediaMTX yang terpasang
- Akses tanpa kunci atau dengan kunci salah harus ditolak (publish, read, API)

## Sudah ditambah di tahap akhir
Rate limit, audit log, logout, navigasi mobile/sidebar, loading/error, docs.

## Belum ada
Target live: TikTok (docs/TIKTOK.md). Komentar TikTok tidak diintegrasikan. Relay VPS ke TikTok tanpa PC belum ada.
Chat YouTube (butuh API key), chat Twitch belum diuji, scene presets, status bonding per jalur, event realtime, /api/v1/servers (daftar), CPU/memori server, dark mode, shadcn/ui, push notification, tes integrasi, TLS untuk backup/monitoring.

## Aturan
Tanpa data palsu, media tidak lewat Vercel, rahasia hanya di server.
