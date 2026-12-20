import { createBrowserClient } from '@supabase/ssr'

/**
 * Browser Supabase client.
 *
 * Uses the publishable (anon) key — safe to expose to the browser. All
 * authoritative access is enforced by Row Level Security policies on the
 * database, scoped to `auth.uid()`.
 *
 * If the env vars are missing (e.g. Supabase not yet configured), this
 * returns `null` instead of throwing. Callers (the auth hook, API routes)
 * are expected to handle the null case gracefully so the rest of the app
 * remains usable as a guest. This prevents a single missing env var from
 * crashing the entire client-side render.
 *
 * Reference: https://supabase.com/docs/guides/auth/server-side/nextjs
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !publishableKey) {
    return null
  }

  return createBrowserClient(url, publishableKey)
}

/**
 * True when Supabase env vars are present. Use to gate UI that only makes
 * sense when auth is actually wired up (e.g. hide "synced" badges).
 */
export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )
}
