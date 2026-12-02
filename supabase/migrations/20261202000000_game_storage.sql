create extension if not exists pgcrypto;

create table if not exists public.cases (
  id text primary key,
  slug text not null unique,
  case_number text not null unique,
  title text not null,
  subtitle text not null default '',
  content_version integer not null default 1 check (content_version > 0),
  status text not null default 'draft' check (status in ('draft', 'playable', 'archived')),
  metadata jsonb not null default '{}'::jsonb,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.case_sessions (
  id uuid primary key default gen_random_uuid(),
  case_id text not null references public.cases(id) on update cascade on delete restrict,
  user_id uuid references auth.users(id) on delete set null,
  session_token_hash text not null,
  status text not null default 'active' check (status in ('active', 'completed', 'abandoned')),
  state jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint case_sessions_token_or_user check (user_id is not null or session_token_hash <> '')
);

create index if not exists case_sessions_user_case_recent_idx
  on public.case_sessions (user_id, case_id, updated_at desc);
create index if not exists case_sessions_case_recent_idx
  on public.case_sessions (case_id, updated_at desc);
create index if not exists case_sessions_state_gin_idx
  on public.case_sessions using gin (state);

create table if not exists public.case_reports (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.case_sessions(id) on delete cascade,
  ending text not null,
  score integer not null default 0 check (score >= 0),
  payload jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.case_assets (
  id uuid primary key default gen_random_uuid(),
  case_id text not null references public.cases(id) on update cascade on delete cascade,
  storage_path text not null unique,
  public_url text not null,
  content_type text not null,
  byte_size bigint not null default 0 check (byte_size >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists case_reports_session_recent_idx
  on public.case_reports (session_id, submitted_at desc);
create index if not exists case_reports_ending_recent_idx
  on public.case_reports (ending, submitted_at desc);
create index if not exists case_assets_case_idx
  on public.case_assets (case_id, storage_path);

alter table public.cases enable row level security;
alter table public.case_sessions enable row level security;
alter table public.case_reports enable row level security;
alter table public.case_assets enable row level security;

revoke all on public.cases, public.case_sessions, public.case_reports, public.case_assets from anon, authenticated;
grant select, update on public.cases to service_role;
grant select, insert, update on public.case_sessions to service_role;
grant select, insert on public.case_reports to service_role;
grant select, insert, update, delete on public.case_assets to service_role;

alter table public.cases add column if not exists content jsonb not null default '{}'::jsonb;

insert into public.cases (id, slug, case_number, title, subtitle, content_version, status, metadata)
values (
  'cake-001',
  'case-001',
  'CASE #001',
  'THE CAKE INCIDENT',
  'Chiếc bánh kem 350.000 VNĐ biến mất khỏi tủ lạnh công ty.',
  1,
  'playable',
  '{"value":"350.000 VNĐ","contentSource":"frontend/src/features/cases/case-001/game.ts"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug,
  case_number = excluded.case_number,
  title = excluded.title,
  subtitle = excluded.subtitle,
  content_version = excluded.content_version,
  status = excluded.status,
  metadata = excluded.metadata,
  updated_at = now();
