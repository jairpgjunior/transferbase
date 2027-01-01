-- Approved by Jair 1 Jan 2027: roles, public site, draft, routes, departures.
alter table public.sites add column if not exists status text not null default 'draft' check (status in ('draft','published'));
alter table public.sites add column if not exists headline text check (char_length(headline) <= 140);
alter table public.sites add column if not exists description text check (char_length(description) <= 600);
alter table public.sites add column if not exists hero_image_url text;
alter table public.sites add column if not exists draft_token uuid not null default gen_random_uuid();
create unique index if not exists sites_draft_token_key on public.sites(draft_token);

create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('operator','driver','traveller')),
  operator_id uuid references public.operators(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);
create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?$'),
  origin text not null, destination text not null,
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'EUR' check (char_length(currency)=3),
  duration_minutes integer check (duration_minutes > 0),
  pickup_window_minutes integer not null default 20 check (pickup_window_minutes between 5 and 240),
  legs jsonb not null default '[]'::jsonb,
  pickup_points jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(site_id, slug)
);
create table if not exists public.departures (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes(id) on delete cascade,
  starts_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  booked_count integer not null default 0 check (booked_count >= 0 and booked_count <= capacity),
  waitlist_enabled boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  departure_id uuid not null references public.departures(id) on delete cascade,
  email text not null check (position('@' in email) > 1),
  created_at timestamptz not null default now(),
  unique(departure_id, email)
);
alter table public.user_roles enable row level security;
alter table public.routes enable row level security;
alter table public.departures enable row level security;
alter table public.waitlist_entries enable row level security;
grant select, insert, update, delete on public.user_roles, public.routes, public.departures to authenticated;
grant select on public.sites, public.routes, public.departures to anon;
grant insert on public.waitlist_entries to anon, authenticated;

drop policy if exists sites_public_published on public.sites;
create policy sites_public_published on public.sites for select to anon, authenticated using (status='published');
drop policy if exists user_roles_select_own on public.user_roles;
create policy user_roles_select_own on public.user_roles for select to authenticated using (user_id=auth.uid());
drop policy if exists user_roles_insert_self on public.user_roles;
create policy user_roles_insert_self on public.user_roles for insert to authenticated with check (user_id=auth.uid() and role in ('operator','traveller'));
drop policy if exists routes_public_published on public.routes;
create policy routes_public_published on public.routes for select to anon, authenticated using (status='published' and exists(select 1 from public.sites s where s.id=site_id and s.status='published'));
drop policy if exists routes_owner_all on public.routes;
create policy routes_owner_all on public.routes for all to authenticated using (exists(select 1 from public.sites s where s.id=site_id and s.operator_id=auth.uid())) with check (exists(select 1 from public.sites s where s.id=site_id and s.operator_id=auth.uid()));
drop policy if exists departures_public on public.departures;
create policy departures_public on public.departures for select to anon, authenticated using (exists(select 1 from public.routes r join public.sites s on s.id=r.site_id where r.id=route_id and r.status='published' and s.status='published'));
drop policy if exists departures_owner_all on public.departures;
create policy departures_owner_all on public.departures for all to authenticated using (exists(select 1 from public.routes r join public.sites s on s.id=r.site_id where r.id=route_id and s.operator_id=auth.uid())) with check (exists(select 1 from public.routes r join public.sites s on s.id=r.site_id where r.id=route_id and s.operator_id=auth.uid()));
drop policy if exists waitlist_insert_public on public.waitlist_entries;
create policy waitlist_insert_public on public.waitlist_entries for insert to anon, authenticated with check (exists(select 1 from public.departures d where d.id=departure_id and d.waitlist_enabled));

create or replace function public.get_draft_site(p_slug text, p_token uuid)
returns jsonb language sql security definer set search_path=public stable as $$
  select jsonb_build_object('site', to_jsonb(s)-'draft_token',
    'routes', coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at) from public.routes r where r.site_id=s.id),'[]'::jsonb))
  from public.sites s where s.slug=p_slug and s.draft_token=p_token;
$$;
revoke all on function public.get_draft_site(text,uuid) from public;
grant execute on function public.get_draft_site(text,uuid) to anon, authenticated;

create or replace function public.grant_operator_role() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.user_roles(user_id,role,operator_id) values(new.id,'operator',new.id) on conflict do nothing; return new; end; $$;
drop trigger if exists operators_grant_role on public.operators;
create trigger operators_grant_role after insert on public.operators for each row execute function public.grant_operator_role();
insert into public.user_roles(user_id,role,operator_id) select id,'operator',id from public.operators on conflict do nothing;
