import { createBrowserClient } from '@supabase/ssr'

/**
 * Browser Supabase client.
 *
 * Uses the publishable (anon) key — safe to expose to the browser. All
 * authoritative access is enforced by Row Level Security policies on the
 * database, scoped to `auth.uid()`.
 *
 * Reference: https://supabase.com/docs/guides/auth/server-side/nextjs
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !publishableKey) {
    throw new Error(
      'Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env'
    )
  }

  return createBrowserClient(url, publishableKey)
}
