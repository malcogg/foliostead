-- Credit balances for Clerk users. Run once in the Neon SQL editor.
-- Safe to run again. Does not change company, agent, brochure, share, lead, email_quota, or send_ip.

create extension if not exists pgcrypto;

create table if not exists credit_balance (
  clerk_user_id text primary key,
  credits int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists credit_ledger (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  stripe_session_id text not null unique,
  pack_usd int not null,
  credits int not null,
  created_at timestamptz not null default now()
);

create index if not exists credit_ledger_user_idx on credit_ledger (clerk_user_id);
