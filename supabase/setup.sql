-- OGAI Collection: database setup for the dashboard.
-- Run once in Supabase: SQL Editor -> New query -> paste all of this -> Run.
--
-- After running it:
--   1. Authentication -> Users -> "Add user" -> her email + a password (tick "Auto confirm").
--   2. Run the last line at the bottom, with her email, so she becomes an admin.
--   3. Put the Project URL and the "anon public" key in js/config.js.
--   4. Open admin.html, sign in, tap "Add the starter products".

-- ---------- Admins ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
-- No policies: nobody can read or change this table through the website.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- Explicit table access (works even if the project does not auto-expose new tables)
grant usage on schema public to anon, authenticated;

-- ---------- Products ----------
create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 120),
  category    text not null default 'dresses',
  price       numeric(10, 2) check (price is null or price >= 0),
  description text not null default '',
  details     jsonb not null default '[]'::jsonb,
  images      text[] not null default '{}',
  video       text,
  tag         text not null default '' check (tag in ('', 'new', 'sold')),
  active      boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists products_sort_idx on public.products (sort_order, created_at desc);
-- Safe to re-run: adds the details column to an older products table
alter table public.products add column if not exists details jsonb not null default '[]'::jsonb;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

alter table public.products enable row level security;

drop policy if exists "Visitors see visible products" on public.products;
create policy "Visitors see visible products" on public.products
  for select using (active or public.is_admin());

drop policy if exists "Admins add products" on public.products;
create policy "Admins add products" on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists "Admins edit products" on public.products;
create policy "Admins edit products" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins delete products" on public.products;
create policy "Admins delete products" on public.products
  for delete to authenticated using (public.is_admin());

-- ---------- Store settings (one row) ----------
create table if not exists public.store_settings (
  id          integer primary key default 1 check (id = 1),
  whatsapp    text not null default '',
  instagram   text not null default 'ogai_collection',
  currency    text not null default '$',
  topbar      text not null default '',
  hero_title  text not null default '',
  hero_text   text not null default '',
  about_text  text not null default '',
  updated_at  timestamptz not null default now()
);
insert into public.store_settings (id) values (1) on conflict (id) do nothing;

drop trigger if exists settings_touch on public.store_settings;
create trigger settings_touch before update on public.store_settings
  for each row execute function public.touch_updated_at();

alter table public.store_settings enable row level security;

drop policy if exists "Everyone reads settings" on public.store_settings;
create policy "Everyone reads settings" on public.store_settings
  for select using (true);

drop policy if exists "Admins add settings" on public.store_settings;
create policy "Admins add settings" on public.store_settings
  for insert to authenticated with check (public.is_admin());

drop policy if exists "Admins edit settings" on public.store_settings;
create policy "Admins edit settings" on public.store_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Photo + video storage ----------
-- Public bucket: anyone can VIEW files (needed for the website); only admins upload or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins upload media" on storage.objects;
create policy "Admins upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admins update media" on storage.objects;
create policy "Admins update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admins delete media" on storage.objects;
create policy "Admins delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- ---------- Make her an admin (change the email, then run this line) ----------
-- insert into public.admins (user_id) select id from auth.users where email = 'HER-EMAIL@example.com';

-- ---------- Table access for the website and dashboard (RLS above still decides which rows) ----------
grant select on public.products, public.store_settings to anon, authenticated;
grant insert, update, delete on public.products, public.store_settings to authenticated;
