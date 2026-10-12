/**
 * PhishTrace heuristic analysis engine.
 *
 * Pure module: no network I/O, no side effects, no global state. Accepts a
 * raw URL string and returns a fully explainable `HeuristicResult`.
 *
 * ── Scoring rules ──────────────────────────────────────────────────────────
 * Each rule that triggers adds a fixed contribution to the score:
 *   RULE                       CONTRIBUTION  SEVERITY
 *   ─────────────────────────  ────────────  ────────
 *   unsupported_protocol       (rejects)     —
 *   invalid_url                (rejects)     —
 *   insecure_http              +8            low
 *   ip_host                    +25           high
 *   embedded_credentials       +20           high
 *   url_shortener              +12           medium
 *   excessive_subdomains       +10           medium
 *   punycode_idn               +15           medium
 *   misleading_subdomain       +20           high
 *   lookalike_domain           +25           high
 *   suspicious_tld             +15           medium
 *   excessive_path_depth       +6            low
 *   long_url                   +6            low
 *   many_query_params          +5            info
 *   hex_or_encoded_host        +10           medium
 *   non_ascii_host             +8            low
 *
 * Score is capped at 100. The result's `score` always equals the sum of all
 * `evidence[].contribution` values (after capping).
 *
 * IMPORTANT: A low score does NOT mean the URL is safe. It means no heuristic
 * rule fired. The recommendations always advise independent verification.
 */

import {
  EngineError,
  type Evidence,
  type HeuristicResult,
  type NormalizedUrl,
  type RiskCategory,
  type Severity,
} from './types'

// Re-export for convenient single-import usage by callers.
export { EngineError } from './types'
export type { HeuristicResult, Evidence, NormalizedUrl, RiskCategory, Severity } from './types'

// ─── Constants ──────────────────────────────────────────────────────────────

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:'])

/** Common URL-shortener domains. Not exhaustive. */
const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'rebrand.ly', 'cutt.ly', 'shorturl.at', 'rb.gy', 'tiny.cc', 'lnkd.in',
  'shorte.st', 'adf.ly', 'soo.gd', 's2r.co', 'v.gd', 'qr.ae', 'x.co',
  'tiny.ie', 'snip.ly', 's.id', 'trib.al', 'po.st', 'lnk.to',
])

/**
 * TLDs frequently abused for phishing/throwaway registration. Sourced from
 * common threat-intel observations; not exhaustive.
 */
const SUSPICIOUS_TLDS = new Set([
  '.xyz', '.top', '.click', '.country', '.stream', '.gdn', '.racing',
  '.bid', '.win', '.review', '.trade', '.date', '.party', '.download',
  '.science', '.work', '.loan', '.men', '.click', '.link', '.kim',
  '.rest', '.cf', '.gq', '.ml', '.tk', '.ga', '.buzz', '.icu', '.monster',
  '.cyou', '.sbs', '.autos', '.quest', '.watches', '.fit',
])

/**
 * Well-known brands whose names are frequently impersonated. We check for
 * lookalike variants (typo-squatting) against these.
 */
const LOOKALIKE_BRANDS: ReadonlyArray<{ brand: string; domains: string[] }> = [
  { brand: 'paypal', domains: ['paypal.com'] },
  { brand: 'google', domains: ['google.com', 'accounts.google.com'] },
  { brand: 'microsoft', domains: ['microsoft.com', 'login.microsoftonline.com', 'live.com', 'outlook.com'] },
  { brand: 'apple', domains: ['apple.com', 'icloud.com'] },
  { brand: 'amazon', domains: ['amazon.com', 'amazon.co.uk', 'amazon.in', 'amazon.de'] },
  { brand: 'facebook', domains: ['facebook.com'] },
  { brand: 'instagram', domains: ['instagram.com'] },
  { brand: 'netflix', domains: ['netflix.com'] },
  { brand: 'github', domains: ['github.com'] },
  { brand: 'linkedin', domains: ['linkedin.com'] },
  { brand: 'twitter', domains: ['twitter.com', 'x.com'] },
  { brand: 'whatsapp', domains: ['whatsapp.com'] },
  { brand: 'dropbox', domains: ['dropbox.com'] },
  { brand: 'adobe', domains: ['adobe.com'] },
  { brand: 'office365', domains: ['office.com', 'office365.com'] },
  { brand: 'outlook', domains: ['outlook.com', 'outlook.live.com'] },
  { brand: 'gmail', domains: ['gmail.com', 'mail.google.com'] },
  { brand: 'yahoo', domains: ['yahoo.com'] },
  { brand: 'instagram', domains: ['instagram.com'] },
  { brand: 'bankofamerica', domains: ['bankofamerica.com'] },
  { brand: 'wellsfargo', domains: ['wellsfargo.com'] },
  { brand: 'chase', domains: ['chase.com'] },
  { brand: 'hsbc', domains: ['hsbc.com'] },
  { brand: 'sbi', domains: ['onlinesbi.com', 'sbicard.com'] },
  { brand: 'hdfc', domains: ['hdfcbank.com'] },
  { brand: 'icici', domains: ['icicibank.com'] },
  { brand: 'axisbank', domains: ['axisbank.com'] },
  { brand: 'paytm', domains: ['paytm.com'] },
  { brand: 'phonepe', domains: ['phonepe.com'] },
  { brand: 'gpay', domains: ['pay.google.com'] },
  { brand: 'irctc', domains: ['irctc.co.in'] },
  { brand: 'irs', domains: ['irs.gov'] },
  { brand: 'dhl', domains: ['dhl.com'] },
  { brand: 'fedex', domains: ['fedex.com'] },
  { brand: 'ups', domains: ['ups.com'] },
  { brand: 'steam', domains: ['steampowered.com', 'steamcommunity.com'] },
  { brand: 'binance', domains: ['binance.com'] },
  { brand: 'coinbase', domains: ['coinbase.com'] },
  { brand: 'metamask', domains: ['metamask.io'] },
  { brand: 'discord', domains: ['discord.com'] },
]

// ─── Helpers ───────────────────────────────────────────────────────────────

const isIpv4 = (host: string): boolean => {
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (!m) return false
  return m.slice(1).every((octet) => {
    const n = Number(octet)
    return n >= 0 && n <= 255 && String(n) === octet
  })
}

const isIpv6 = (host: string): boolean => {
  // Strip surrounding brackets used in URLs for IPv6 hosts.
  const h = host.replace(/^\[/, '').replace(/\]$/, '')
  // Very permissive IPv6 check: must contain a colon and only valid hex chars.
  if (!h.includes(':')) return false
  return /^[0-9a-fA-F:.]+$/.test(h) && h.split(':').length >= 2
}

/** Levenshtein distance for short strings (typo-squatting detection). */
function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (m === 0) return n
  if (n === 0) return m
  const prev = new Array<number>(n + 1)
  const curr = new Array<number>(n + 1)
  for (let j = 0; j <= n; j++) prev[j] = j
  for (let i = 1; i <= m; i++) {
    curr[0] = i
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j]
  }
  return prev[n]
}

/**
 * Detect lookalike domains by comparing the registered domain against known
 * brand names using a small edit-distance threshold. Returns the matched
 * brand if the host is suspiciously similar but not an exact match.
 */
function detectLookalike(host: string): { brand: string; brandDomain: string; distance: number } | null {
  if (isIpv4(host) || isIpv6(host)) return null

  const labels = host.split('.')
  if (labels.length < 2) return null
  const tld = labels[labels.length - 1]
  const sld = labels[labels.length - 2]

  for (const { brand, domains } of LOOKALIKE_BRANDS) {
    const brandDomain = domains[0]

    // 1) Check the SLD against each brand's SLD (typo-squatting on the
    //    second-level domain itself, e.g. "paypa1.com" vs "paypal.com").
    for (const candidateDomain of domains) {
      const brandLabels = candidateDomain.split('.')
      const brandSld = brandLabels[brandLabels.length - 2]
      const brandTld = brandLabels[brandLabels.length - 1]

      const sldDistance = levenshtein(sld.toLowerCase(), brandSld.toLowerCase())

      if (sldDistance === 0 && tld.toLowerCase() === brandTld.toLowerCase()) {
        // Exact match — not a lookalike.
        continue
      }

      // SLD within edit distance 1–2 of a brand SLD → likely typosquat.
      if (sldDistance > 0 && sldDistance <= 2) {
        return { brand, brandDomain: candidateDomain, distance: sldDistance }
      }

      // Different TLD but identical SLD → also suspicious (e.g. "google.xyz").
      if (sldDistance === 0 && tld.toLowerCase() !== brandTld.toLowerCase()) {
        return { brand, brandDomain: candidateDomain, distance: 0 }
      }
    }

    // 2) Check every label in the host (including subdomains) for typo-squat
    //    matches against the brand name itself. This catches cases like
    //    "paypa1-secure-login.verify-account.xyz" where a subdomain label
    //    contains a near-miss of the brand name. We also split labels on
    //    hyphens so "paypa1-secure-login" is checked token-by-token.
    const lowerBrand = brand.toLowerCase()
    // Tighten the edit-distance threshold for short brand names to avoid
    // false positives (e.g. "bit" vs "sbi" is distance 2 but unrelated).
    const maxDistance = lowerBrand.length <= 4 ? 1 : 2
    for (const label of labels) {
      // Split on hyphens so multi-word subdomains are checked per token.
      const tokens = label.toLowerCase().split(/[-_.]/)
      for (const token of tokens) {
        if (token.length < lowerBrand.length - 1) continue
        const dist = levenshtein(token, lowerBrand)
        if (dist > 0 && dist <= maxDistance) {
          const isLegit = domains.some((d) => host === d || host.endsWith(`.${d}`))
          if (!isLegit) {
            return { brand, brandDomain, distance: dist }
          }
        }
      }
    }

    // 3) Substring check: brand name embedded in a label longer than the brand
    //    (e.g. "secure-paypal-login" contains "paypal").
    if (sld.length > brand.length + 2 && sld.toLowerCase().includes(brand)) {
      return { brand, brandDomain, distance: -1 }
    }
    // Also check subdomain labels for embedded brand names.
    for (const label of labels.slice(0, -2)) {
      if (label.length > brand.length + 2 && label.toLowerCase().includes(brand)) {
        return { brand, brandDomain, distance: -1 }
      }
    }
  }

  return null
}

// ─── Engine ────────────────────────────────────────────────────────────────

/**
 * Analyze a raw URL string and return a structured heuristic result.
 *
 * @throws {EngineError} with code `invalid_url` or `unsupported_protocol`
 *   if the URL cannot be parsed or uses a non-HTTP(S) protocol.
 */
export function analyzeUrl(rawUrl: string): HeuristicResult {
  if (typeof rawUrl !== 'string' || rawUrl.length === 0) {
    throw new EngineError('invalid_url', 'URL must be a non-empty string.')
  }

  // Trim leading/trailing whitespace. The global WHATWG `URL` parser is
  // quite lenient; we add a few sanity checks of our own.
  const trimmed = rawUrl.trim()

  // Reject obvious protocol-relative or schemeless inputs unless they parse
  // cleanly as an absolute URL.
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    // Try prepending https:// as a last-resort convenience only if the input
    // clearly starts with a domain-like token. Otherwise reject outright.
    if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(trimmed)) {
      try {
        parsed = new URL(`https://${trimmed}`)
      } catch {
        throw new EngineError('invalid_url', `Could not parse URL: ${trimmed}`)
      }
    } else {
      throw new EngineError('invalid_url', `Could not parse URL: ${trimmed}`)
    }
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    throw new EngineError(
      'unsupported_protocol',
      `Protocol '${parsed.protocol.replace(':', '')}' is not supported. Only HTTP and HTTPS URLs are analyzed.`
    )
  }

  const host = parsed.hostname.toLowerCase()
  if (!host) {
    throw new EngineError('invalid_url', 'URL is missing a hostname.')
  }

  // ── Build normalized URL ──────────────────────────────────────────────
  const normalized: NormalizedUrl = {
    raw: rawUrl,
    href: parsed.href,
    host,
    pathname: parsed.pathname || '/',
    protocol: parsed.protocol,
    secure: parsed.protocol === 'https:',
  }

  const evidence: Evidence[] = []

  const addEvidence = (
    rule: string,
    title: string,
    description: string,
    severity: Severity,
    contribution: number
  ) => {
    evidence.push({ rule, title, description, severity, contribution: Math.max(0, contribution) })
  }

  // ── Rule: insecure_http ───────────────────────────────────────────────
  if (!normalized.secure) {
    addEvidence(
      'insecure_http',
      'Insecure HTTP protocol',
      'The URL uses HTTP instead of HTTPS. Data submitted to this site is sent in cleartext and can be intercepted.',
      'low',
      8
    )
  }

  // ── Rule: ip_host ────────────────────────────────────────────────────
  const isIpAddress = isIpv4(host) || isIpv6(host)
  if (isIpAddress) {
    addEvidence(
      'ip_host',
      'Raw IP address as host',
      `The URL points directly to an IP address (${host}) instead of a domain name. Legitimate services rarely ask users to visit IPs directly.`,
      'high',
      25
    )
  }

  // ── Rule: embedded_credentials ───────────────────────────────────────
  if (parsed.username || parsed.password) {
    const cred = parsed.password ? `${parsed.username}:***` : parsed.username
    addEvidence(
      'embedded_credentials',
      'Embedded credentials in URL',
      `The URL contains userinfo ('${cred}@'). This is a classic phishing trick to disguise the real destination behind a trusted-looking prefix.`,
      'high',
      20
    )
  }

  // ── Rule: url_shortener ──────────────────────────────────────────────
  const registeredDomain = getRegisteredDomain(host)
  if (URL_SHORTENERS.has(registeredDomain)) {
    addEvidence(
      'url_shortener',
      'URL shortener detected',
      `The host '${registeredDomain}' is a URL-shortening service. Shorteners hide the true destination and are frequently abused to bypass security filters.`,
      'medium',
      12
    )
  }

  // ── Rule: excessive_subdomains ───────────────────────────────────────
  const labels = host.split('.')
  // Don't count "www" or the public-suffix labels toward the threshold.
  const meaningfulLabels = labels.filter((l) => l !== 'www')
  if (meaningfulLabels.length >= 5) {
    addEvidence(
      'excessive_subdomains',
      'Excessive subdomain depth',
      `The host has ${meaningfulLabels.length} labels ('${host}'). Deep nesting is sometimes used to hide a misleading brand name inside a long subdomain chain.`,
      'medium',
      10
    )
  }

  // ── Rule: punycode_idn ────────────────────────────────────────────────
  // Punycode-encoded labels start with "xn--" and are used to represent
  // internationalized domain names (IDNs) — a common homoglyph attack vector.
  const punycodeLabel = labels.find((l) => l.startsWith('xn--'))
  if (punycodeLabel) {
    addEvidence(
      'punycode_idn',
      'Punycode (IDN) domain',
      `The host contains a punycode-encoded label ('${punycodeLabel}'). Internationalized domain names can be used to create homoglyph lookalikes (e.g. аpple.com using Cyrillic 'а').`,
      'medium',
      15
    )
  }

  // ── Rule: non_ascii_host ──────────────────────────────────────────────
  // Catch IDNs that the URL parser didn't punycode-encode (rare but possible).
  const hasNonAscii = /[^\x00-\x7F]/.test(host)
  if (hasNonAscii) {
    addEvidence(
      'non_ascii_host',
      'Non-ASCII characters in hostname',
      'The hostname contains non-ASCII characters. These can be used to create visually identical lookalike domains using different Unicode code points.',
      'low',
      8
    )
  }

  // ── Rule: hex_or_encoded_host ─────────────────────────────────────────
  if (/%[0-9a-fA-F]{2}/.test(host) || /^0x[0-9a-fA-F]+$/.test(labels[0])) {
    addEvidence(
      'hex_or_encoded_host',
      'Percent-encoded or hex host',
      'The hostname contains percent-encoded or hexadecimal sequences. This is unusual and may be an attempt to obfuscate the true destination.',
      'medium',
      10
    )
  }

  // ── Rule: misleading_subdomain ───────────────────────────────────────
  // Detect when a known brand name appears as a subdomain of an unrelated
  // domain, e.g. "paypal.com.security-check.xyz".
  if (!isIpAddress && labels.length >= 3) {
    for (const { brand, domains } of LOOKALIKE_BRANDS) {
      for (const brandDomain of domains) {
        const brandSld = brandDomain.split('.').slice(-2)[0]
        const brandTld = brandDomain.split('.').slice(-1)[0]
        // Build the expected exact-match host for the brand.
        const exactBrandHost = `${brandSld}.${brandTld}`

        // If the URL's registered domain is NOT the brand, but a brand name
        // appears anywhere in the host, flag it.
        if (registeredDomain !== exactBrandHost && registeredDomain !== brandDomain) {
          // Check if any label equals the brand SLD exactly (misleading).
          if (labels.some((l) => l.toLowerCase() === brandSld.toLowerCase())) {
            // Avoid double-counting if lookalike_domain below will catch it.
            if (!evidence.some((e) => e.rule === 'lookalike_domain')) {
              addEvidence(
                'misleading_subdomain',
                'Brand name embedded in subdomain',
                `The hostname contains '${brandSld}' as a subdomain of '${registeredDomain}', not '${exactBrandHost}'. Attackers embed trusted brand names in subdomains to impersonate them.`,
                'high',
                20
              )
            }
            break
          }
        }
      }
    }
  }

  // ── Rule: lookalike_domain ────────────────────────────────────────────
  if (!isIpAddress) {
    const lookalike = detectLookalike(host)
    if (lookalike) {
      const detail =
        lookalike.distance === -1
          ? `The hostname contains the brand name '${lookalike.brand}' but is not the legitimate '${lookalike.brandDomain}'.`
          : lookalike.distance === 0
            ? `The second-level domain matches '${lookalike.brand}' but uses a different TLD than the legitimate '${lookalike.brandDomain}'.`
            : `The hostname is a near-match (edit distance ${lookalike.distance}) for the brand '${lookalike.brand}' (legitimate: '${lookalike.brandDomain}'). This is a common typosquatting pattern.`
      addEvidence(
        'lookalike_domain',
        'Lookalike / typosquatted domain',
        detail,
        'high',
        25
      )
    }
  }

  // ── Rule: suspicious_tld ──────────────────────────────────────────────
  const tld = `.${labels[labels.length - 1].toLowerCase()}`
  if (labels.length >= 2 && SUSPICIOUS_TLDS.has(tld)) {
    addEvidence(
      'suspicious_tld',
      'Frequently-abused TLD',
      `The top-level domain '${tld}' is commonly used in phishing and throwaway registrations. Treat with extra caution.`,
      'medium',
      15
    )
  }

  // ── Rule: excessive_path_depth ───────────────────────────────────────
  const pathSegments = normalized.pathname.split('/').filter((s) => s.length > 0)
  if (pathSegments.length >= 5) {
    addEvidence(
      'excessive_path_depth',
      'Deeply nested path',
      `The URL path has ${pathSegments.length} segments. Excessive path depth is sometimes used to hide malicious resources or make a URL look legitimate.`,
      'low',
      6
    )
  }

  // ── Rule: long_url ───────────────────────────────────────────────────
  if (normalized.href.length > 120) {
    addEvidence(
      'long_url',
      'Unusually long URL',
      `The URL is ${normalized.href.length} characters long. Very long URLs can hide the true destination and evade scanning.`,
      'low',
      6
    )
  }

  // ── Rule: many_query_params ──────────────────────────────────────────
  const paramCount = Array.from(parsed.searchParams.keys()).length
  if (paramCount >= 6) {
    addEvidence(
      'many_query_params',
      'Many query parameters',
      `The URL has ${paramCount} query parameters. While not always malicious, excessive parameters can be used for tracking or to obscure payload data.`,
      'info',
      5
    )
  }

  // ── Compute score (capped at 100) ─────────────────────────────────────
  const uncapped = evidence.reduce((sum, e) => sum + e.contribution, 0)
  const score = Math.min(100, uncapped)

  // ── Risk category & label ────────────────────────────────────────────
  let riskCategory: RiskCategory
  let riskLabel: string
  if (score === 0) {
    riskCategory = 'clean'
    riskLabel = 'clean'
  } else if (score <= 15) {
    riskCategory = 'low_risk'
    riskLabel = 'low risk'
  } else if (score <= 40) {
    riskCategory = 'suspicious'
    riskLabel = 'suspicious'
  } else if (score <= 70) {
    riskCategory = 'high_risk'
    riskLabel = 'high risk'
  } else {
    riskCategory = 'critical'
    riskLabel = 'critical'
  }

  // ── Recommendations (never claim safety) ─────────────────────────────
  const recommendations: string[] = []
  if (score === 0) {
    recommendations.push('No suspicious URL patterns were detected. This does NOT guarantee the URL is safe — always verify the source independently before entering credentials.')
  } else {
    recommendations.push('Multiple suspicious URL patterns were detected. Do not enter credentials, personal information, or payment details on this page.')
  }
  if (!normalized.secure) {
    recommendations.push('This URL uses HTTP, not HTTPS. Avoid submitting any sensitive data over an unencrypted connection.')
  }
  if (evidence.some((e) => e.rule === 'lookalike_domain' || e.rule === 'misleading_subdomain')) {
    recommendations.push('This URL appears to impersonate a well-known brand. Navigate to the service directly by typing its known address into your browser instead of clicking this link.')
  }
  if (evidence.some((e) => e.rule === 'ip_host')) {
    recommendations.push('The URL points to a raw IP address. Legitimate services use domain names — treat with high suspicion.')
  }
  if (evidence.some((e) => e.rule === 'embedded_credentials')) {
    recommendations.push('The URL contains embedded credentials. This is a known phishing technique — never trust a URL of the form user:pass@host.')
  }
  if (evidence.some((e) => e.rule === 'url_shortener')) {
    recommendations.push('This URL uses a shortener. Expand it with a preview tool (e.g. add "+" to the URL) before visiting.')
  }
  recommendations.push('If you already interacted with this URL, change any credentials you entered and run a malware scan.')

  return {
    normalized,
    score,
    riskCategory,
    riskLabel,
    evidence,
    recommendations,
    source: 'heuristic',
    analyzedAt: new Date().toISOString(),
  }
}

/**
 * Extract the registrable domain (e.g. "login.paypal.com" → "paypal.com",
 * "a.b.co.uk" → "b.co.uk") using a simplified public-suffix approximation.
 * For unknown multi-part suffixes this falls back to last-two-labels.
 */
function getRegisteredDomain(host: string): string {
  const labels = host.split('.')
  if (labels.length <= 2) return host

  // Well-known two-label suffixes (not exhaustive — covers common cases).
  const twoLabelSuffixes = new Set([
    'co.uk', 'ac.uk', 'gov.uk', 'org.uk', 'co.in', 'gov.in', 'ac.in',
    'com.au', 'net.au', 'co.jp', 'co.kr', 'com.br', 'com.cn', 'com.hk',
    'com.sg', 'com.mx', 'co.za', 'co.nz',
  ])

  const lastTwo = `${labels[labels.length - 2]}.${labels[labels.length - 1]}`
  if (twoLabelSuffixes.has(lastTwo) && labels.length >= 3) {
    return `${labels[labels.length - 3]}.${lastTwo}`
  }
  return lastTwo
}
