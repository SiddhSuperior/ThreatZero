import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Server Supabase client for Server Components, Route Handlers, and Server Actions.
 *
 * Reads/writes cookies via the Next.js App Router `cookies()` API. The
 * `setAll` callback is wrapped in try/catch because Server Components
 * cannot set cookies — the `proxy.ts` session refresh handles writes.
 *
 * If Supabase env vars are missing, returns `null` so route handlers can
 * respond with a clean 503/401 instead of throwing an unhandled 500.
 *
 * IMPORTANT: Always verify identity server-side with `supabase.auth.getUser()`
 * (or `getClaims()` in the proxy). Never trust a client-supplied user id.
 *
 * Reference: https://supabase.com/docs/guides/auth/server-side/nextjs
 */
export async function createClient() {
  const cookieStore = await cookies()

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !publishableKey) {
    return null
  }

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // Called from a Server Component — safe to ignore because
          // proxy.ts refreshes the session on every navigated request.
        }
      },
    },
  })
}
