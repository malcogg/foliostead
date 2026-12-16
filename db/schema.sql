-- Foliostead live books. Run once in the Neon SQL editor.
-- Safe to run again: existing rows are left as they are.

create extension if not exists pgcrypto;

create table if not exists company (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists agent (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references company (id),
  name text not null,
  email text not null,
  phone text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists brochure (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references company (id),
  agent_id uuid not null references agent (id),
  kind text not null unique,
  street_address text not null,
  price text not null,
  created_at timestamptz not null default now()
);

create table if not exists share (
  id uuid primary key default gen_random_uuid(),
  brochure_id uuid not null references brochure (id),
  to_email text not null,
  page_url text not null,
  street_address text not null,
  price text,
  agent_name text not null,
  status text not null check (status in ('saved', 'sent', 'failed')),
  provider_message_id text,
  created_at timestamptz not null default now()
);

create table if not exists lead (
  id uuid primary key default gen_random_uuid(),
  brochure_id uuid not null references brochure (id),
  kind text not null check (kind in ('info', 'showing')),
  name text not null,
  email text not null,
  phone text not null,
  showing text,
  status text not null check (status in ('saved', 'sent', 'failed')),
  provider_message_id text,
  created_at timestamptz not null default now()
);

create table if not exists email_quota (
  day date primary key,
  sent int not null default 0,
  deferred int not null default 0
);

create table if not exists send_ip (
  ip_hash text not null,
  sent_at timestamptz not null default now()
);

create index if not exists send_ip_hash_time on send_ip (ip_hash, sent_at);

insert into company (id, name)
values ('11111111-1111-4111-8111-111111111111', 'Active Life Properties, LLC')
on conflict (id) do nothing;

insert into agent (id, company_id, name, email, phone, slug)
values
  (
    '22222222-2222-4222-8222-222222222222',
    '11111111-1111-4111-8111-111111111111',
    'Matthew Pfohl',
    'mpfohl@activelifeproperties.com',
    '561.529.0054',
    'matthew-pfohl'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    '11111111-1111-4111-8111-111111111111',
    'Danny O''Connell',
    'doconnell@activelifeproperties.com',
    '561.635.7877',
    'danny-oconnell'
  )
on conflict (id) do nothing;

insert into brochure (id, company_id, agent_id, kind, street_address, price)
values
  (
    '44444444-4444-4444-8444-444444444444',
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    'a1a3d',
    '1660 S Highway A1A #122',
    '$1,435,000'
  ),
  (
    '55555555-5555-4555-8555-555555555555',
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    'ls3d',
    '220 Lake Shore DR #1008',
    '$1,895,000'
  )
on conflict (id) do nothing;
