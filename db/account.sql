-- Brand kit and settings for a signed-in Clerk user. Safe to run again.
-- Does not change company, agent, brochure, share, lead, or credit tables.
-- Public Active Life rows stay clerk_user_id null.

create table if not exists account_profile (
  clerk_user_id text primary key,
  company_name text not null default '',
  contact_name text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  industry text not null default '',
  timezone text not null default 'America/New_York',
  custom_domain text not null default '',
  color_paper text not null default '#F6F5F1',
  color_ink text not null default '#0C0D0F',
  color_accent text not null default '#FF5A1F',
  color_muted text not null default '#6B6E73',
  lock_brand boolean not null default true,
  agents_edit_contact boolean not null default true,
  notify jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
