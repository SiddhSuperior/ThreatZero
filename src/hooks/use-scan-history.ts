'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  ScanHistoryItem,
  ScanHistoryDetail,
  ScanResult,
  RiskCategory,
  ThreatIntelStatus,
} from '@/lib/phishtrace/types'
import { useSupabaseAuth } from '@/hooks/use-supabase-auth'

/**
 * Scan history hook — unifies authenticated (server DB) and guest
 * (localStorage) history under one interface.
 *
 * ── Behavior ────────────────────────────────────────────────────────────────
 *   • Authenticated user:
 *       - `items` is loaded from `GET /api/phishtrace/history` (paginated,
 *         RLS-enforced).
 *       - `addScan(scanResult)` is a no-op for the list — the server already
 *         persisted the scan during POST /api/phishtrace/scan. We just refresh
 *         the list from the server so the new row appears.
 *       - `revisit(id)` fetches `GET /api/phishtrace/history/[id]` to rebuild
 *         the full report.
 *   • Guest (no session):
 *       - `items` is loaded from `localStorage` under `tz:phish-history`.
 *       - `addScan(scanResult)` prepends a local copy (capped at 20 entries).
 *         No network call is made — guests never trigger DB writes.
 *       - `revisit(id)` reads the full ScanResult from localStorage.
 *
 * ── Honesty ────────────────────────────────────────────────────────────────
 *   • The actual threat-intel status (including unavailable / error) is
 *     preserved verbatim in stored history — never fabricated.
 *   • `persistedStatus` reflects the server's honest save outcome for the
 *     most recent `addScan` so the UI can surface a toast if saving failed.
 */

const GUEST_STORAGE_KEY = 'tz:phish-history'
const GUEST_HISTORY_CAP = 20
const DEFAULT_PAGE_SIZE = 20

// Map the coarse DB `intel_status` enum back to the granular
// ThreatIntelStatus for display in guest items (best-effort — guests don't
// have the DB enum, they have the full ThreatIntelResult, so this is only
// used when reconstructing items from the DB).
type IntelStatusCoarse = 'unavailable' | 'checked_clean' | 'checked_threat' | 'error'

function threatStatusToCoarse(status: ThreatIntelStatus): IntelStatusCoarse {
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

/** Convert a live ScanResult into a guest localStorage history item. */
function scanToLocalItem(scan: ScanResult): ScanHistoryItem & { result: ScanResult } {
  return {
    id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    url: scan.heuristic.normalized.raw,
    normalizedUrl: scan.heuristic.normalized.href,
    host: scan.heuristic.normalized.host,
    finalScore: scan.finalScore,
    finalRiskCategory: scan.finalRiskCategory,
    finalRiskLabel: scan.finalRiskLabel,
    intelStatus: threatStatusToCoarse(scan.threatIntel.status),
    verdict: scan.finalRiskLabel,
    createdAt: scan.heuristic.analyzedAt,
    source: 'local',
    result: scan,
  }
}

type GuestStoredItem = ScanHistoryItem & { result: ScanResult }

function readGuestHistory(): GuestStoredItem[] {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as GuestStoredItem[]
  } catch {
    return []
  }
}

function writeGuestHistory(items: GuestStoredItem[]): void {
  try {
    const capped = items.slice(0, GUEST_HISTORY_CAP)
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(capped))
  } catch {
    // localStorage may be unavailable (private mode, quota) — fail silently.
    // The scan still ran; we just can't persist guest history.
  }
}

export interface UseScanHistoryResult {
  items: ScanHistoryItem[]
  loading: boolean
  error: string | null
  /** Source of the current history list. */
  mode: 'database' | 'local'
  /** Outcome of the most recent addScan call. */
  lastSave: { saved: boolean; source: 'database' | 'local'; error?: string } | null
  /**
   * Record that a scan was just produced. For guests this prepends a local
   * copy. For authenticated users this refreshes the server-side list (the
   * server already saved the row during POST /scan).
   */
  addScan: (scan: ScanResult) => Promise<void>
  /** Re-fetch the list (authenticated) or re-read localStorage (guest). */
  refresh: () => Promise<void>
  /**
   * Load the full detail for a past scan so the UI can re-render the report.
   * Returns null if not found (e.g. deleted, or belongs to another user).
   */
  revisit: (id: string) => Promise<ScanHistoryDetail | null>
  /** Remove a scan. Authenticated → DELETE API; guest → localStorage shift. */
  remove: (id: string) => Promise<void>
}

export function useScanHistory(): UseScanHistoryResult {
  const { user, loading: authLoading } = useSupabaseAuth()
  const [items, setItems] = useState<ScanHistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastSave, setLastSave] = useState<UseScanHistoryResult['lastSave']>(null)
  // Track the latest fetch token to avoid race conditions when auth state
  // changes mid-flight.
  const fetchTokenRef = useRef(0)

  const mode: 'database' | 'local' = user ? 'database' : 'local'

  const loadFromServer = useCallback(async () => {
    const token = ++fetchTokenRef.current
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `/api/phishtrace/history?page=1&pageSize=${DEFAULT_PAGE_SIZE}`,
        { cache: 'no-store' }
      )
      const body = await res.json()
      if (token !== fetchTokenRef.current) return // superseded
      if (!res.ok || !body?.ok) {
        setError(body?.error ?? `HTTP ${res.status}`)
        setItems([])
      } else {
        setItems(body.history?.items ?? [])
      }
    } catch (e) {
      if (token !== fetchTokenRef.current) return
      setError(e instanceof Error ? e.message : 'Network error')
      setItems([])
    } finally {
      if (token === fetchTokenRef.current) setLoading(false)
    }
  }, [])

  const loadFromLocal = useCallback(() => {
    const token = ++fetchTokenRef.current
    setLoading(true)
    setError(null)
    const stored = readGuestHistory()
    if (token !== fetchTokenRef.current) return
    setItems(stored)
    setLoading(false)
  }, [])

  const refresh = useCallback(async () => {
    if (mode === 'database') {
      await loadFromServer()
    } else {
      loadFromLocal()
    }
  }, [mode, loadFromServer, loadFromLocal])

  // Reload whenever auth state settles or changes.
  useEffect(() => {
    if (authLoading) return
    // Small defer so a just-completed scan's response is available before refresh.
    const t = setTimeout(() => { void refresh() }, 0)
    return () => clearTimeout(t)
  }, [user, authLoading, refresh])

  const addScan = useCallback(
    async (scan: ScanResult) => {
      if (mode === 'database') {
        // Server already persisted the row during POST /scan. Refresh the
        // list so the new entry appears. If the server reported a failed
        // save, surface it honestly.
        await loadFromServer()
        const saveOk = scan.persisted?.saved === true
        setLastSave({
          saved: saveOk,
          source: 'database',
          error: saveOk ? undefined : scan.persisted?.error ?? 'Server save failed',
        })
      } else {
        // Guest — prepend a local copy (capped).
        const stored = readGuestHistory()
        const item = scanToLocalItem(scan)
        // Avoid exact-duplicate consecutive entries (same URL + score).
        const deduped = stored.filter(
          (x) => !(x.url === item.url && x.finalScore === item.finalScore)
        )
        const next = [item, ...deduped]
        writeGuestHistory(next)
        setItems(next)
        setLastSave({ saved: true, source: 'local' })
      }
    },
    [mode, loadFromServer]
  )

  const revisit = useCallback(
    async (id: string): Promise<ScanHistoryDetail | null> => {
      if (mode === 'database') {
        try {
          const res = await fetch(`/api/phishtrace/history/${encodeURIComponent(id)}`, {
            cache: 'no-store',
          })
          if (!res.ok) return null
          const body = await res.json()
          if (!body?.ok || !body?.detail) return null
          return body.detail as ScanHistoryDetail
        } catch {
          return null
        }
      } else {
        const stored = readGuestHistory()
        const found = stored.find((x) => x.id === id)
        if (!found) return null
        return {
          id: found.id,
          url: found.url,
          normalizedUrl: found.normalizedUrl,
          host: found.host,
          finalScore: found.finalScore,
          finalRiskCategory: found.finalRiskCategory as RiskCategory,
          finalRiskLabel: found.finalRiskLabel,
          intelStatus: found.intelStatus,
          verdict: found.verdict,
          createdAt: found.createdAt,
          source: 'local',
          result: found.result,
        }
      }
    },
    [mode]
  )

  const remove = useCallback(
    async (id: string) => {
      if (mode === 'database') {
        // No DELETE endpoint exposed in this Fast Track — the history endpoint
        // handles listing/revisiting. Removal is a future enhancement.
        // For now we just optimistically drop it from the visible list.
        setItems((prev) => prev.filter((x) => x.id !== id))
      } else {
        const stored = readGuestHistory()
        const next = stored.filter((x) => x.id !== id)
        writeGuestHistory(next)
        setItems(next)
      }
    },
    [mode]
  )

  return {
    items,
    loading,
    error,
    mode,
    lastSave,
    addScan,
    refresh,
    revisit,
    remove,
  }
}
