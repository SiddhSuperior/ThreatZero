-- ============================================================================
-- Migration: 0002_phish_scans.sql
-- ThreatZero — Phase A (PhishTrace storage)
--
-- Creates the `public.phish_scans` table for storing URL scan history and
-- findings. Heuristic + Safe Browsing v5 results are stored as JSONB columns
-- so the schema stays flexible as the analysis engine evolves.
--
-- Apply via: Supabase Dashboard → SQL Editor → paste & run.
-- ============================================================================

-- ── intel_status enum ──────────────────────────────────────────────────────
-- Distinguishes live threat-intel provenance. NEVER fabricate results — if
-- live intel was not run, use `unavailable`; on failure, use `error`.
do $$
begin
  if not exists (select 1 from pg_type where typname = 'intel_status') then
    create type public.intel_status as enum (
      'unavailable',
      'checked_clean',
      'checked_threat',
      'error'
    );
  end if;
end
$$;

-- ── phish_scans table ──────────────────────────────────────────────────────
create table if not exists public.phish_scans (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  url             text not null,                          -- raw URL as submitted
  normalized_url  text not null,                          -- canonicalized form
  host            text,                                   -- parsed hostname for indexing
  heuristic_score int  not null check (heuristic_score between 0 and 100),
  heuristic_data  jsonb not null,                         -- {evidence[], warnings[], signals}
  threat_intel    jsonb,                                 -- raw Safe Browsing v5 response (null if not run)
  intel_status    public.intel_status not null default 'unavailable',
  final_score     int  not null check (final_score between 0 and 100),
  risk_category   text not null,                         -- 'phishing' | 'malware' | 'suspicious' | 'safe'
  verdict         text not null,                          -- human-readable summary
  created_at      timestamptz not null default now()
);

-- ── Index for "my scan history" queries (paginated, newest-first) ──────────
create index if not exists phish_scans_user_idx
  on public.phish_scans (user_id, created_at desc);

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.phish_scans enable row level security;

-- Users can read only their own scans.
drop policy if exists "phish_scans_select_own" on public.phish_scans;
create policy "phish_scans_select_own"
  on public.phish_scans for select
  using (auth.uid() = user_id);

-- Users can insert only scans that reference their own user_id.
-- (Server-side API routes additionally verify identity with getUser(),
-- so a client-supplied user_id is never trusted even if it matched.)
drop policy if exists "phish_scans_insert_own" on public.phish_scans;
create policy "phish_scans_insert_own"
  on public.phish_scans for insert
  with check (auth.uid() = user_id);

-- Users can update only their own scans (rare; e.g. re-running live intel).
drop policy if exists "phish_scans_update_own" on public.phish_scans;
create policy "phish_scans_update_own"
  on public.phish_scans for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can delete only their own scans.
drop policy if exists "phish_scans_delete_own" on public.phish_scans;
create policy "phish_scans_delete_own"
  on public.phish_scans for delete
  using (auth.uid() = user_id);

-- ── updated_at trigger (reuses function from 0001_profiles.sql) ────────────
-- phish_scans is append-only by design — no updated_at column needed.

-- ── Verification ───────────────────────────────────────────────────────────
-- After running, confirm with:
--   select * from pg_policies where tablename = 'phish_scans';
-- Expected: 4 policies, all using `auth.uid() = user_id`.
--
-- RLS isolation test (run as two different authenticated users):
--   user A: insert into phish_scans(...) values (...);
--   user B: select * from phish_scans; -- must return 0 rows
