import { NextResponse } from 'next/server'
import { z } from 'zod'
import { analyzeUrl } from '@/lib/phishtrace/engine'
import { EngineError } from '@/lib/phishtrace/types'

/**
 * POST /api/phishtrace/scan
 *
 * Heuristic URL analysis endpoint. Accepts a JSON body `{ url: string }` and
 * returns the structured heuristic result.
 *
 * IMPORTANT:
 *   - Analysis is purely heuristic — NO live threat intelligence is queried.
 *   - The result is labeled `source: 'heuristic'` to distinguish it from any
 *     future Safe Browsing integration.
 *   - The submitted URL is NEVER fetched, opened, or executed.
 *   - No scans are persisted in this phase.
 *
 * Status codes:
 *   200 — analysis succeeded
 *   400 — invalid input (malformed JSON, missing/empty url, oversized request)
 *   422 — URL could not be parsed or uses an unsupported protocol
 *   500 — unexpected server error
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
  try {
    const result = analyzeUrl(parsed.data.url)
    return NextResponse.json({ ok: true, result }, { status: 200 })
  } catch (e) {
    if (e instanceof EngineError) {
      const status = e.code === 'invalid_url' ? 422 : 422
      return NextResponse.json(
        {
          ok: false,
          error: e.message,
          code: e.code,
        },
        { status }
      )
    }
    // Unexpected — surface a generic 500, never leak stack details.
    console.error('[phishtrace/scan] Unexpected error:', e)
    return NextResponse.json(
      {
        ok: false,
        error: 'An unexpected error occurred during analysis.',
      },
      { status: 500 }
    )
  }
}

/**
 * GET — discovery endpoint. Documents the contract without exposing any data.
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
          normalized: 'object',
          score: 'number (0-100)',
          riskCategory: 'string',
          riskLabel: 'string',
          evidence: 'array',
          recommendations: 'array',
          source: "'heuristic'",
          analyzedAt: 'ISO timestamp',
        },
      },
    },
    note: 'Heuristic analysis only — no live threat intelligence is queried in this phase.',
  })
}
