create table agent_state (user_id uuid primary key references auth.users on delete cascade, state jsonb not null, seen_at timestamptz not null default now());
create table obs_commands (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, command jsonb not null, created_at timestamptz not null default now(), taken_at timestamptz);
create index on obs_commands (user_id, created_at) where taken_at is null;
alter table agent_state enable row level security;
alter table obs_commands enable row level security;
create policy own on agent_state for select to authenticated using (user_id=auth.uid());
create policy own_read on obs_commands for select to authenticated using (user_id=auth.uid());
create policy own_add on obs_commands for insert to authenticated with check (user_id=auth.uid());
