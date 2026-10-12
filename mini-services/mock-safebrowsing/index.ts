/**
 * Mock Google Safe Browsing v5 server — for integration testing ONLY.
 *
 * Listens on port 3042 and mimics the v5 `urls:search` endpoint. Behavior is
 * controlled by a keyword embedded in the URL being scanned (the `urls`
 * query parameter), so we can exercise every status path (match / no_match /
 * timeout / 429 / 500 / malformed) without a real Google API key.
 *
 *   URL being scanned contains "match"      → 200 with threats[]
 *   URL being scanned contains "nomatch"    → 200 with {}
 *   URL being scanned contains "empty"      → 200 with { threats: [] }
 *   URL being scanned contains "timeout"    → hangs (forces AbortController)
 *   URL being scanned contains "ratelimit"  → 429
 *   URL being scanned contains "servererr"  → 500
 *   URL being scanned contains "malformed"  → 200 with invalid JSON body
 *   otherwise                              → 200 with {} (no_match)
 *
 * This mirrors the real Google endpoint contract: the `urls` parameter holds
 * the URL being looked up, and `x-goog-api-key` carries the (mock) API key.
 */

const PORT = 3042

function decideMode(scannedUrl: string): string {
  const u = scannedUrl.toLowerCase()
  if (u.includes('match') && !u.includes('nomatch')) return 'match'
  if (u.includes('nomatch')) return 'no_match'
  if (u.includes('empty')) return 'empty_threats'
  if (u.includes('timeout')) return 'timeout'
  if (u.includes('ratelimit')) return 'rate_limited'
  if (u.includes('servererr')) return 'server_error'
  if (u.includes('malformed')) return 'malformed'
  return 'no_match'
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url)
    const scannedUrl = url.searchParams.get('urls') ?? ''
    const mode = decideMode(scannedUrl)

    // Log the decision so test output is debuggable. We never log the API key.
    console.log(`[mock-safebrowsing] mode=${mode} urls=${scannedUrl.slice(0, 60)}`)

    // Simulate slowness so the client's AbortController fires (6s timeout).
    if (mode === 'timeout') {
      await new Promise(() => {}) // never resolves; client aborts after 6s
      return new Response('', { status: 200 })
    }

    switch (mode) {
      case 'match':
        return new Response(
          JSON.stringify({
            threats: [
              {
                threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING'],
                expireTime: new Date(Date.now() + 3600_000).toISOString(),
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        )
      case 'no_match':
        // Google returns an empty object (or no `threats` field) when there
        // are no matches.
        return new Response(JSON.stringify({}), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      case 'empty_threats':
        return new Response(JSON.stringify({ threats: [] }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      case 'rate_limited':
        return new Response(JSON.stringify({ error: 'quotaExceeded' }), {
          status: 429,
          headers: { 'content-type': 'application/json' },
        })
      case 'server_error':
        return new Response('<html><body>500 Server Error</body></html>', {
          status: 500,
          headers: { 'content-type': 'text/html' },
        })
      case 'malformed':
        // 200 OK but the body is not valid JSON.
        return new Response('this is { not valid json', {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      default:
        return new Response(JSON.stringify({ unknownMode: mode }), {
          status: 400,
          headers: { 'content-type': 'application/json' },
        })
    }
  },
})

console.log(`[mock-safebrowsing] listening on http://localhost:${PORT}`)
console.log(`[mock-safebrowsing] URL keyword → mode: match | nomatch | empty | timeout | ratelimit | servererr | malformed`)

process.on('SIGINT', () => {
  server.stop()
  process.exit(0)
})
