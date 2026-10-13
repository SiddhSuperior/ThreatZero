import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { SOS_SCENARIO_IDS } from '@/data/sos-scenarios'
import type { SosProgressRecord, SosStatus } from '@/lib/sos/types'
import type { SosProgressRow } from '@/types/database'

/**
 * Cyber SOS progress API.
 *
 * ── Authorization ─────────────────────────────────────────────────────────
 *   • Identity is resolved server-side via `supabase.auth.getUser()` — the
 *     user id is NEVER taken from the request body.
 *   • RLS on `public.sos_progress` (auth.uid() = user_id, 4 policies) is the
 *     second enforcement layer. Guests (no session) get 401 — their progress
 *     lives in localStorage only and NO database write is ever attempted.
 *
 * ── Upsert semantics ──────────────────────────────────────────────────────
 *   The table has `unique (user_id, scenario_id)`, so each scenario holds one
 *   resumable record per user. POST upserts on that conflict pair.
 *
 * GET  → list all of the caller's records.
 * POST → upsert one record `{ scenarioId, completedSteps, currentStep, status, completedAt? }`.
 */

// ─── Row → record projection ────────────────────────────────────────────────

function rowToRecord(row: SosProgressRow): SosProgressRecord {
  return {
    scenarioId: row.scenario_id,
    completedSteps: row.completed_steps ?? [],
    currentStep: row.current_step,
    status: row.status,
    startedAt: row.started_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
    source: 'database',
  }
}

// ─── GET: list my progress ──────────────────────────────────────────────────

export async function GET() {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: 'Authentication is not configured on this server. You can continue as a guest — progress is saved in your browser only.' },
        { status: 503 }
      )
    }
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'Authentication required. Guest progress is stored in your browser only.' },
        { status: 401 }
      )
    }

    const { data, error } = await supabase
      .from('sos_progress')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (error) {
      console.error('[sos/progress] GET failed:', error.message)
      return NextResponse.json(
        { ok: false, error: 'Failed to load progress.' },
        { status: 500 }
      )
    }

    const records = ((data ?? []) as SosProgressRow[]).map(rowToRecord)
    return NextResponse.json({ ok: true, records }, { status: 200 })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[sos/progress] GET threw:', msg)
    return NextResponse.json(
      { ok: false, error: 'Failed to load progress.' },
      { status: 500 }
    )
  }
}

// ─── POST: upsert one scenario's progress ───────────────────────────────────

const PostSchema = z.object({
  scenarioId: z
    .string()
    .min(1)
    .refine((id) => SOS_SCENARIO_IDS.has(id), 'Unknown scenario id.'),
  completedSteps: z.array(z.string().min(1).max(64)).max(64),
  currentStep: z.number().int().min(0).max(64),
  status: z.enum(['in_progress', 'completed', 'reset']),
  completedAt: z.string().datetime({ offset: true }).nullable().optional(),
})

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: 'Authentication is not configured on this server. You can continue as a guest — progress is saved in your browser only.' },
        { status: 503 }
      )
    }
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'Authentication required. Guest progress is stored in your browser only.' },
        { status: 401 }
      )
    }

    // Parse & validate the body.
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Invalid JSON body.' },
        { status: 400 }
      )
    }

    const parsed = PostSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Invalid input.',
          issues: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })),
        },
        { status: 400 }
      )
    }

    const { scenarioId, completedSteps, currentStep, status, completedAt } = parsed.data

    // Upsert on the (user_id, scenario_id) unique pair. user_id comes ONLY
    // from the verified session — never from the body.
    const { data, error } = await supabase
      .from('sos_progress')
      .upsert(
        {
          user_id: user.id,
          scenario_id: scenarioId,
          completed_steps: completedSteps,
          current_step: currentStep,
          status: status as SosStatus,
          completed_at: completedAt ?? null,
        },
        { onConflict: 'user_id,scenario_id' }
      )
      .select('*')
      .single()

    if (error || !data) {
      console.error(
        '[sos/progress] upsert failed:',
        error?.message ?? 'no row returned'
      )
      return NextResponse.json(
        { ok: false, error: error?.message ?? 'Failed to save progress.' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { ok: true, record: rowToRecord(data as SosProgressRow) },
      { status: 200 }
    )
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[sos/progress] POST threw:', msg)
    return NextResponse.json(
      { ok: false, error: 'Failed to save progress.' },
      { status: 500 }
    )
  }
}
