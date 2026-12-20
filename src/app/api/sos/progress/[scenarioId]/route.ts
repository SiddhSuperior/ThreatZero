import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { SOS_SCENARIO_IDS } from '@/data/sos-scenarios'

/**
 * DELETE /api/sos/progress/[scenarioId]
 *
 * Reset one scenario's progress by deleting its row. Deleting (rather than
 * upserting status='reset') keeps the table clean: no row = no progress, and
 * the next start creates a fresh record with a new `started_at`.
 *
 * ── Authorization ─────────────────────────────────────────────────────────
 *   • Identity via `supabase.auth.getUser()`; scenario id from the URL path.
 *   • RLS delete policy (auth.uid() = user_id) + an explicit `.eq('user_id')`
 *     filter — deleting another user's row matches zero rows (idempotent).
 *
 * Status codes:
 *   200 — deleted (or nothing to delete — idempotent reset)
 *   400 — unknown scenario id
 *   401 — not authenticated
 *   500 — unexpected server error
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ scenarioId: string }> }
) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: 'Authentication is not configured on this server. Guest progress lives in your browser only.' },
        { status: 503 }
      )
    }
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'Authentication required. Guest progress lives in your browser only.' },
        { status: 401 }
      )
    }

    const { scenarioId } = await params
    if (!scenarioId || !SOS_SCENARIO_IDS.has(scenarioId)) {
      return NextResponse.json(
        { ok: false, error: 'Unknown scenario id.' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('sos_progress')
      .delete()
      .eq('user_id', user.id)
      .eq('scenario_id', scenarioId)

    if (error) {
      console.error('[sos/progress] DELETE failed:', error.message)
      return NextResponse.json(
        { ok: false, error: 'Failed to reset progress.' },
        { status: 500 }
      )
    }

    // Idempotent: 200 whether or not a row existed.
    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[sos/progress] DELETE threw:', msg)
    return NextResponse.json(
      { ok: false, error: 'Failed to reset progress.' },
      { status: 500 }
    )
  }
}
