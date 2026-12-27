# API (/api/v1)
Cookie sesi pemilik; request non-GET wajib Origin yang sama; 60 tulis/menit.

- GET, POST `sessions`, `devices` (atau POST `devices/register`), `profiles`
- GET, DELETE `{resource}/:id`; PUT `profiles/:id`
- POST `sessions/:id/start`, `stop`, `events`, `credentials/rotate`
- GET `metrics/:sessionId` (`?format=csv`)
- GET `servers/health`, `obs/status`; POST `obs/commands`
- GET, POST `overlays`; PUT, DELETE `overlays/:id`
- POST `auth/logout`
- Mesin (token sendiri): `ingest/auth`, `ingest/metrics`, `ingest/obs`, `ingest/overlay/:token`
