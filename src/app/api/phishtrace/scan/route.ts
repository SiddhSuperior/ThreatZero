import { NextResponse } from 'next/server'
import { z } from 'zod'
import { analyzeUrl } from '@/lib/phishtrace/engine'
import { EngineError, type RiskCategory, type ScanResult } from '@/lib/phishtrace/types'
import { lookupSafeBrowsing } from '@/lib/phishtrace/safe-browsing'
import { saveScanForUser, getAuthenticatedUserId } from '@/lib/phishtrace/storage'

/**
 * POST /api/phishtrace/scan
 *
 * Combined URL analysis endpoint:
 *   1. Validates & parses the submitted URL (Zod + heuristic engine).
 *   2. Runs the local deterministic heuristic engine (never throws for
 *      well-formed URLs; produces a 0–100 score and explainable evidence).
 *   3. Calls Google Safe Browsing v5 (`urls:search`) with a hard timeout.
 *   4. Merges the two layers into a `ScanResult` with a documented,
 *      deterministic rule for how a confirmed live threat affects the final
 *      score & category. The original heuristic score is ALWAYS preserved.
 *
 * ── Deterministic merge rule ────────────────────────────────────────────────
 *   • `threatIntel.status === 'match'`:
 *       finalScore        = max(heuristic.score, 95)
 *       finalRiskCategory = 'critical'
 *       finalRiskLabel    = 'confirmed threat'
 *       confirmedThreat   = true
 *   • any other status (no_match / unavailable / misconfigured / timeout /
 *     rate_limited / error):
 *       finalScore        = heuristic.score
 *       finalRiskCategory = heuristic.riskCategory
 *       finalRiskLabel    = heuristic.riskLabel
 *       confirmedThreat   = false
 *
 *   The heuristic assessment is the source of truth whenever there is no
 *   confirmed live match. A `no_match` from Google is NEVER treated as
 *   evidence of safety — only as the absence of a known match.
 *
 * ── Privacy & safety ────────────────────────────────────────────────────────
 *   • The API key is read from `process.env.GOOGLE_SAFE_BROWSING_API_KEY`
 *     exclusively on the server. Never `NEXT_PUBLIC_*`.
 *   • The submitted URL is sent to Google for lookup. The UI warns the user
 *     about this data sharing before they submit.
 *   • The URL is NEVER fetched, opened, or executed by our own code.
 *   • No API keys or full submitted URLs are logged.
 *   • If the API key is missing OR Google is unreachable, heuristic analysis
 *     still runs and the response explicitly reports that live verification
 *     was not completed.
 *
 * Status codes:
 *   200 — analysis succeeded (heuristic always; threat-intel best-effort)
 *   400 — invalid input (malformed JSON, missing/empty url, oversized body)
 *   422 — URL could not be parsed or uses an unsupported protocol
 *   500 — unexpected server error (heuristic engine blew up)
 */

const MAX_URL_LENGTH = 2048
const MAX_BODY_BYTES = 8 * 1024 // 8 KiB

const ScanSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, 'URL is required.')
    .max(MAX_URL_LENGTH, `URL must be at most ${MAX_URL_LENGTH} characters.`),
})

/**
 * Apply the documented deterministic merge rule to produce the final
 * score / category / label. The heuristic result itself is never mutated.
 */
function mergeLayers(
  heuristicScore: number,
  heuristicCategory: RiskCategory,
  heuristicLabel: string,
  threatMatched: boolean
): Pick<ScanResult, 'finalScore' | 'finalRiskCategory' | 'finalRiskLabel' | 'confirmedThreat'> {
  if (threatMatched) {
    // A confirmed live threat is treated as critical regardless of how few
    // heuristic rules fired. Floor at 95 so it is visibly distinct from a
    // heuristic-only "critical" (which tops out at 100 but may be lower).
    return {
      finalScore: Math.max(heuristicScore, 95),
      finalRiskCategory: 'critical',
      finalRiskLabel: 'confirmed threat',
      confirmedThreat: true,
    }
  }
  return {
    finalScore: heuristicScore,
    finalRiskCategory: heuristicCategory,
    finalRiskLabel: heuristicLabel,
    confirmedThreat: false,
  }
}

export async function POST(request: Request) {
  // ── 1. Guard against oversized payloads ──────────────────────────────
  const contentLength = request.headers.get('content-length')
  if (contentLength && Number.parseInt(contentLength, 10) > MAX_BODY_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Request body too large.',
        hint: `Maximum accepted size is ${MAX_BODY_BYTES} bytes.`,
      },
      { status: 400 }
    )
  }

  // ── 2. Parse JSON body (handle malformed JSON gracefully) ───────────
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: 'Invalid JSON body.',
        hint: 'Send a JSON object with a "url" field, e.g. { "url": "https://example.com" }.',
      },
      { status: 400 }
    )
  }

  // ── 3. Zod validation ────────────────────────────────────────────────
  const parsed = ScanSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Invalid input.',
        issues: parsed.error.issues.map((i) => ({
          path: i.path,
          message: i.message,
        })),
      },
      { status: 400 }
    )
  }

  // ── 4. Run the heuristic engine ──────────────────────────────────────
  let heuristic
  try {
    heuristic = analyzeUrl(parsed.data.url)
  } catch (e) {
    if (e instanceof EngineError) {
      return NextResponse.json(
        {
          ok: false,
          error: e.message,
          code: e.code,
        },
        { status: 422 }
      )
    }
    console.error('[phishtrace/scan] Unexpected heuristic engine error:', e)
    return NextResponse.json(
      {
        ok: false,
        error: 'An unexpected error occurred during analysis.',
      },
      { status: 500 }
    )
  }

  // ── 5. Live threat-intelligence lookup (best-effort, never throws) ─
  // We pass the engine's canonical href (already validated as http/https)
  // so Google receives a normalized URL. The lookup function handles every
  // failure mode internally and returns an honest ThreatIntelResult.
  const threatIntel = await lookupSafeBrowsing(heuristic.normalized.href)

  // ── 6. Deterministic merge ───────────────────────────────────────────
  const merged = mergeLayers(
    heuristic.score,
    heuristic.riskCategory,
    heuristic.riskLabel,
    threatIntel.status === 'match'
  )

  const result: ScanResult = {
    heuristic,
    threatIntel,
    ...merged,
  }

  // ── 7. Persist for authenticated users (best-effort, never blocks) ─
  // Guests never get a DB write — their history is handled client-side via
  // localStorage by the `useScanHistory` hook. If persistence fails we still
  // return 200 with the analysis, but set `persisted.saved = false` so the UI
  // can honestly report that the scan was not saved (and the client will fall
  // back to a localStorage copy).
  try {
    const userId = await getAuthenticatedUserId()
    if (userId) {
      const save = await saveScanForUser(userId, result)
      if (save.saved && save.scanId) {
        result.scanId = save.scanId
        result.persisted = { saved: true }
      } else {
        result.persisted = { saved: false, error: save.error }
      }
    } else {
      // Guest — no persistence attempted. The client stores a local copy.
      result.persisted = { saved: false }
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[phishtrace/scan] persistence threw:', msg)
    result.persisted = { saved: false, error: msg }
  }

  return NextResponse.json({ ok: true, result }, { status: 200 })
}

/**
 * GET — discovery endpoint. Documents the contract without exposing data.
 */
export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: 'POST /api/phishtrace/scan',
    contract: {
      method: 'POST',
      contentType: 'application/json',
      body: { url: 'string (http or https URL, max 2048 chars)' },
      response: {
        ok: 'boolean',
        result: {
          heuristic: {
            normalized: 'object',
            score: 'number (0-100)',
            riskCategory: 'string',
            riskLabel: 'string',
            evidence: 'array',
            recommendations: 'array',
            source: "'heuristic'",
            analyzedAt: 'ISO timestamp',
          },
          threatIntel: {
            source: "'safe_browsing_v5'",
            status:
              "'match' | 'no_match' | 'unavailable' | 'misconfigured' | 'timeout' | 'rate_limited' | 'error'",
            threatTypes: 'string[]',
            expireTime: 'string (ISO) | undefined',
            message: 'string',
            lookedUpAt: 'ISO timestamp',
          },
          finalScore: 'number (0-100)',
          finalRiskCategory: 'string',
          finalRiskLabel: 'string',
          confirmedThreat: 'boolean',
          scanId: 'string (UUID) — present only when saved server-side for an authenticated user',
          persisted: '{ saved: boolean; error?: string } — honest save outcome',
        },
      },
    },
    notes: [
      'Heuristic analysis always runs. Live Safe Browsing lookup is best-effort.',
      'A threatIntel status of "no_match" does NOT guarantee the URL is safe.',
      'A confirmed live match (status "match") forces finalRiskCategory = "critical".',
      'If GOOGLE_SAFE_BROWSING_API_KEY is missing, threatIntel.status = "misconfigured" and heuristic analysis is returned alone.',
      'The submitted URL is sent to Google for lookup — do not submit sensitive private URLs.',
      'Authenticated users: the scan is persisted to the phish_scans table (RLS-enforced). Guests: no DB write; history is client-side only.',
      'A failed DB save does NOT fail the scan — persisted.saved = false is returned honestly.',
    ],
  })
}
