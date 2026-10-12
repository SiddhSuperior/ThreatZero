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
