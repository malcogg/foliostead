-- Link dashboard rows to a Clerk user. Safe to run again.
-- Existing Active Life / A1A / Lake Shore rows stay clerk_user_id null
-- so public /b/[slug], /api/leads, and /api/brochure-send keep working.

alter table company add column if not exists clerk_user_id text;
alter table brochure add column if not exists clerk_user_id text;
alter table lead add column if not exists clerk_user_id text;

create unique index if not exists company_clerk_user_id_key
  on company (clerk_user_id)
  where clerk_user_id is not null;

create index if not exists brochure_clerk_user_id_idx
  on brochure (clerk_user_id);

create index if not exists lead_clerk_user_id_idx
  on lead (clerk_user_id);
