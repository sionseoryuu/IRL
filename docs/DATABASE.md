# Database
Skema ada di `supabase/migrations`. Semua tabel memakai RLS dan kepemilikan `user_id`. Secret stream dan token overlay disimpan sebagai SHA-256 dari nilai acak. Retensi metrik: jadwalkan `purge_metrics()` dengan pg_cron.
