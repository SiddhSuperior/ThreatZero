import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { SosProgressRecord } from '@/lib/sos/types'

/**
 * Cyber SOS progress store.
 *
 * ── Design ─────────────────────────────────────────────────────────────────
 *   • This store is the single in-memory source of truth for the SOS page.
 *   • For GUESTS it is persisted to localStorage (`threatzero-sos-progress`)
 *     via the zustand `persist` middleware — same pattern as the existing
 *     `progress-store.ts`. Guest progress is browser-local ONLY; the UI must
 *     label it as such and never claim it syncs to the database.
 *   • For SIGNED-IN users the server is authoritative: the page hydrates the
 *     store from `GET /api/sos/progress` and every mutation is mirrored
 *     through the API. The persisted localStorage copy stays in sync as a
 *     cache, but the `synced` flag (not persisted) tells the UI which
 *     provenance to display.
 *
 * Note: `synced` and `lastError` are deliberately NOT persisted — provenance
 * is a runtime property, not data.
 */

interface SosState {
  /** One record per scenario id (missing key = never started / reset). */
  records: Record<string, SosProgressRecord>
  /** True when records reflect server (database) state for a signed-in user. */
  synced: boolean
  /** Last honest sync/save error, surfaced by the UI. Null when healthy. */
  lastError: string | null

  /** Replace the whole map (used when hydrating from the server). */
  setRecords: (records: Record<string, SosProgressRecord>, synced: boolean) => void
  /** Insert or update a single record (optimistic local update). */
  upsertRecord: (record: SosProgressRecord) => void
  /** Remove a scenario's record (reset). */
  removeRecord: (scenarioId: string) => void
  setSynced: (synced: boolean) => void
  setLastError: (error: string | null) => void
}

export const useSosStore = create<SosState>()(
  persist(
    (set) => ({
      records: {},
      synced: false,
      lastError: null,

      setRecords: (records, synced) => set({ records, synced, lastError: null }),
      upsertRecord: (record) =>
        set((state) => ({
          records: { ...state.records, [record.scenarioId]: record },
        })),
      removeRecord: (scenarioId) =>
        set((state) => {
          const next = { ...state.records }
          delete next[scenarioId]
          return { records: next }
        }),
      setSynced: (synced) => set({ synced }),
      setLastError: (lastError) => set({ lastError }),
    }),
    {
      name: 'threatzero-sos-progress',
      storage: createJSONStorage(() => localStorage),
      // Persist only the data, never runtime flags.
      partialize: (state) => ({
        records: state.records,
      }),
    }
  )
)
