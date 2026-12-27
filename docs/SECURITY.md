# Keamanan
Ada: Supabase Auth satu pemilik, RLS, rate limit login dan tulis, pemeriksaan Origin, rotasi kunci, audit trigger, OBS hanya koneksi keluar dengan allowlist.

Perlu diketahui:
- Kunci di URL OBS (`READ_PASS`, passphrase) bersifat statis
- Rotasi tidak memutus stream yang sedang jalan
- Belum ada Content-Security-Policy dan audit keamanan
- Rate limit login bergantung pada header IP dari Vercel
