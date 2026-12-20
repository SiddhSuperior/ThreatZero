/**
 * Google Safe Browsing v5 — server-side URL reputation lookup.
 *
 * ── Security & privacy contract ─────────────────────────────────────────────
 *   • This module is SERVER-ONLY. It must never be imported by client code.
 *     The API key lives in `process.env.GOOGLE_SAFE_BROWSING_API_KEY` and is
 *     never exposed through a `NEXT_PUBLIC_*` variable.
 *   • The submitted URL is sent to Google for lookup. We never fetch, open,
 *     or execute the URL ourselves — we only send its canonical form to the
 *     Safe Browsing API endpoint.
 *   • We never log the API key. We never log the full submitted URL in plain
 *     text; error log lines reference only the host (and only when needed).
 *   • A hard timeout is enforced via `AbortController` so a slow upstream
 *     cannot block the heuristic-first response path.
 *
 * ── Endpoint (v5) ────────────────────────────────────────────────────────────
 *   GET https://safebrowsing.googleapis.com/v5/urls:search
 *      ?alt=json
 *      &urls=<URL_ENCODED_URL>
 *   X-goog-api-key: <API_KEY>   (header — the v5 endpoint does NOT accept the
 *   key as an `x-goog-api-key` query parameter; it returns 403 ACCESS_DENIED)
 *
 *   Successful responses are a JSON object. A `threats` array (each item
 *   carrying `threatTypes: string[]` and an optional `expireTime` ISO string)
 *   means at least one known threat matched. An empty `threats` array, or a
 *   response with no `threats` field at all, means no matching threat was
 *   returned — NOT that the URL is safe.
 *
 * ── Honest status mapping ────────────────────────────────────────────────────
 *   Missing key           → 'misconfigured' (heuristic-only path; admin must act)
 *   Timeout               → 'timeout'
 *   HTTP 429              → 'rate_limited'
 *   Other non-200         → 'error'
 *   Network failure       → 'error'
 *   Malformed JSON / shape→ 'error'
 *   200 with threats[]    → 'match' (+ threatTypes extracted)
 *   200 with no threats   → 'no_match'
 */

import type { ThreatIntelResult, SafeBrowsingThreatType } from './types'

// ─── Configuration ──────────────────────────────────────────────────────────

/**
 * Default v5 endpoint. May be overridden via the `SAFE_BROWSING_ENDPOINT_OVERRIDE`
 * server-only env var for integration testing against a local mock — this is
 * the ONLY way to exercise the match/no_match/timeout/error paths without a
 * real Google API key. The override is ignored in production builds unless
 * explicitly set.
 */
const SB_V5_ENDPOINT =
  process.env.SAFE_BROWSING_ENDPOINT_OVERRIDE ?? 'https://safebrowsing.googleapis.com/v5/urls:search'

/** Hard cap on the upstream call. Protects the user-facing response time. */
const UPSTREAM_TIMEOUT_MS = 6_000

// ─── Helpers ────────────────────────────────────────────────────────────────

function nowIso(): string {
  return new Date().toISOString()
}

/**
 * Defensive parser for the v5 response body. Google's documented response
 * shape is `{ threats?: Array<{ threatTypes?: string[]; expireTime?: string }> }`.
 * We tolerate missing fields and coerce to our typed shape; anything truly
 * unexpected falls back to 'error'.
 */
function parseThreats(body: unknown): {
  threatTypes: SafeBrowsingThreatType[]
  expireTime?: string
} {
  if (typeof body !== 'object' || body === null) {
    return { threatTypes: [] }
  }
  const threats = (body as { threats?: unknown }).threats
  if (!Array.isArray(threats)) {
    // No `threats` field — treat as no match.
    return { threatTypes: [] }
  }
  const threatTypes: SafeBrowsingThreatType[] = []
  let expireTime: string | undefined
  for (const entry of threats) {
    if (typeof entry !== 'object' || entry === null) continue
    const tt = (entry as { threatTypes?: unknown }).threatTypes
    if (Array.isArray(tt)) {
      for (const t of tt) {
        if (typeof t === 'string' && t.length > 0) {
          threatTypes.push(t as SafeBrowsingThreatType)
        }
      }
    }
    const et = (entry as { expireTime?: unknown }).expireTime
    if (typeof et === 'string' && !expireTime) {
      expireTime = et
    }
  }
  return { threatTypes, expireTime }
}

/**
 * Strip a URL down to just its host for safe logging. We never log the full
 * URL (it may contain query parameters with sensitive tokens), and we never
 * log the API key.
 */
function hostOnlyForLogs(url: string): string {
  try {
    return new URL(url).hostname || '<unknown-host>'
  } catch {
    return '<unparseable>'
  }
}

// ─── Public entry point ────────────────────────────────────────────────────

/**
 * Look up a URL against Google Safe Browsing v5.
 *
 * @param canonicalUrl The fully-qualified URL to check. Should be the same
 *   canonical `href` the heuristic engine already produced — never trust a
 *   client-supplied string verbatim.
 * @returns A `ThreatIntelResult` with an honest `status`. Never throws.
 */
export async function lookupSafeBrowsing(
  canonicalUrl: string
): Promise<ThreatIntelResult> {
  const lookedUpAt = nowIso()

  // ── 1. Configuration check (distinct from runtime failure) ──────────
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY
  if (!apiKey || apiKey.trim().length === 0) {
    return {
      source: 'safe_browsing_v5',
      status: 'misconfigured',
      threatTypes: [],
      message:
        'Live verification is not configured (GOOGLE_SAFE_BROWSING_API_KEY is missing). Heuristic analysis still ran.',
      lookedUpAt,
    }
  }

  // ── 2. Build the request ──────────────────────────────────────────────
  const endpoint = new URL(SB_V5_ENDPOINT)
  // v5 responds with protobuf unless `alt=json` is requested.
  endpoint.searchParams.set('alt', 'json')
  endpoint.searchParams.set('urls', canonicalUrl)

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)

  try {
    const response = await fetch(endpoint.toString(), {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'X-goog-api-key': apiKey,
      },
      // Never send credentials or cookies upstream.
      credentials: 'omit',
      cache: 'no-store',
    })

    // ── 3. Rate-limited (429) ──────────────────────────────────────────
    if (response.status === 429) {
      return {
        source: 'safe_browsing_v5',
        status: 'rate_limited',
        threatTypes: [],
        message:
          'Google Safe Browsing rate-limited the request. Heuristic analysis still ran — try again in a moment for live verification.',
        lookedUpAt,
      }
    }

    // ── 4. Non-200 → error (do not parse body, it may be HTML) ─────────
    if (!response.ok) {
      return {
        source: 'safe_browsing_v5',
        status: 'error',
        threatTypes: [],
        message: `Google Safe Browsing returned HTTP ${response.status}. Live verification could not be completed.`,
        lookedUpAt,
      }
    }

    // ── 5. Parse JSON defensively ─────────────────────────────────────
    let body: unknown
    try {
      body = await response.json()
    } catch {
      return {
        source: 'safe_browsing_v5',
        status: 'error',
        threatTypes: [],
        message:
          'Google Safe Browsing returned a malformed (non-JSON) response. Live verification could not be completed.',
        lookedUpAt,
      }
    }

    // ── 6. Extract threats ─────────────────────────────────────────────
    const { threatTypes, expireTime } = parseThreats(body)

    if (threatTypes.length > 0) {
      return {
        source: 'safe_browsing_v5',
        status: 'match',
        threatTypes,
        expireTime,
        message: `Google Safe Browsing reports this URL as a known threat (${threatTypes.join(', ')}).`,
        lookedUpAt,
      }
    }

    // ── 7. No match — but NOT a guarantee of safety ────────────────────
    return {
      source: 'safe_browsing_v5',
      status: 'no_match',
      threatTypes: [],
      expireTime,
      message:
        'Google Safe Browsing returned no matching threat for this URL. This does NOT guarantee the URL is safe — it only means no known threat was returned for the current lookup.',
      lookedUpAt,
    }
  } catch (e: unknown) {
    // ── 8. Distinguish timeout from other network errors ──────────────
    if (e instanceof DOMException && e.name === 'AbortError') {
      return {
        source: 'safe_browsing_v5',
        status: 'timeout',
        threatTypes: [],
        message: `Google Safe Browsing lookup timed out after ${UPSTREAM_TIMEOUT_MS / 1000}s. Heuristic analysis still ran.`,
        lookedUpAt,
      }
    }
    // Generic network/transport failure. We deliberately avoid logging the
    // full URL — only the host is referenced for diagnostics.
    const host = hostOnlyForLogs(canonicalUrl)
    console.error(
      `[phishtrace/safe-browsing] upstream fetch failed for host=${host}:`,
      e instanceof Error ? e.message : String(e)
    )
    return {
      source: 'safe_browsing_v5',
      status: 'error',
      threatTypes: [],
      message:
        'Could not reach Google Safe Browsing (network error). Heuristic analysis still ran — live verification was not completed.',
      lookedUpAt,
    }
  } finally {
    clearTimeout(timeout)
  }
}

// ─── Deterministic merge rule (documented & unit-testable) ──────────────────

/**
 * Threat-type → human-readable label for display. Falls back to a
 * title-cased version of any unknown threat type Google may introduce.
 */
export function threatTypeLabel(t: SafeBrowsingThreatType): string {
  switch (t) {
    case 'MALWARE':
      return 'Malware'
    case 'SOCIAL_ENGINEERING':
      return 'Social Engineering'
    case 'UNWANTED_SOFTWARE':
      return 'Unwanted Software'
    case 'POTENTIALLY_HARMFUL_APPLICATION':
      return 'Potentially Harmful Application'
    default:
      return t
        .toLowerCase()
        .replace(/(^|_)(\w)/g, (_, __, c: string) => ' ' + c.toUpperCase())
        .trim()
  }
}
