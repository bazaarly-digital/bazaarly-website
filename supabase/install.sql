-- ════════════════════════════════════════════════════════════════════
-- Bazaarly admin panel — complete database setup (up to update 0002)
--
-- GENERATED FILE — do not edit by hand. Change or add files in
-- supabase/migrations/ and run:  node scripts/build-db-install.mjs
--
-- New database:  paste this whole file into Supabase → SQL Editor → Run.
-- Existing one:  also safe; it adds only what is missing.
-- Check after:   select * from public.bazaarly_schema_versions order by version;
-- ════════════════════════════════════════════════════════════════════

-- ┌──────────────────────────────────────────────────────────────────
-- │ 0001_baseline.sql
-- └──────────────────────────────────────────────────────────────────
-- ════════════════════════════════════════════════════════════════════
-- 0001 — Bazaarly admin panel: team, activity log, website content,
--        enquiries
--
-- This is Bazaarly's own database (not a shop's). It holds the website
-- content, the enquiries from the website, and later the clients control
-- centre and other Bazaarly tools. Each tool keeps its tables under its
-- own prefix: web_* (website), enquiries, and later clients_* etc.
--
-- Who can do what (row level security):
--   visitors (anon)   read the website content that is switched on; nothing else
--   team members      read and change everything their role allows
--   the server        saves new enquiries (service role, after checks)
-- Safe to run more than once.
-- ════════════════════════════════════════════════════════════════════

begin;

-- ── Database update tracking ───────────────────────────────────────
create table if not exists public.bazaarly_schema_versions (
  version    text primary key,
  name       text not null,
  applied_at timestamptz not null default now(),
  applied_by text not null default current_user
);
alter table public.bazaarly_schema_versions enable row level security;
revoke all on public.bazaarly_schema_versions from anon, authenticated;

-- ── Team: who may log in to the admin panel ────────────────────────
-- A login (auth.users) alone gives no access: the person must also be
-- listed here and active. Roles: owner (everything, manages the team)
-- and staff (day-to-day work; no team or security changes).
create table if not exists public.team_members (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  full_name  text not null default '',
  role       text not null default 'staff' check (role in ('owner', 'staff')),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.team_members enable row level security;

create or replace function public.is_team_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.team_members where user_id = auth.uid() and active)
$$;
create or replace function public.is_team_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.team_members where user_id = auth.uid() and active and role = 'owner')
$$;
revoke all on function public.is_team_member() from public;
revoke all on function public.is_team_owner() from public;
grant execute on function public.is_team_member() to anon, authenticated;
grant execute on function public.is_team_owner() to anon, authenticated;

drop policy if exists team_read on public.team_members;
create policy team_read on public.team_members for select to authenticated
  using (public.is_team_member());
drop policy if exists team_owner_write on public.team_members;
create policy team_owner_write on public.team_members for all to authenticated
  using (public.is_team_owner()) with check (public.is_team_owner());

-- ── Activity log: who changed what, for every tool ─────────────────
create table if not exists public.activity_log (
  id        bigint generated always as identity primary key,
  at        timestamptz not null default now(),
  user_id   uuid,
  user_email text,
  action    text not null,          -- insert / update / delete
  entity    text not null,          -- table name
  entity_id text,
  summary   text
);
alter table public.activity_log enable row level security;
drop policy if exists activity_read on public.activity_log;
create policy activity_read on public.activity_log for select to authenticated
  using (public.is_team_member());
-- nobody writes it directly; only the trigger below does
revoke insert, update, delete on public.activity_log from anon, authenticated;

create or replace function public.log_activity() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  r record := case when tg_op = 'DELETE' then old else new end;
  j jsonb := to_jsonb(r);
begin
  insert into public.activity_log (user_id, user_email, action, entity, entity_id, summary)
  values (
    auth.uid(),
    (select email from public.team_members where user_id = auth.uid()),
    lower(tg_op), tg_table_name,
    coalesce(j->>'id', j->>'key'),
    left(coalesce(j->>'name', j->>'title', j->>'question', j->>'key', j->>'caption', j->>'shop_name', ''), 120)
  );
  return null;
end $$;
revoke all on function public.log_activity() from public;

-- keeps updated_at / updated_by right on every change
create or replace function public.touch_row() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

-- ── Website: settings (contact details, texts) ─────────────────────
-- Everything here is shown on the public website. Never store secrets here.
create table if not exists public.web_settings (
  key        text primary key check (key ~ '^[a-z0-9_]+$'),
  value      text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid
);

-- ── Website: service groups and services ───────────────────────────
create table if not exists public.web_service_groups (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  tagline    text not null default '',
  team       text not null default 'technology' check (team in ('marketing', 'technology')),
  colour     text not null default '#6b1230' check (colour ~* '^#[0-9a-f]{6}$'),
  icon       text not null default 'store',
  sort       integer not null default 0,
  visible    boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create table if not exists public.web_services (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references public.web_service_groups (id) on delete cascade,
  name        text not null,
  description text not null default '',
  price_from  integer check (price_from is null or price_from >= 0),   -- rupees; empty = "Price after a free visit"
  price_note  text not null default '',                                -- e.g. "one-time", "/ month"
  coming_soon boolean not null default false,
  sort        integer not null default 0,
  visible     boolean not null default true,
  updated_at  timestamptz not null default now(),
  updated_by  uuid
);
create index if not exists web_services_group_idx on public.web_services (group_id, sort);

-- ── Website: packages ──────────────────────────────────────────────
create table if not exists public.web_packages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  subtitle    text not null default '',
  kind        text not null default 'one_time' check (kind in ('one_time', 'monthly')),
  price       integer check (price is null or price >= 0),         -- normal price (shown struck through when there is an offer)
  offer_price integer check (offer_price is null or offer_price >= 0),
  show_price  boolean not null default false,                      -- decision 19: packages say "Get a free quote"
  features    text[] not null default '{}',
  highlight   boolean not null default false,
  sort        integer not null default 0,
  visible     boolean not null default true,
  updated_at  timestamptz not null default now(),
  updated_by  uuid
);

-- ── Website: questions and answers ─────────────────────────────────
create table if not exists public.web_faqs (
  id         uuid primary key default gen_random_uuid(),
  question   text not null,
  answer     text not null,
  sort       integer not null default 0,
  visible    boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

-- ── Website: photos of our work ────────────────────────────────────
create table if not exists public.web_photos (
  id         uuid primary key default gen_random_uuid(),
  image_url  text not null check (image_url ~* '^https://'),
  caption    text not null default '',
  shop_name  text not null default '',
  link_url   text not null default '' check (link_url = '' or link_url ~* '^https://'),
  sort       integer not null default 0,
  visible    boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

-- ── Enquiries from the website ─────────────────────────────────────
create table if not exists public.enquiries (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 1 and 100),
  phone      text not null check (phone ~ '^\+91[6-9][0-9]{9}$'),
  shop_name  text not null default '' check (char_length(shop_name) <= 120),
  area       text not null default '' check (char_length(area) <= 120),
  shop_type  text not null default '' check (char_length(shop_type) <= 60),
  need       text not null default '' check (char_length(need) <= 80),
  message    text not null default '' check (char_length(message) <= 2000),
  source     text not null default 'website',
  status     text not null default 'new' check (status in ('new', 'called', 'won', 'lost')),
  notes      text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create index if not exists enquiries_status_idx on public.enquiries (status, created_at desc);
create index if not exists enquiries_phone_idx on public.enquiries (phone, created_at desc);

-- ── Row level security for website tables and enquiries ────────────
do $$
declare t text;
begin
  foreach t in array array['web_settings','web_service_groups','web_services','web_packages','web_faqs','web_photos','enquiries'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_row()', t || '_touch', t);
    execute format('drop trigger if exists %I on public.%I', t || '_log', t);
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function public.log_activity()', t || '_log', t);
  end loop;

  -- visitors: website content that is switched on
  foreach t in array array['web_service_groups','web_services','web_packages','web_faqs','web_photos'] loop
    execute format('drop policy if exists public_read on public.%I', t);
    execute format('create policy public_read on public.%I for select to anon, authenticated using (visible)', t);
  end loop;
  execute 'drop policy if exists public_read on public.web_settings';
  execute 'create policy public_read on public.web_settings for select to anon, authenticated using (true)';

  -- team: change website content
  foreach t in array array['web_settings','web_service_groups','web_services','web_packages','web_faqs','web_photos'] loop
    execute format('drop policy if exists team_all on public.%I', t);
    execute format('create policy team_all on public.%I for all to authenticated using (public.is_team_member()) with check (public.is_team_member())', t);
  end loop;
end $$;

-- a visible service in a hidden group must not show either
drop policy if exists public_read on public.web_services;
create policy public_read on public.web_services for select to anon, authenticated
  using (visible and exists (select 1 from public.web_service_groups g where g.id = group_id and g.visible));

-- enquiries: never visible to visitors; team reads and updates; only the owner deletes
drop policy if exists team_read on public.enquiries;
create policy team_read on public.enquiries for select to authenticated using (public.is_team_member());
drop policy if exists team_update on public.enquiries;
create policy team_update on public.enquiries for update to authenticated
  using (public.is_team_member()) with check (public.is_team_member());
drop policy if exists owner_delete on public.enquiries;
create policy owner_delete on public.enquiries for delete to authenticated using (public.is_team_owner());
revoke insert on public.enquiries from anon, authenticated;   -- new enquiries come only through the website's server

-- How many rows each website section has, hidden ones included. The website
-- uses its starting content for a section only while that section has never
-- been saved (count 0); visitors learn nothing but these numbers.
create or replace function public.web_section_counts() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'web_service_groups', (select count(*) from public.web_service_groups),
    'web_services',       (select count(*) from public.web_services),
    'web_packages',       (select count(*) from public.web_packages),
    'web_faqs',           (select count(*) from public.web_faqs),
    'web_photos',         (select count(*) from public.web_photos))
$$;
revoke all on function public.web_section_counts() from public;
grant execute on function public.web_section_counts() to anon, authenticated;

insert into public.bazaarly_schema_versions (version, name)
values ('0001', 'Team, activity log, website content, enquiries')
on conflict (version) do nothing;

commit;

-- tell the API layer about the new tables (Supabase also does this by itself)
notify pgrst, 'reload schema';

-- ┌──────────────────────────────────────────────────────────────────
-- │ 0002_service_pages.sql
-- └──────────────────────────────────────────────────────────────────
-- ════════════════════════════════════════════════════════════════════
-- 0002 — Detail pages for services
--
-- Any service can have its own page on the website (/services/<address>),
-- switched on in the admin panel. The online store is the first one.
-- Visitors see a page only when the service, its group and the page are
-- all switched on (the existing web_services read rule covers the row).
-- Safe to run more than once.
-- ════════════════════════════════════════════════════════════════════

begin;

alter table public.web_services
  add column if not exists slug          text,                         -- page address: /services/<slug>
  add column if not exists badge         text not null default '',     -- small label on the card, e.g. "New"
  add column if not exists page_on       boolean not null default false,
  add column if not exists page_heading  text not null default '',
  add column if not exists page_intro    text not null default '',
  add column if not exists page_features text not null default '',     -- "Title | text" per line
  add column if not exists page_steps    text not null default '',     -- "Title | text" per line
  add column if not exists page_fine     text not null default '',     -- small print under the price
  add column if not exists demo_url      text not null default '';

do $$ begin
  alter table public.web_services add constraint web_services_slug_format
    check (slug is null or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
exception when duplicate_object then null; end $$;

create unique index if not exists web_services_slug_key on public.web_services (slug) where slug is not null;

do $$ begin
  alter table public.web_services add constraint web_services_page_needs_slug
    check (not page_on or slug is not null);
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.web_services add constraint web_services_demo_https
    check (demo_url = '' or demo_url ~* '^https://');
exception when duplicate_object then null; end $$;

insert into public.bazaarly_schema_versions (version, name)
values ('0002', 'Detail pages for services')
on conflict (version) do nothing;

commit;

notify pgrst, 'reload schema';

-- Done. Database updates applied:
select version, name, applied_at from public.bazaarly_schema_versions order by version;
