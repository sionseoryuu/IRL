create function touch() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;

create table profiles (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, display_name text, unique (id,user_id), unique (user_id));
create index on profiles (user_id, created_at desc);
create trigger touch before update on profiles for each row execute function touch();
alter table profiles enable row level security;
create policy own on profiles for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

create table devices (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, name text not null, kind text not null, last_seen_at timestamptz, unique (id,user_id));
create index on devices (user_id, created_at desc);
create trigger touch before update on devices for each row execute function touch();
alter table devices enable row level security;
create policy own on devices for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

create table media_servers (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, name text not null, host text not null, unique (id,user_id));
create index on media_servers (user_id, created_at desc);
create trigger touch before update on media_servers for each row execute function touch();
alter table media_servers enable row level security;
create policy own on media_servers for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

create table stream_profiles (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, name text not null, height int not null, fps int not null, bitrate_kbps int not null check (bitrate_kbps>0), latency_ms int not null default 2000, unique (id,user_id));
create index on stream_profiles (user_id, created_at desc);
create trigger touch before update on stream_profiles for each row execute function touch();
alter table stream_profiles enable row level security;
create policy own on stream_profiles for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

create table stream_sessions (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, name text not null, status text not null default 'created', started_at timestamptz, ended_at timestamptz, unique (id,user_id));
create index on stream_sessions (user_id, created_at desc);
create trigger touch before update on stream_sessions for each row execute function touch();
alter table stream_sessions enable row level security;
create policy own on stream_sessions for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

create table stream_credentials (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, session_id uuid not null, foreign key (session_id,user_id) references stream_sessions(id,user_id) on delete cascade, secret_hash text not null, expires_at timestamptz not null, revoked_at timestamptz, unique (id,user_id));
create index on stream_credentials (user_id, created_at desc);
create trigger touch before update on stream_credentials for each row execute function touch();
alter table stream_credentials enable row level security;
create policy own on stream_credentials for select to authenticated using (user_id=auth.uid());

create table stream_metrics (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, session_id uuid not null, foreign key (session_id,user_id) references stream_sessions(id,user_id) on delete cascade, bitrate_kbps int, rtt_ms real, packet_loss real, unique (id,user_id));
create index on stream_metrics (user_id, created_at desc);
create trigger touch before update on stream_metrics for each row execute function touch();
alter table stream_metrics enable row level security;
create policy own on stream_metrics for select to authenticated using (user_id=auth.uid());

create table stream_events (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, session_id uuid not null, foreign key (session_id,user_id) references stream_sessions(id,user_id) on delete cascade, type text not null, detail jsonb, unique (id,user_id));
create index on stream_events (user_id, created_at desc);
create trigger touch before update on stream_events for each row execute function touch();
alter table stream_events enable row level security;
create policy own on stream_events for select to authenticated using (user_id=auth.uid());

create table obs_connections (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, device_id uuid not null, foreign key (device_id,user_id) references devices(id,user_id) on delete cascade, connected_at timestamptz, disconnected_at timestamptz, unique (id,user_id));
create index on obs_connections (user_id, created_at desc);
create trigger touch before update on obs_connections for each row execute function touch();
alter table obs_connections enable row level security;
create policy own on obs_connections for select to authenticated using (user_id=auth.uid());

create table overlays (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, name text not null, settings jsonb not null default '{}', token_hash text not null unique, unique (id,user_id));
create index on overlays (user_id, created_at desc);
create trigger touch before update on overlays for each row execute function touch();
alter table overlays enable row level security;
create policy own on overlays for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

create table audit_logs (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), user_id uuid not null references auth.users on delete cascade, action text not null, detail jsonb, unique (id,user_id));
create index on audit_logs (user_id, created_at desc);
create trigger touch before update on audit_logs for each row execute function touch();
alter table audit_logs enable row level security;
create policy own on audit_logs for select to authenticated using (user_id=auth.uid());

-- Verifier tidak boleh dibaca klien
revoke select on stream_credentials from anon, authenticated;
grant select (id,user_id,session_id,expires_at,revoked_at,created_at) on stream_credentials to authenticated;
revoke select on overlays from anon, authenticated;
grant select (id,user_id,name,settings,created_at,updated_at) on overlays to authenticated;

-- Retensi 30 hari; jadwalkan dengan pg_cron
create function purge_metrics() returns void language sql as $$ delete from stream_metrics where created_at < now() - interval '30 days' $$;
revoke execute on function purge_metrics() from public, anon, authenticated;
