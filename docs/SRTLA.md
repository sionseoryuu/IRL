# SRTLA bonding (opsional, belum diuji)
Alur: HP (app pendukung SRTLA, mis. Moblin atau IRL Pro) -> srtla_rec :5000/udp -> MediaMTX :8890 -> OBS

1. Buka port 5000/udp di firewall.
2. `cd infrastructure/media-server && docker compose --profile bonding up -d --build`
3. Di app HP: `srtla://MEDIA_DOMAIN:5000`, dengan streamid dan passphrase yang sama seperti "Kunci baru".
4. Uji dengan Wi-Fi + data seluler aktif, lalu matikan salah satu.

Batasan:
- Studio browser tidak bisa memakai SRTLA.
- Penerusan langsung ke MediaMTX bisa kurang optimal dibanding server SRT yang disetel khusus untuk bonding.
- Status per jalur belum ditampilkan di dashboard.
