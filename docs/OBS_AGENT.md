# OBS Agent
1. Jalankan `supabase/migrations/0002_obs.sql`.
2. Di Vercel isi `AGENT_TOKEN` (openssl rand -hex 24) dan `OWNER_USER_ID` (UUID user di Supabase Authentication), lalu redeploy.
3. Di OBS: Tools > WebSocket Server Settings, aktifkan dan buat password. Jangan buka port 4455 ke internet.
4. Di komputer OBS (Node 22): `cd apps/obs-agent`, salin `.env.example` ke `.env`, isi, `npm install`, `npm start`.

Soundboard: tambahkan Media Source bernama "SFX ...", lalu di Advanced Audio Properties pilih Monitor and Output bila ingin ikut mendengar.

Catatan: agent mengirim status tiap 2 detik, termasuk gambar preview. Ini memakai kuota function Vercel, jadi matikan agent saat tidak dipakai.
