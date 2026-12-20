/**
 * Server-side persistence layer for PhishTrace scan history.
 *
 * ── Authorization contract ─────────────────────────────────────────────────
 *   • Every function here requires a `userId` obtained server-side via
 *     `supabase.auth.getUser()`. A client-supplied user id is NEVER trusted.
 *   • Row Level Security on `public.phish_scans` enforces ownership at the
 *     database level as a second layer of defense. A user can only select,
 *     insert, update, or delete rows where `auth.uid() = user_id`.
 *   • This module never reads or writes a row on behalf of another user.
 *
 * ── Honesty contract ────────────────────────────────────────────────────────
 *   • The heuristic and threat-intel layers are stored as separate JSONB
 *     columns and are NEVER fabricated. If live intel was unavailable or
 *     failed, that exact status is persisted and surfaced.
 *   • `saveScanForUser` returns `{ saved: false, error }` on any database
 *     failure so the caller can report honestly rather than implying success.
 *
 * ── Mapping (ThreatIntelStatus → DB intel_status enum) ─────────────────────
 *   'match'        → 'checked_threat'
 *   'no_match'     → 'checked_clean'
 *   'unavailable'  → 'unavailable'
 *   'misconfigured'→ 'unavailable'
 *   'timeout'      → 'error'
 *   'rate_limited' → 'error'
 *   'error'        → 'error'
 */

import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import type { Database, PhishScanRow } from '@/types/database'
import type {
  IntelStatus,
} from '@/types/database'
import type {
  ScanResult,
  ScanHistoryItem,
  ScanHistoryDetail,
  ScanHistoryPage,
  ThreatIntelStatus,
  RiskCategory,
} from './types'

// ─── Status mapping ────────────────────────────────────────────────────────

export function mapThreatIntelStatusToIntelStatus(
  status: ThreatIntelStatus
): IntelStatus {
  switch (status) {
    case 'match':
      return 'checked_threat'
    case 'no_match':
      return 'checked_clean'
    case 'unavailable':
    case 'misconfigured':
      return 'unavailable'
    case 'timeout':
    case 'rate_limited':
    case 'error':
      return 'error'
    default:
      return 'unavailable'
  }
}

// ─── Row ↔ item conversion ─────────────────────────────────────────────────

/**
 * Convert a DB row into the lightweight `ScanHistoryItem` shape used by the
 * recent-scans list. Omits the heavy JSONB columns.
 */
function rowToHistoryItem(row: PhishScanRow): ScanHistoryItem {
  return {
    id: row.id,
    url: row.url,
    normalizedUrl: row.normalized_url,
    host: row.host,
    finalScore: row.final_score,
    finalRiskCategory: row.risk_category as RiskCategory,
    finalRiskLabel: row.verdict,
    intelStatus: row.intel_status,
    verdict: row.verdict,
    createdAt: row.created_at,
    source: 'database',
  }
}

/**
 * Convert a DB row into the full `ScanHistoryDetail` by reconstructing the
 * `ScanResult` from the stored JSONB columns. Defensively validates the shape;
 * if the stored JSON is corrupt, returns null so the caller can 404.
 */
function rowToHistoryDetail(row: PhishScanRow): ScanHistoryDetail | null {
  // Cast through `unknown` — JSONB columns are typed as `Json`, but at
  // runtime they hold the structured objects we originally inserted.
  const heuristic = row.heuristic_data as unknown as
    | ScanResult['heuristic']
    | undefined
  const threatIntel = (row.threat_intel ?? undefined) as unknown as
    | ScanResult['threatIntel']
    | undefined

  if (
    !heuristic ||
    typeof heuristic.score !== 'number' ||
    !Array.isArray(heuristic.evidence) ||
    !threatIntel ||
    typeof threatIntel.status !== 'string'
  ) {
    return null
  }

  const result: ScanResult = {
    heuristic,
    threatIntel,
    finalScore: row.final_score,
    finalRiskCategory: row.risk_category as RiskCategory,
    finalRiskLabel: row.verdict,
    confirmedThreat: row.intel_status === 'checked_threat',
    scanId: row.id,
    persisted: { saved: true },
  }

  return {
    ...rowToHistoryItem(row),
    result,
  }
}

/**
 * Build a human-readable verdict line for storage. Kept short so it doubles as
 * the history list's label.
 */
function buildVerdict(scan: ScanResult): string {
  return scan.confirmedThreat
    ? `Confirmed threat — ${scan.threatIntel.threatTypes.join(', ') || 'matched'}`
    : scan.finalRiskLabel
}

// ─── Public API ────────────────────────────────────────────────────────────

/**
 * Persist a scan result for an authenticated user.
 *
 * @returns `{ saved: true, scanId }` on success, or `{ saved: false, error }`
 *   on any failure. Never throws.
 */
export async function saveScanForUser(
  userId: string,
  scan: ScanResult
): Promise<{ saved: boolean; scanId?: string; error?: string }> {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return { saved: false, error: 'Database not configured on this server.' }
    }

    const insert: Database['public']['Tables']['phish_scans']['Insert'] = {
      user_id: userId,
      url: scan.heuristic.normalized.raw,
      normalized_url: scan.heuristic.normalized.href,
      host: scan.heuristic.normalized.host,
      heuristic_score: scan.heuristic.score,
      heuristic_data: scan.heuristic as unknown as Database['public']['Tables']['phish_scans']['Insert']['heuristic_data'],
      threat_intel: scan.threatIntel as unknown as Database['public']['Tables']['phish_scans']['Insert']['threat_intel'],
      intel_status: mapThreatIntelStatusToIntelStatus(scan.threatIntel.status),
      final_score: scan.finalScore,
      risk_category: scan.finalRiskCategory,
      verdict: buildVerdict(scan),
    }

    const { data, error } = await supabase
      .from('phish_scans')
      .insert(insert)
      .select('id')
      .single()

    if (error || !data) {
      console.error(
        '[phishtrace/storage] insert failed:',
        error?.message ?? 'no row returned'
      )
      return { saved: false, error: error?.message ?? 'insert returned no row' }
    }

    return { saved: true, scanId: data.id }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[phishtrace/storage] saveScanForUser threw:', msg)
    return { saved: false, error: msg }
  }
}

/**
 * Resolve the authenticated user id from the request's session cookie.
 * Returns `null` for guests — callers must NOT attempt DB writes in that case.
 *
 * Uses `getUser()` (not `getSession()`) so the access token is validated
 * against Supabase's Auth server — a tampered cookie cannot forge identity.
 */
export async function getAuthenticatedUserId(
  supabase?: SupabaseClient
): Promise<string | null> {
  try {
    const client = supabase ?? (await createClient())
    if (!client) return null
    const {
      data: { user },
    } = await client.auth.getUser()
    return user?.id ?? null
  } catch {
    return null
  }
}

const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 50

/**
 * List the authenticated user's scans, newest-first, with pagination.
 *
 * @returns a `ScanHistoryPage`. On failure returns an empty page with the
 *   error captured (callers may surface a toast). Never throws.
 */
export async function listScansForUser(
  userId: string,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<ScanHistoryPage & { error?: string }> {
  const safePage = Math.max(1, Math.floor(page))
  const safeSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(pageSize)))
  const offset = (safePage - 1) * safeSize

  try {
    const supabase = await createClient()
    if (!supabase) {
      return {
        items: [],
        page: safePage,
        pageSize: safeSize,
        total: 0,
        hasMore: false,
        error: 'Database not configured on this server.',
      }
    }

    // Count + page in a single round-trip via a range + head count.
    const [countResult, pageResult] = await Promise.all([
      supabase
        .from('phish_scans')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId),
      supabase
        .from('phish_scans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + safeSize - 1),
    ])

    if (countResult.error || pageResult.error) {
      const msg =
        countResult.error?.message ?? pageResult.error?.message ?? 'query failed'
      console.error('[phishtrace/storage] list failed:', msg)
      return {
        items: [],
        page: safePage,
        pageSize: safeSize,
        total: 0,
        hasMore: false,
        error: msg,
      }
    }

    const rows = (pageResult.data ?? []) as PhishScanRow[]
    const total = countResult.count ?? 0

    return {
      items: rows.map(rowToHistoryItem),
      page: safePage,
      pageSize: safeSize,
      total,
      hasMore: offset + rows.length < total,
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[phishtrace/storage] listScansForUser threw:', msg)
    return {
      items: [],
      page: safePage,
      pageSize: safeSize,
      total: 0,
      hasMore: false,
      error: msg,
    }
  }
}

/**
 * Fetch a single scan by id, enforcing ownership via RLS + an explicit
 * `user_id` filter (defense in depth). Returns null if not found or if the
 * row does not belong to the caller.
 */
export async function getScanForUser(
  userId: string,
  scanId: string
): Promise<ScanHistoryDetail | null> {
  try {
    const supabase = await createClient()
    if (!supabase) return null

    const { data, error } = await supabase
      .from('phish_scans')
      .select('*')
      .eq('id', scanId)
      .eq('user_id', userId) // explicit ownership check (RLS also enforces)
      .maybeSingle()

    if (error) {
      console.error('[phishtrace/storage] getScan failed:', error.message)
      return null
    }
    if (!data) return null

    return rowToHistoryDetail(data as PhishScanRow)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[phishtrace/storage] getScanForUser threw:', msg)
    return null
  }
}
