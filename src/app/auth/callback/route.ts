import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * GET /auth/callback
 *
 * Email confirmation / magic-link / OAuth callback handler.
 *
 * Supabase redirects here with `?code=...` after the user clicks the link in
 * their email. We exchange the code for a session (writing the auth cookies
 * server-side) and then redirect to the app root `/` — ThreatZero is a
 * single-route SPA, so there's no `/login` page to land on.
 *
 * On error, we redirect to `/?auth_error=...` so the client can surface a
 * friendly message. We never expose the auth code or session token in the URL.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const errorDescription = searchParams.get('error_description')
  const next = searchParams.get('next') ?? '/'

  // ── Error path: Supabase passed an error_description (e.g. expired link) ──
  if (errorDescription) {
    const redirectUrl = new URL(next, origin)
    redirectUrl.searchParams.set('auth_error', errorDescription)
    return NextResponse.redirect(redirectUrl)
  }

  // ── Missing code: nothing to exchange — go home ──
  if (!code) {
    return NextResponse.redirect(new URL(next, origin))
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !publishableKey) {
    const redirectUrl = new URL(next, origin)
    redirectUrl.searchParams.set('auth_error', 'Supabase is not configured.')
    return NextResponse.redirect(redirectUrl)
  }

  // Build a server client bound to this request/response so the exchanged
  // session is written to cookies on the redirect response.
  const response = NextResponse.redirect(new URL(next, origin))

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
        if (headers) {
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value)
          )
        }
      },
    },
  })

  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    const redirectUrl = new URL(next, origin)
    redirectUrl.searchParams.set('auth_error', error.message)
    return NextResponse.redirect(redirectUrl)
  }

  // Session cookies are now set on `response`. Redirect home.
  return response
}
