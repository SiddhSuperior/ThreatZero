import { NextResponse } from 'next/server'
import { getAuthenticatedUserId, getScanForUser } from '@/lib/phishtrace/storage'

/**
 * GET /api/phishtrace/history/[id]
 *
 * Returns a single scan's full detail (the reconstructed `ScanResult` plus
 * metadata) so the UI can re-render a past report without re-running the scan.
 *
 * ── Authorization ─────────────────────────────────────────────────────────
 *   • Identity resolved server-side via `supabase.auth.getUser()`.
 *   • Ownership enforced TWICE:
 *       1. Explicit `.eq('user_id', userId)` in the query.
 *       2. RLS policy on `phish_scans` (auth.uid() = user_id).
 *   • A request for another user's scan id returns 404 (not 403) to avoid
 *     leaking the existence of rows the caller doesn't own.
 *
 * Status codes:
 *   200 — detail returned
 *   401 — not authenticated
 *   404 — scan not found (or not owned by caller)
 *   500 — unexpected server error
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId()
    if (!userId) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Authentication required. Sign in to view a saved scan.',
        },
        { status: 401 }
      )
    }

    const { id } = await params
    if (!id || typeof id !== 'string') {
      return NextResponse.json(
        { ok: false, error: 'Missing scan id.' },
        { status: 400 }
      )
    }

    const detail = await getScanForUser(userId, id)
    if (!detail) {
      return NextResponse.json(
        { ok: false, error: 'Scan not found.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ ok: true, detail }, { status: 200 })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[phishtrace/history/[id]] get threw:', msg)
    return NextResponse.json(
      { ok: false, error: 'Failed to load scan detail.' },
      { status: 500 }
    )
  }
}
