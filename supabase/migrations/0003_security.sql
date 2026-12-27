create table rate_limits (key text primary key, window_start timestamptz not null default now(), hits int not null default 1);
alter table rate_limits enable row level security;

create function take(k text, max_hits int) returns boolean language sql security definer set search_path = public as $$
  insert into rate_limits as r (key) values (k)
  on conflict (key) do update set
    hits = case when r.window_start < now() - interval '1 minute' then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - interval '1 minute' then now() else r.window_start end
  returning hits <= max_hits
$$;
create function api_ok() returns boolean language sql security definer set search_path = public as $$ select take('api:' || auth.uid(), 60) $$;
create function login_ok(ip text) returns boolean language sql security definer set search_path = public as $$ select take('login:' || ip, 5) $$;
revoke execute on function take(text,int), api_ok(), login_ok(text) from public, anon, authenticated;
grant execute on function api_ok() to authenticated;
grant execute on function login_ok(text) to service_role;

-- Audit: hanya aksi dan id, tanpa rahasia
create function audit() returns trigger language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if tg_op = 'DELETE' then r := old; else r := new; end if;
  if exists (select 1 from auth.users where id = r.user_id) then
    insert into audit_logs (user_id, action, detail) values (r.user_id, lower(tg_op) || ':' || tg_table_name, jsonb_build_object('id', r.id));
  end if;
  return null;
end $$;
do $$ declare t text; begin
  foreach t in array array['devices','stream_profiles','stream_sessions','stream_credentials','overlays','obs_commands'] loop
    execute format('create trigger audit after insert or update or delete on %I for each row execute function audit()', t);
  end loop;
end $$;
