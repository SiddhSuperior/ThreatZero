-- ============================================================================
-- Migration: 0001_profiles.sql
-- ThreatZero — Phase A
--
-- Creates the `public.profiles` table, RLS policies, and a trigger that
-- auto-creates a profile row whenever a new user signs up in `auth.users`.
--
-- Apply via: Supabase Dashboard → SQL Editor → paste & run.
-- Reference: https://supabase.com/docs/guides/auth/managing-user-data
-- ============================================================================

-- ── profiles table ─────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.profiles enable row level security;

-- Users can read and update only their own profile row.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles for delete
  using (auth.uid() = id);

-- ── updated_at trigger ────────────────────────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ── Auto-create profile on signup ────────────────────────────────────────
-- When a new row is inserted into auth.users, mirror its id into profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Verification ───────────────────────────────────────────────────────────
-- After running, confirm with:
--   select * from pg_policies where tablename = 'profiles';
-- Expected: 4 policies, all using `auth.uid() = id`.
