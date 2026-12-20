/**
 * Cyber SOS — shared types used by the data module, the Zustand store, the
 * API routes, and the page component.
 *
 * The DB row shape lives in `src/types/database.ts` (`SosProgressRow` /
 * `SosProgressInsert`). `SosProgressRecord` is the client-facing projection.
 */

/** Coarse urgency band for a scenario card. */
export type SosSeverity = 'critical' | 'high' | 'elevated'

/** Mirrors the `sos_status` DB enum. */
export type SosStatus = 'in_progress' | 'completed' | 'reset'

/**
 * One ordered recovery action. Content NEVER asks the user for secrets
 * (passwords / OTPs / PINs) and never promises guaranteed recovery.
 */
export interface SosStep {
  /** Stable id persisted in `sos_progress.completed_steps` (e.g. 'otp-1'). */
  id: string
  title: string
  /** What to do, and why it matters. Practical, calm, specific. */
  detail: string
  /** True for the first time-critical actions (rendered with an urgency chip). */
  urgent?: boolean
  /** Optional official link-out (e.g. cybercrime.gov.in). */
  link?: { label: string; url: string }
}

/** Official reporting/help resource (India-focused where applicable). */
export interface SosResource {
  label: string
  description: string
  /** Call-to-action text, e.g. 'Call 1930' or 'Visit portal'. */
  action: string
  url?: string
}

/**
 * One complete incident-recovery scenario. Lives in `src/data/sos-scenarios.ts`
 * (a data module, not the page component) so editors can revise content
 * without touching UI code.
 */
export interface SosScenario {
  /** Stable id — persisted in `sos_progress.scenario_id` and localStorage. */
  id: string
  title: string
  /** One-line hook shown on the selection card. */
  tagline: string
  /** Longer description shown at the top of the checklist view. */
  description: string
  /** Coarse urgency band — drives the card color and the warning icon. */
  severity: SosSeverity
  /** Short urgency hint (e.g. 'Act within minutes') shown as a badge. */
  timeCritical: string
  /** Ordered recovery steps. */
  steps: SosStep[]
  /** Official reporting resources listed below the checklist. */
  resources: SosResource[]
  /** Explicit cautions — never claim guaranteed recovery. */
  warnings: string[]
  /** Honest note shown when the checklist is fully completed. */
  completionNote: string
}

/** Client-facing projection of one `sos_progress` row. */
export interface SosProgressRecord {
  scenarioId: string
  /** Array of completed step ids (order follows the scenario definition). */
  completedSteps: string[]
  /**
   * Index (0-based) of the first incomplete step, or `steps.length` when the
   * checklist is complete. Used to resume where the user left off.
   */
  currentStep: number
  status: SosStatus
  startedAt?: string
  updatedAt?: string
  completedAt?: string | null
  /** Where this record lives — honest provenance shown in the UI. */
  source: 'database' | 'local'
}

/** Response of `GET /api/sos/progress`. */
export interface SosProgressListResponse {
  ok: boolean
  records?: SosProgressRecord[]
  error?: string
}

/** Response of `POST /api/sos/progress` and `DELETE /api/sos/progress/[id]`. */
export interface SosProgressMutationResponse {
  ok: boolean
  record?: SosProgressRecord
  error?: string
}
