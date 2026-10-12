import { NextResponse } from 'next/server'
import { getAuthenticatedUserId, listScansForUser } from '@/lib/phishtrace/storage'

/**
 * GET /api/phishtrace/history?page=1&pageSize=10
 *
 * Returns the authenticated user's scan history, newest-first, paginated.
 *
 * ── Authorization ─────────────────────────────────────────────────────────
 *   • Identity is resolved server-side via `supabase.auth.getUser()` from the
 *     session cookie. A client-supplied user id is never trusted.
 *   • RLS on `phish_scans` enforces ownership at the DB level as a second
 *     layer: even if a bug leaked another user's scan id, the query would
 *     return zero rows.
 *   • Guests (no session) receive HTTP 401 — they use client-side localStorage
 *     history instead, managed by the `useScanHistory` hook.
 *
 * Status codes:
 *   200 — page returned (may be empty)
 *   401 — not authenticated
 *   500 — unexpected server error
 */
export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId()
    if (!userId) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Authentication required. Sign in to view server-side scan history.',
        },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get('page') ?? '1', 10) || 1
    const pageSize = Number.parseInt(searchParams.get('pageSize') ?? '10', 10) || 10

    const result = await listScansForUser(userId, page, pageSize)

    return NextResponse.json(
      {
        ok: true,
        history: result,
      },
      { status: 200 }
    )
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[phishtrace/history] list threw:', msg)
    return NextResponse.json(
      { ok: false, error: 'Failed to load scan history.' },
      { status: 500 }
    )
  }
}
