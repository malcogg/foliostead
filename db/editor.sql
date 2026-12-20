-- Editor page document for a signed-in brochure. Safe to run again.
-- Public Active Life / A1A / Lake Shore rows stay clerk_user_id null.

alter table brochure add column if not exists pages jsonb;

update brochure
set pages = '[]'::jsonb
where pages is null;

alter table brochure alter column pages set default '[]'::jsonb;
alter table brochure alter column pages set not null;
