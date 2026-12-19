-- Dashboard analytics, 3D jobs, and notification read state.
-- Safe to run again. Does not change public Active Life sample rows.

create extension if not exists pgcrypto;

create table if not exists view_event (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  brochure_id uuid not null references brochure (id),
  kind text not null check (kind in ('view', 'share', 'pdf', 'chapter', 'feature')),
  chapter text,
  feature text,
  source text,
  device text,
  duration_ms int,
  created_at timestamptz not null default now()
);

create index if not exists view_event_owner_time_idx
  on view_event (clerk_user_id, created_at desc);

create index if not exists view_event_brochure_idx
  on view_event (brochure_id, created_at desc);

create table if not exists addon_job (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  brochure_id uuid references brochure (id),
  space text not null,
  step text not null,
  status text not null check (status in ('waiting', 'running', 'ready', 'reshoot', 'live')),
  notes text not null default '',
  cost_credits int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists addon_job_owner_updated_idx
  on addon_job (clerk_user_id, updated_at desc);

create table if not exists notification_read (
  clerk_user_id text not null,
  notice_key text not null,
  read_at timestamptz not null default now(),
  primary key (clerk_user_id, notice_key)
);
