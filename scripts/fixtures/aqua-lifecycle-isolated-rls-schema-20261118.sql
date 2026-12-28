-- Standalone, disposable PostgreSQL 17 fixture.
-- Copies the actual owner chain and exact owner_all batch RLS predicate
-- from supabase/migrations/202607220001_livestock_batches.sql.
-- This is NOT a Production connection or a mock in-memory database.
create role authenticated nologin;
create role anon nologin;
create schema auth;
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create type public.aquarium_life_stage as enum ('unknown','juvenile','adult');
create type public.aquarium_reproductive_state as enum ('unknown','normal','not_applicable');
create table public.aquariums (
  id uuid primary key,
  owner_id uuid not null,
  deleted_at timestamptz
);
create table public.aquarium_species (
  id uuid primary key,
  aquarium_id uuid not null references public.aquariums(id),
  quantity integer not null check (quantity>0),
  deleted_at timestamptz
);
create table public.aquarium_species_batches (
  id uuid primary key,
  aquarium_species_id uuid not null references public.aquarium_species(id) on delete cascade,
  quantity integer not null check (quantity>0),
  entry_date date not null,
  life_stage public.aquarium_life_stage not null default 'unknown',
  reproductive_state public.aquarium_reproductive_state not null default 'unknown',
  state_updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  version integer not null default 1 check(version>0)
);
alter table public.aquariums enable row level security;
alter table public.aquarium_species enable row level security;
alter table public.aquarium_species_batches enable row level security;
create policy aquariums_owner on public.aquariums for all to authenticated
  using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy aquarium_species_owner on public.aquarium_species for all to authenticated
  using(exists(select 1 from public.aquariums a
      where a.id=aquarium_id and a.owner_id=auth.uid() and a.deleted_at is null))
  with check(exists(select 1 from public.aquariums a
      where a.id=aquarium_id and a.owner_id=auth.uid() and a.deleted_at is null));
-- Original project policy, copied without loosening:
create policy aquarium_species_batches_owner_all
on public.aquarium_species_batches
for all
using (
  exists (
    select 1
    from public.aquarium_species s
    join public.aquariums a on a.id = s.aquarium_id
    where s.id = aquarium_species_id
      and s.deleted_at is null
      and a.deleted_at is null
      and a.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.aquarium_species s
    join public.aquariums a on a.id = s.aquarium_id
    where s.id = aquarium_species_id
      and s.deleted_at is null
      and a.deleted_at is null
      and a.owner_id = auth.uid()
  )
);
grant usage on schema public,auth to authenticated,anon;
grant execute on function auth.uid() to authenticated,anon;
grant select,insert,update,delete on public.aquariums,
  public.aquarium_species,public.aquarium_species_batches to authenticated;
grant select on public.aquarium_species_batches to anon;
-- Two separate user-owned tanks and legacy data (pre-migration).
insert into public.aquariums(id,owner_id) values
 ('10000000-0000-0000-0000-000000000001','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
 ('20000000-0000-0000-0000-000000000002','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
insert into public.aquarium_species(id,aquarium_id,quantity) values
 ('11000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001',8),
 ('22000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000002',3);
insert into public.aquarium_species_batches
  (id,aquarium_species_id,quantity,entry_date,life_stage) values
 ('11100000-0000-0000-0000-000000000001','11000000-0000-0000-0000-000000000001',5,'2026-01-01','adult'),
 ('22200000-0000-0000-0000-000000000002','22000000-0000-0000-0000-000000000002',3,'2026-01-01','unknown');
