import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /api/health/supabase
 *
 * Read-only live connection + RLS sanity check.
 *
 * What this route proves:
 *   1. Env vars are present and consumed by the server client.
 *   2. The Supabase host is reachable from the Next.js server.
 *   3. The publishable (anon) key is accepted by Supabase Auth.
 *   4. Each of the 3 migration tables exists and is queryable via the PostgREST API.
 *   5. RLS is active: an anonymous (unauthenticated) SELECT returns 0 rows — meaning
 *      either RLS is filtering out all rows (expected) or the table is empty.
 *      Either way, anon cannot read other users' data.
 *
 * What this route does NOT do:
 *   - No writes (INSERT/UPDATE/DELETE).
 *   - No RLS weakening.
 *   - No service-role key usage.
 *   - No policy introspection via pg_policies (the anon role can't read system
 *     catalogs through PostgREST — use the Supabase SQL Editor for that).
 *
 * The route returns 200 when all tables exist and anon SELECTs succeed.
 * A "table not found" error means migrations were not applied.
 */
export async function GET() {
  const started = Date.now()

  // ── 1. Env var presence ──────────────────────────────────────────────────
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !publishableKey) {
    return NextResponse.json(
      {
        ok: false,
        stage: 'env',
        error: 'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
        urlSet: Boolean(url),
        keySet: Boolean(publishableKey),
      },
      { status: 500 }
    )
  }

  let supabase
  try {
    supabase = await createClient()
  } catch (e) {
    return NextResponse.json(
      { ok: false, stage: 'client-init', error: (e as Error).message },
      { status: 500 }
    )
  }

  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        stage: 'client-init',
        error: 'Supabase client returned null — env vars missing.',
        urlSet: Boolean(url),
        keySet: Boolean(publishableKey),
      },
      { status: 500 }
    )
  }

  // ── 2. Anonymous auth probe (informational) ──────────────────────────────
  // getUser() returns an "Auth session missing!" error on newer supabase-js
  // when no session exists. That message proves the request reached Supabase
  // Auth and the key was accepted (a network/key failure surfaces differently).
  const authResult = await supabase.auth.getUser()
  const authPing = !authResult.error
    ? { reachable: true, keyAccepted: true, user: authResult.data.user }
    : authResult.error.message === 'Auth session missing!'
      ? { reachable: true, keyAccepted: true, user: null, note: 'anon probe — no session (expected for unauthenticated health check)' }
      : { reachable: false, keyAccepted: false, user: null, error: authResult.error.message }

  // ── 3. Table existence + RLS sanity (direct SELECT, limit 1) ─────────────
  // Querying each table directly is the strongest signal available via the
  // anon REST key. Outcomes:
  //   - Table exists + RLS on  → 0 rows (anon filtered out by auth.uid() policy)
  //   - Table exists + RLS off → would return rows (security hole — should never happen)
  //   - Table missing          → PostgREST error "Could not find the table"
  const expectedTables = ['profiles', 'phish_scans', 'sos_progress'] as const
  const tableResults: Record<string, { exists: boolean; rowCount: number; error?: string }> = {}

  for (const table of expectedTables) {
    const { data, error } = await supabase.from(table).select('*').limit(1)
    if (error) {
      tableResults[table] = { exists: false, rowCount: 0, error: error.message }
    } else {
      tableResults[table] = { exists: true, rowCount: (data ?? []).length }
    }
  }

  const foundTables = expectedTables.filter((t) => tableResults[t].exists)
  const missingTables = expectedTables.filter((t) => !tableResults[t].exists)
  const allTablesExist = missingTables.length === 0

  // RLS sanity: anon should see 0 rows on every table (either because RLS filters
  // them out, or because the table is empty — both are safe states for a fresh
  // migration). If anon sees >0 rows on any table, that table either has RLS off
  // or data was inserted — flag it for review.
  const rlsSanityOk = foundTables.every((t) => tableResults[t].rowCount === 0)

  const ok = allTablesExist && rlsSanityOk && authPing.reachable

  const hints: string[] = []
  if (!authPing.reachable) hints.push('Auth endpoint unreachable — check URL and key.')
  if (missingTables.length > 0) hints.push(`Missing tables: ${missingTables.join(', ')}. Run the migrations in supabase/migrations/.`)
  if (!rlsSanityOk) {
    const leaky = foundTables.filter((t) => tableResults[t].rowCount > 0)
    hints.push(`Anon SELECT returned rows on: ${leaky.join(', ')}. Verify RLS is enabled on those tables.`)
  }
  if (ok) {
    hints.push('All checks passed. For full RLS policy introspection, run the verification SQL in the Supabase SQL Editor.')
  }

  return NextResponse.json(
    {
      ok,
      durationMs: Date.now() - started,
      supabaseUrl: url,
      timestamp: new Date().toISOString(),
      auth: authPing,
      tables: {
        expected: expectedTables,
        found: foundTables,
        missing: missingTables,
        allExist: allTablesExist,
        details: tableResults,
      },
      rls: {
        anonSeesZeroRows: rlsSanityOk,
        note: 'Anon SELECT returning 0 rows is expected when RLS is active. Full policy introspection requires the Supabase SQL Editor (see hint).',
      },
      manualVerificationSql:
        'select tablename, policyname, cmd, qual from pg_policies where schemaname = \'public\' order by tablename, cmd;',
      hints,
    },
    { status: ok ? 200 : 502 }
  )
}
