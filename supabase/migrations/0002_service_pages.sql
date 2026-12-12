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
