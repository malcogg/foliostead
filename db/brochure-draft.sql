-- Tenant drafts for signed-in brochure create. Safe to run again.
-- Public Active Life / A1A / Lake Shore rows stay clerk_user_id null.

alter table agent add column if not exists clerk_user_id text;

create unique index if not exists agent_clerk_user_id_key
  on agent (clerk_user_id)
  where clerk_user_id is not null;

alter table brochure add column if not exists status text;
alter table brochure add column if not exists city text;
alter table brochure add column if not exists source_kind text;
alter table brochure add column if not exists source_url text;
alter table brochure add column if not exists rights_confirmed boolean;
alter table brochure add column if not exists facts jsonb;
alter table brochure add column if not exists photos jsonb;
alter table brochure add column if not exists brand jsonb;
alter table brochure add column if not exists style jsonb;
alter table brochure add column if not exists updated_at timestamptz;

update brochure
set status = 'live'
where status is null
  and kind in ('a1a3d', 'ls3d');

update brochure
set status = 'draft'
where status is null;

update brochure
set city = ''
where city is null;

update brochure
set source_kind = 'sample'
where source_kind is null
  and clerk_user_id is null;

update brochure
set rights_confirmed = false
where rights_confirmed is null;

update brochure
set facts = '{}'::jsonb
where facts is null;

update brochure
set photos = '[]'::jsonb
where photos is null;

update brochure
set brand = '{}'::jsonb
where brand is null;

update brochure
set style = '{}'::jsonb
where style is null;

update brochure
set updated_at = created_at
where updated_at is null;

alter table brochure alter column status set default 'draft';
alter table brochure alter column city set default '';
alter table brochure alter column rights_confirmed set default false;
alter table brochure alter column facts set default '{}'::jsonb;
alter table brochure alter column photos set default '[]'::jsonb;
alter table brochure alter column brand set default '{}'::jsonb;
alter table brochure alter column style set default '{}'::jsonb;
alter table brochure alter column updated_at set default now();

alter table brochure alter column status set not null;
alter table brochure alter column city set not null;
alter table brochure alter column rights_confirmed set not null;
alter table brochure alter column facts set not null;
alter table brochure alter column photos set not null;
alter table brochure alter column brand set not null;
alter table brochure alter column style set not null;
alter table brochure alter column updated_at set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'brochure_status_check'
  ) then
    alter table brochure
      add constraint brochure_status_check
      check (status in ('draft', 'live', 'archived'));
  end if;
end $$;

create index if not exists brochure_owner_updated_idx
  on brochure (clerk_user_id, updated_at desc);
