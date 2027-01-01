-- Issue #22: operator onboarding / brand setup (screen 07).
-- One operator (auth user) owns one site. Slug + logo rules mirror
-- lib/site.ts; keep the reserved list and limits in sync.
-- Idempotent where possible: safe to re-run.

create table if not exists public.operators (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  operator_id uuid not null unique
    references public.operators (id) on delete cascade,
  company_name text not null
    check (char_length(btrim(company_name)) between 1 and 120),
  slug text not null unique check (
    char_length(slug) between 3 and 40
    and slug ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?$'
    and slug not in (
      'about', 'account', 'admin', 'api', 'app', 'assets', 'auth',
      'billing', 'blog', 'book', 'booking', 'cdn', 'checkout',
      'dashboard', 'dev', 'en', 'es', 'ftp', 'help', 'internal',
      'login', 'mail', 'operator', 'operators', 'payments', 'pricing',
      'pt', 'settings', 'signin', 'signup', 'site', 'sites', 'staging',
      'static', 'studio', 'support', 'test', 'transferbase', 'www'
    )
  ),
  brand_color text not null default '#0B6FC2'
    check (brand_color ~ '^#[0-9A-Fa-f]{6}$'),
  logo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists sites_set_updated_at on public.sites;
create trigger sites_set_updated_at
  before update on public.sites
  for each row execute function public.set_updated_at();

alter table public.operators enable row level security;
alter table public.sites enable row level security;

grant select, insert, update on public.operators to authenticated;
grant select, insert, update on public.sites to authenticated;

-- Operators: an auth user can only see/create/update their own row.
drop policy if exists "operators_select_own" on public.operators;
create policy "operators_select_own" on public.operators
  for select to authenticated using (id = auth.uid());

drop policy if exists "operators_insert_own" on public.operators;
create policy "operators_insert_own" on public.operators
  for insert to authenticated with check (id = auth.uid());

drop policy if exists "operators_update_own" on public.operators;
create policy "operators_update_own" on public.operators
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Sites: owner-only read/write. Public traveller pages will read sites
-- through a later, deliberately scoped policy/view (not in this slice).
drop policy if exists "sites_select_own" on public.sites;
create policy "sites_select_own" on public.sites
  for select to authenticated using (operator_id = auth.uid());

drop policy if exists "sites_insert_own" on public.sites;
create policy "sites_insert_own" on public.sites
  for insert to authenticated with check (operator_id = auth.uid());

drop policy if exists "sites_update_own" on public.sites;
create policy "sites_update_own" on public.sites
  for update to authenticated
  using (operator_id = auth.uid()) with check (operator_id = auth.uid());

-- Logo storage: public bucket (logos render on public operator pages),
-- 2 MB raster images only, writes restricted to the owner's folder
-- operator-logos/{auth.uid()}/logo.<ext>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'operator-logos',
  'operator-logos',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "operator_logos_public_read" on storage.objects;
create policy "operator_logos_public_read" on storage.objects
  for select to public
  using (bucket_id = 'operator-logos');

drop policy if exists "operator_logos_insert_own" on storage.objects;
create policy "operator_logos_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'operator-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "operator_logos_update_own" on storage.objects;
create policy "operator_logos_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'operator-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'operator-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "operator_logos_delete_own" on storage.objects;
create policy "operator_logos_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'operator-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
