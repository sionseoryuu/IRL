# IRL Studio (fondasi awal, bukan MVP lengkap)

## 1. VPS (Linux + Docker)
1. Arahkan DNS `media.domainmu` ke IP VPS. Buka port 80/tcp, 443/tcp, 8890/udp, 8189/udp.
2. `cd infrastructure/media-server && cp .env.example .env`, lalu isi semua nilai.
3. `docker compose up -d` dan cek `docker compose logs -f`.

## 2 dan 3. HP dan OBS
Di halaman Kelola, buat sesi lalu tekan "Kunci baru". Salin data HP ke encoder SRT (H.264 + AAC) dan URL OBS ke Media Source (Input format `mpegts`, matikan "Local File"). Kunci berlaku 12 jam.

Deploy web (langkah 4 dan 5) sebelum menjalankan VPS, karena MediaMTX memeriksa kunci lewat APP_URL.

## TikTok
Lihat `docs/TIKTOK.md`.

## Studio browser
Buka /studio di HP, pilih sesi, buka kamera, lalu mulai siaran. Memulai dari Studio membuat kunci baru, jadi kunci encoder eksternal untuk sesi itu tidak berlaku lagi.

## 4. Web
- Lokal: `cp .env.example apps/web/.env.local`, isi, `npm install && npm run dev`
- Vercel: push ke GitHub, import, Root Directory `apps/web`, isi env dari `.env.example`.
- Login di /login dengan akun Supabase yang emailnya sama dengan OWNER_EMAIL.

## 5. Supabase (wajib, lakukan sebelum langkah 4)
Jalankan `supabase/migrations/0001_init.sql`, `0002_obs.sql`, dan `0003_security.sql` berurutan di SQL Editor, matikan pendaftaran publik, lalu buat satu user di Authentication.
Salin URL project dan anon key ke env.

## Uji terima
HP pakai data seluler, PC pakai Wi-Fi. Dashboard harus Live dan OBS menampilkan video serta audio.

## Batasan
Satu pemilik. Mencabut kunci atau mengakhiri sesi tidak memutus koneksi yang sedang berjalan. Dokumen lain ada di folder `docs/`.
