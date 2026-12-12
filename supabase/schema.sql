-- =============================================================================
-- Schema for the app. Run in Supabase → SQL Editor (safe to re-run).
-- Then run supabase/seed.sql for demo profiles.
--
-- Security model
--   * Every table has RLS on. Signed-in users can only read/write THEIR OWN rows.
--   * The browser never queries tables directly; it calls the Express API.
--   * The API acts as the user (RLS applies) for the user's own data, and uses
--     the service-role key only to read candidate profiles for matching.
--   * Demo/seed profiles have user_id = null, so no user can read them directly.
-- =============================================================================

-- gen_random_uuid() is built into Postgres 13+, no extension needed.

-- Keeps updated_at fresh on every update.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles: one row per user, holds the chosen role.
-- role is validated by the server against the role registry (shared/src/roles),
-- so adding a role needs no change here.
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Role tables. Common contract (the server relies on these columns):
--   id, user_id (null for demo rows), display_name, answers (jsonb), is_demo,
--   created_at, updated_at
-- plus role-specific key columns (from storage.toColumns in the role config).
-- To add a role: copy one of these blocks, rename, adjust the key columns.
-- -----------------------------------------------------------------------------
create table if not exists public.creator_profiles (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid unique references auth.users (id) on delete cascade,
  display_name   text not null,
  answers        jsonb not null default '{}'::jsonb,
  -- key columns
  audience_tier  text,
  content_types  text[] not null default '{}',
  platforms      text[] not null default '{}',
  rate_min       integer,
  rate_max       integer,
  is_demo        boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table if not exists public.business_profiles (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid unique references auth.users (id) on delete cascade,
  display_name   text not null,
  answers        jsonb not null default '{}'::jsonb,
  -- key columns
  industry       text,
  platforms      text[] not null default '{}',
  budget_min     integer,
  budget_max     integer,
  is_demo        boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- GIN indexes so we can pre-filter candidates in SQL later (e.g. platform overlap).
create index if not exists creator_profiles_platforms_idx on public.creator_profiles using gin (platforms);
create index if not exists creator_profiles_content_types_idx on public.creator_profiles using gin (content_types);
create index if not exists business_profiles_platforms_idx on public.business_profiles using gin (platforms);

-- -----------------------------------------------------------------------------
-- matches: AI-ranked candidates for a user. The candidate is polymorphic
-- (candidate_role + candidate_profile_id) so new roles need no schema change.
-- -----------------------------------------------------------------------------
create table if not exists public.matches (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references auth.users (id) on delete cascade,
  candidate_role        text not null,
  candidate_profile_id  uuid not null,
  score                 integer not null check (score between 0 and 100),
  reason                text not null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (user_id, candidate_role, candidate_profile_id)
);
create index if not exists matches_user_score_idx on public.matches (user_id, score desc);

-- -----------------------------------------------------------------------------
-- pitches: AI-drafted partnership pitches for a match.
-- -----------------------------------------------------------------------------
create table if not exists public.pitches (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  match_id    uuid not null references public.matches (id) on delete cascade,
  subject     text not null,
  body        text not null,
  key_points  jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists pitches_match_idx on public.pitches (match_id, created_at desc);

-- updated_at triggers
drop trigger if exists set_updated_at on public.profiles;
create trigger set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at on public.creator_profiles;
create trigger set_updated_at before update on public.creator_profiles
  for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at on public.business_profiles;
create trigger set_updated_at before update on public.business_profiles
  for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at on public.matches;
create trigger set_updated_at before update on public.matches
  for each row execute function public.set_updated_at();

-- =============================================================================
-- Row Level Security: users only see their own data.
-- =============================================================================
alter table public.profiles          enable row level security;
alter table public.creator_profiles  enable row level security;
alter table public.business_profiles enable row level security;
alter table public.matches           enable row level security;
alter table public.pitches           enable row level security;

-- profiles (keyed by id = auth.uid())
drop policy if exists "own profile: select" on public.profiles;
create policy "own profile: select" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "own profile: insert" on public.profiles;
create policy "own profile: insert" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists "own profile: update" on public.profiles;
create policy "own profile: update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- role tables (keyed by user_id)
drop policy if exists "own creator profile: select" on public.creator_profiles;
create policy "own creator profile: select" on public.creator_profiles for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "own creator profile: insert" on public.creator_profiles;
create policy "own creator profile: insert" on public.creator_profiles for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "own creator profile: update" on public.creator_profiles;
create policy "own creator profile: update" on public.creator_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "own business profile: select" on public.business_profiles;
create policy "own business profile: select" on public.business_profiles for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "own business profile: insert" on public.business_profiles;
create policy "own business profile: insert" on public.business_profiles for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "own business profile: update" on public.business_profiles;
create policy "own business profile: update" on public.business_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- matches
drop policy if exists "own matches: select" on public.matches;
create policy "own matches: select" on public.matches for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "own matches: insert" on public.matches;
create policy "own matches: insert" on public.matches for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "own matches: update" on public.matches;
create policy "own matches: update" on public.matches for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "own matches: delete" on public.matches;
create policy "own matches: delete" on public.matches for delete to authenticated using (user_id = (select auth.uid()));

-- pitches (a pitch must belong to one of the user's own matches)
drop policy if exists "own pitches: select" on public.pitches;
create policy "own pitches: select" on public.pitches for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "own pitches: insert" on public.pitches;
create policy "own pitches: insert" on public.pitches for insert to authenticated with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.matches m where m.id = match_id and m.user_id = (select auth.uid()))
);
drop policy if exists "own pitches: delete" on public.pitches;
create policy "own pitches: delete" on public.pitches for delete to authenticated using (user_id = (select auth.uid()));

-- Explicit grants (newer Supabase projects don't auto-expose new tables to the API roles).
grant usage on schema public to authenticated, service_role;
grant select, insert, update on public.profiles, public.creator_profiles, public.business_profiles to authenticated;
grant select, insert, update, delete on public.matches to authenticated;
grant select, insert, delete on public.pitches to authenticated;
grant all on public.profiles, public.creator_profiles, public.business_profiles, public.matches, public.pitches to service_role;
