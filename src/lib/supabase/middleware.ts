import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Refreshes the Supabase auth session on every matched request.
 *
 * This is the Next.js 16 `proxy.ts` session-refresh helper (formerly
 * `middleware.ts`). It does NOT redirect unauthenticated users — ThreatZero is
 * a single-route SPA where the entire app lives at `/`, so forcing a redirect
 * to `/login` would break the existing UX. Auth gates are applied at the API
 * route level instead.
 *
 * Reference: https://supabase.com/docs/guides/auth/server-side/nextjs
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  // If Supabase env vars are not configured (e.g. during local dev before
  // dashboard setup), skip session refresh entirely so the rest of the app
  // keeps working. Phase A only wires the integration — no auth enforcement.
  if (!url || !publishableKey) {
    return supabaseResponse
  }

  // Create a fresh server client per request. Never reuse across requests
  // (Fluid compute compatibility).
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        )
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
        if (headers) {
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          )
        }
      },
    },
  })

  // IMPORTANT: Do not run any code between createServerClient and
  // getClaims/getUser. A simple mistake can cause users to be randomly
  // logged out.
  //
  // getClaims() verifies the JWT signature server-side (preferred over
  // getSession() which only reads the cookie without verifying).
  try {
    await supabase.auth.getClaims()
  } catch {
    // No valid session — proceed as guest. The proxy still refreshes
    // cookies if Supabase sent any set-cookie directives.
  }

  // IMPORTANT: Always return the supabaseResponse object as-is.
  return supabaseResponse
}
