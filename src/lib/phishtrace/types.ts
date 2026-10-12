/**
 * PhishTrace heuristic analysis engine — shared types.
 *
 * The engine is pure: it accepts a URL string and returns a structured
 * `HeuristicResult`. It performs NO network I/O and never claims a URL is
 * "verified safe" or "verified malicious" — only that heuristics did or did
 * not trigger. Live threat-intelligence integration (Safe Browsing v5) is
 * a separate concern handled outside this module.
 */

/** Severity band for a single triggered rule. */
export type Severity = 'info' | 'low' | 'medium' | 'high' | 'critical'

/** Risk category summarizing the overall heuristic verdict. */
export type RiskCategory = 'clean' | 'low_risk' | 'suspicious' | 'high_risk' | 'critical'

/**
 * A single piece of evidence explaining why a rule contributed to the score.
 * Every score contribution MUST have a corresponding evidence entry so the
 * result is fully explainable.
 */
export interface Evidence {
  /** Stable machine-readable rule id, e.g. 'ip_host'. */
  rule: string
  /** Human-readable title of the rule. */
  title: string
  /** What was detected, referencing the specific input that triggered it. */
  description: string
  /** Severity band for display purposes. */
  severity: Severity
  /** Score points contributed (positive integer). The sum equals `score`. */
  contribution: number
}

/**
 * Normalized representation of the analyzed URL. Always derived server-side
 * from the submitted input — never trusted from the client.
 */
export interface NormalizedUrl {
  /** Original string exactly as submitted by the client. */
  raw: string
  /** Canonicalized URL (lowercased scheme + host, default port stripped). */
  href: string
  /** Lowercased hostname without port. */
  host: string
  /** Pathname including leading '/'. */
  pathname: string
  /** Lowercased protocol including trailing ':', e.g. 'https:'. */
  protocol: string
  /** Whether the URL uses HTTPS (true) or HTTP (false). */
  secure: boolean
}

/**
 * Structured result returned by the engine. The `score` is always the exact
 * sum of every `evidence[].contribution`, capped at 100.
 */
export interface HeuristicResult {
  normalized: NormalizedUrl
  /** Final heuristic risk score from 0–100. */
  score: number
  /** Risk category derived from the score. */
  riskCategory: RiskCategory
  /** One word for quick display. */
  riskLabel: string
  /** Every triggered rule, with its contribution. Length ≥ 0. */
  evidence: Evidence[]
  /** Actionable, cautious recommendations. Never claims safety. */
  recommendations: string[]
  /** Provenance marker — always 'heuristic' (never 'verified_intel'). */
  source: 'heuristic'
  /** ISO timestamp of analysis. */
  analyzedAt: string
}

/**
 * Engine-level error categories. The API route maps these to HTTP status codes.
 */
export type EngineErrorCode = 'invalid_url' | 'unsupported_protocol'

export class EngineError extends Error {
  readonly code: EngineErrorCode
  constructor(code: EngineErrorCode, message: string) {
    super(message)
    this.name = 'EngineError'
    this.code = code
  }
}

// ─── Threat-intelligence layer (Google Safe Browsing v5) ────────────────────

/**
 * Lookup status for the live threat-intelligence check. Each value maps to a
 * distinct, honest situation the UI must be able to communicate:
 *
 *   'match'         — Google returned one or more threat entries for this URL.
 *   'no_match'      — Google responded successfully with NO matching threat.
 *                     This does NOT guarantee safety — only that no match was
 *                     returned for the current lookup.
 *   'unavailable'    — The API key is missing or the service could not be
 *                     reached. Heuristic analysis still ran. The user is told
 *                     live verification was NOT completed.
 *   'misconfigured'  — The API key is missing entirely (a distinct, fixable
 *                     admin-side issue).
 *   'timeout'        — The upstream call exceeded the timeout window.
 *   'rate_limited'   — Google returned 429. Distinct from other failures so
 *                     the UI can suggest retrying later.
 *   'error'          — Any other upstream failure (non-200, malformed body,
 *                     network error, unexpected exception).
 */
export type ThreatIntelStatus =
  | 'match'
  | 'no_match'
  | 'unavailable'
  | 'misconfigured'
  | 'timeout'
  | 'rate_limited'
  | 'error'

/**
 * Google Safe Browsing v5 threat-type taxonomy. We surface the raw enum labels
 * returned by Google (translated to title-case for display) so users see the
 * authoritative classification rather than an interpretation.
 *
 * Reference values:
 *   MALWARE, SOCIAL_ENGINEERING, UNWANTED_SOFTWARE, POTENTIALLY_HARMFUL_APPLICATION
 */
export type SafeBrowsingThreatType =
  | 'MALWARE'
  | 'SOCIAL_ENGINEERING'
  | 'UNWANTED_SOFTWARE'
  | 'POTENTIALLY_HARMFUL_APPLICATION'
  | (string & {}) // tolerate unknown future types Google may add

/**
 * Structured result of a single Safe Browsing v5 lookup. This layer is always
 * separate from the heuristic layer — the heuristic result is NEVER mutated
 * by a threat-intel outcome. The two are merged deterministically at the API
 * boundary into a `ScanResult`.
 */
export interface ThreatIntelResult {
  /** Provenance marker — always 'safe_browsing_v5'. */
  source: 'safe_browsing_v5'
  /** Honest lookup outcome — see {@link ThreatIntelStatus}. */
  status: ThreatIntelStatus
  /** Threat types returned by Google when status === 'match'. Empty otherwise. */
  threatTypes: SafeBrowsingThreatType[]
  /** Expiry time of the threat match as reported by Google, if present. */
  expireTime?: string
  /** Human-readable explanation of the status for display in the UI. */
  message: string
  /** ISO timestamp of the lookup attempt. */
  lookedUpAt: string
}

// ─── Combined scan result ───────────────────────────────────────────────────

/**
 * Final combined result returned by `/api/phishtrace/scan`. Always carries the
 * untouched heuristic result plus the live threat-intel layer (which may be
 * `unavailable` if the key is missing or Google was unreachable).
 *
 * Deterministic merge rule (documented and applied at the API boundary):
 *   - If `threatIntel.status === 'match'`, the URL is treated as a confirmed
 *     known threat. `finalScore` becomes `Math.max(heuristic.score, 95)` and
 *     `finalRiskCategory` becomes `'critical'`.
 *   - In every other case (no_match, unavailable, timeout, error, …) the
 *     `finalScore` equals `heuristic.score` and `finalRiskCategory` equals
 *     `heuristic.riskCategory`. The heuristic assessment is the source of
 *     truth.
 *
 * The original heuristic score and category are ALWAYS preserved unchanged on
 * the `heuristic` field so the UI can show both assessments separately.
 */
export interface ScanResult {
  /** Untouched heuristic analysis. */
  heuristic: HeuristicResult
  /** Live threat-intelligence lookup outcome (never null). */
  threatIntel: ThreatIntelResult
  /** Final risk score after the deterministic merge rule. */
  finalScore: number
  /** Final risk category after the deterministic merge rule. */
  finalRiskCategory: RiskCategory
  /** Final human-readable label after the deterministic merge rule. */
  finalRiskLabel: string
  /** True iff a live threat-intel match was returned. */
  confirmedThreat: boolean
  /**
   * Set when the scan was persisted server-side for an authenticated user.
   * Absent for guests (localStorage only) or when persistence failed. The UI
   * must not assume a scan was saved unless this field is present.
   */
  scanId?: string
  /**
   * Server-side persistence outcome. `saved: false` (with an `error` reason)
   * is returned when a database write fails so the UI can surface an honest
   * message rather than falsely claiming the scan was recorded.
   */
  persisted?: { saved: boolean; error?: string }
}

// ─── Scan history ───────────────────────────────────────────────────────────

/**
 * A lightweight entry in the scan-history list (one row per past scan).
 * Used by the recent-scans panel and the paginated history endpoint.
 *
 * The full `ScanResult` is NOT embedded in list items to keep the payload
 * small. To revisit a report's details, fetch it by id (see
 * `ScanHistoryDetail`) or re-run the scan.
 */
export interface ScanHistoryItem {
  /** UUID primary key (DB) or a synthetic id (localStorage for guests). */
  id: string
  /** Raw URL as submitted by the user. */
  url: string
  /** Canonicalized URL from the heuristic engine. */
  normalizedUrl: string
  /** Lowercased hostname (may be null for rare inputs). */
  host: string | null
  /** Final merged risk score 0–100. */
  finalScore: number
  /** Final merged risk category. */
  finalRiskCategory: RiskCategory
  /** Final merged label, e.g. 'clean' | 'confirmed threat'. */
  finalRiskLabel: string
  /** DB `intel_status` enum — a coarse summary of the threat-intel layer. */
  intelStatus: 'unavailable' | 'checked_clean' | 'checked_threat' | 'error'
  /** Human-readable verdict line. */
  verdict: string
  /** ISO timestamp the scan was created. */
  createdAt: string
  /** Whether this item came from the server DB (true) or localStorage (false). */
  source: 'database' | 'local'
}

/**
 * Full history detail: a `ScanHistoryItem` plus the complete `ScanResult`
 * reconstructed from the stored JSONB columns, so the UI can re-render the
 * full report without re-running the scan.
 */
export interface ScanHistoryDetail extends ScanHistoryItem {
  /** The full reconstructed scan result (heuristic + threatIntel + merge). */
  result: ScanResult
}

/**
 * Paginated history response shape returned by `GET /api/phishtrace/history`.
 */
export interface ScanHistoryPage {
  items: ScanHistoryItem[]
  page: number
  pageSize: number
  total: number
  hasMore: boolean
}
