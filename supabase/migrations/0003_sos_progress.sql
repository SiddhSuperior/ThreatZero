-- ============================================================================
-- Migration: 0003_sos_progress.sql
-- ThreatZero — Phase A (Cyber SOS storage)
--
-- Creates the `public.sos_progress` table for storing per-user recovery
-- checklist progress. One row per (user_id, scenario_id) — upserted on save.
--
-- Apply via: Supabase Dashboard → SQL Editor → paste & run.
-- ============================================================================

-- ── sos_status enum ────────────────────────────────────────────────────────
do $$
begin
  if not exists (select 1 from pg_type where typname = 'sos_status') then
    create type public.sos_status as enum (
      'in_progress',
      'completed',
      'reset'
    );
  end if;
end
$$;

-- ── sos_progress table ─────────────────────────────────────────────────────
create table if not exists public.sos_progress (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  scenario_id     text not null,                          -- 'otp-shared' | 'money-scam' | ...
  completed_steps text[] not null default '{}',           -- array of step IDs
  current_step    int  not null default 0 check (current_step >= 0),
  status          public.sos_status not null default 'in_progress',
  started_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  completed_at    timestamptz,
  unique (user_id, scenario_id)                            -- one resumable checklist per scenario
);

-- ── Index for "load all my progress" queries ───────────────────────────────
create index if not exists sos_progress_user_idx
  on public.sos_progress (user_id);

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.sos_progress enable row level security;

drop policy if exists "sos_progress_select_own" on public.sos_progress;
create policy "sos_progress_select_own"
  on public.sos_progress for select
  using (auth.uid() = user_id);

drop policy if exists "sos_progress_insert_own" on public.sos_progress;
create policy "sos_progress_insert_own"
  on public.sos_progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "sos_progress_update_own" on public.sos_progress;
create policy "sos_progress_update_own"
  on public.sos_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "sos_progress_delete_own" on public.sos_progress;
create policy "sos_progress_delete_own"
  on public.sos_progress for delete
  using (auth.uid() = user_id);

-- ── updated_at trigger (reuses function from 0001_profiles.sql) ────────────
drop trigger if exists sos_progress_updated_at on public.sos_progress;
create trigger sos_progress_updated_at
  before update on public.sos_progress
  for each row execute function public.handle_updated_at();

-- ── Verification ───────────────────────────────────────────────────────────
-- After running, confirm with:
--   select * from pg_policies where tablename = 'sos_progress';
-- Expected: 4 policies, all using `auth.uid() = user_id`.
--
-- Resume test:
--   insert into sos_progress(user_id, scenario_id, completed_steps, current_step)
--     values ('<user-uuid>', 'otp-shared', array['step-1','step-2'], 2);
--   -- next session:
--   select * from sos_progress where user_id = '<user-uuid>' and scenario_id = 'otp-shared';
--   -- should return the row above
