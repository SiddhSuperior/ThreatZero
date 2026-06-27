'use client'

import { useState, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  Mail,
  Hash as HashIcon,
  Globe,
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  AlertTriangle,
  Search,
  Lock,
  Eye,
  EyeOff,
  Database,
  ChevronRight,
  Zap,
  Info,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  ArrowLeft,
  Sparkles,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useAppStore } from '@/store/app-store'
import { useProgressStore } from '@/store/progress-store'
import { cn } from '@/lib/utils'

// ============================================================================
// Shared Types
// ============================================================================

type Severity = 'Safe' | 'Moderate' | 'High' | 'Critical'

interface CopyButtonProps {
  value: string
  label?: string
  className?: string
}

// ============================================================================
// Reusable Copy Button (inline "Copied!" state)
// ============================================================================

function CopyButton({ value, label = 'Copy', className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      // Fallback for older browsers / insecure contexts
      const textarea = document.createElement('textarea')
      textarea.value = value
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      try {
        document.execCommand('copy')
      } catch {
        // swallow
      }
      document.body.removeChild(textarea)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }, [value])

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className={cn('gap-1.5', className)}
      aria-label={copied ? 'Copied to clipboard' : label}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-cyber-green" />
          <span>Copied!</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </Button>
  )
}

// ============================================================================
// ─── 1. BREACH CHECKER ─────────────────────────────────────────────────────
// ============================================================================

interface BreachRecord {
  name: string
  year: number
  records: string
  possibleDataTypes: string[]
}

interface BreachHit {
  name: string
  year: number
  records: string
  dataTypes: string[]
}

const BREACH_DATABASE: BreachRecord[] = [
  {
    name: 'LinkedIn',
    year: 2021,
    records: '700M accounts',
    possibleDataTypes: ['Emails', 'Names', 'Phone numbers', 'Job titles', 'Geographic locations'],
  },
  {
    name: 'Adobe',
    year: 2013,
    records: '153M accounts',
    possibleDataTypes: ['Emails', 'Passwords (encrypted)', 'Password hints', 'Names'],
  },
  {
    name: 'Yahoo',
    year: 2014,
    records: '500M accounts',
    possibleDataTypes: ['Emails', 'Passwords (hashed)', 'Security questions', 'Dates of birth'],
  },
  {
    name: 'Dropbox',
    year: 2016,
    records: '68M accounts',
    possibleDataTypes: ['Emails', 'Passwords (bcrypt)', 'Names'],
  },
  {
    name: 'MyFitnessPal',
    year: 2018,
    records: '144M accounts',
    possibleDataTypes: ['Emails', 'Usernames', 'Passwords (hashed)'],
  },
  {
    name: 'Marriott',
    year: 2018,
    records: '500M guests',
    possibleDataTypes: ['Names', 'Passport numbers', 'Phone numbers', 'Emails', 'Payment data'],
  },
  {
    name: 'Adobe (Creative Cloud)',
    year: 2019,
    records: '7.5M accounts',
    possibleDataTypes: ['Emails', 'Account info', 'Payment methods'],
  },
  {
    name: 'Canva',
    year: 2019,
    records: '139M accounts',
    possibleDataTypes: ['Emails', 'Names', 'Passwords (hashed)', 'City'],
  },
  {
    name: 'Twitter',
    year: 2022,
    records: '5.4M accounts',
    possibleDataTypes: ['Emails', 'Phone numbers', 'Usernames'],
  },
  {
    name: 'Trello',
    year: 2023,
    records: '15M accounts',
    possibleDataTypes: ['Emails', 'Names', 'Account IDs'],
  },
]

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/

// DJB2 string hash → deterministic 32-bit unsigned int
function djb2Hash(str: string): number {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = (((hash << 5) + hash) + str.charCodeAt(i)) >>> 0
  }
  return hash
}

// Linear congruential generator seeded by a 32-bit unsigned int
function makeLcg(seed: number): () => number {
  let state = seed >>> 0
  if (state === 0) state = 0x1deadbeef
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state
  }
}

function getBreachesForEmail(email: string): BreachHit[] {
  const normalized = email.toLowerCase().trim()
  const seed = djb2Hash(normalized)
  const rand = makeLcg(seed)

  const count = rand() % 8 // 0..7
  if (count === 0) return []

  const hits: BreachHit[] = []
  const usedIndices = new Set<number>()

  for (let i = 0; i < count; i++) {
    let idx = rand() % BREACH_DATABASE.length
    let safety = 0
    while (usedIndices.has(idx) && safety < BREACH_DATABASE.length) {
      idx = (idx + 1) % BREACH_DATABASE.length
      safety += 1
    }
    if (usedIndices.has(idx)) break
    usedIndices.add(idx)

    const record = BREACH_DATABASE[idx]
    const dataTypes: string[] = []
    record.possibleDataTypes.forEach((dt) => {
      if ((rand() & 1) === 1) dataTypes.push(dt)
    })
    if (dataTypes.length === 0) {
      dataTypes.push(record.possibleDataTypes[0])
    }

    hits.push({
      name: record.name,
      year: record.year,
      records: record.records,
      dataTypes,
    })
  }

  return hits
}

function getBreachSeverity(hits: BreachHit[]): Severity {
  const c = hits.length
  if (c === 0) return 'Safe'
  if (c <= 2) return 'Moderate'
  if (c <= 4) return 'High'
  return 'Critical'
}

function severityBadgeClass(sev: Severity): string {
  switch (sev) {
    case 'Safe':
      return 'bg-cyber-green/15 text-cyber-green border-cyber-green/30'
    case 'Moderate':
      return 'bg-cyber-amber/15 text-cyber-amber border-cyber-amber/30'
    case 'High':
      return 'bg-orange-500/15 text-orange-400 border-orange-500/30'
    case 'Critical':
      return 'bg-destructive/15 text-destructive border-destructive/30'
  }
}

function SeverityIcon({ severity }: { severity: Severity }) {
  if (severity === 'Safe') return <ShieldCheck className="h-5 w-5 text-cyber-green" />
  if (severity === 'Moderate') return <ShieldQuestion className="h-5 w-5 text-cyber-amber" />
  if (severity === 'High') return <ShieldAlert className="h-5 w-5 text-orange-400" />
  return <AlertOctagon className="h-5 w-5 text-destructive" />
}

function BreachChecker() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [hits, setHits] = useState<BreachHit[] | null>(null)
  const [scanning, setScanning] = useState(false)
  const incrementToolUsage = useProgressStore((s) => s.incrementToolUsage)

  const handleScan = useCallback(() => {
    const trimmed = email.trim()
    if (!trimmed) {
      setError('Please enter an email address.')
      return
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError('That doesn’t look like a valid email address.')
      return
    }
    setError(null)
    setScanning(true)
    // R3-D: track tool usage for the achievements system
    incrementToolUsage('breach')
    // Simulate a network request for nicer UX
    window.setTimeout(() => {
      const result = getBreachesForEmail(trimmed)
      setHits(result)
      setScanning(false)
    }, 700)
  }, [email, incrementToolUsage])

  const handleReset = useCallback(() => {
    setHits(null)
    setEmail('')
    setError(null)
  }, [])

  const severity = hits !== null ? getBreachSeverity(hits) : null

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="breach-email" className="text-cyan/90">
          Email address to check
        </Label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="breach-email"
              type="email"
              inputMode="email"
              autoComplete="off"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleScan()
              }}
              className="pl-9"
              aria-invalid={!!error}
              aria-describedby={error ? 'breach-email-error' : undefined}
              disabled={scanning || hits !== null}
            />
          </div>
          {hits === null ? (
            <Button
              onClick={handleScan}
              disabled={scanning}
              className="gap-2 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20"
            >
              {scanning ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Scanning…
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Scan
                </>
              )}
            </Button>
          ) : (
            <Button onClick={handleReset} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Check Another
            </Button>
          )}
        </div>
        {error && (
          <p id="breach-email-error" className="text-sm text-destructive flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4" />
            {error}
          </p>
        )}
        <p className="text-xs text-muted-foreground flex items-start gap-1.5">
          <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          <span>
            Simulated database of 10 historical breaches. Results are deterministic and for
            awareness purposes only — no data leaves your browser.
          </span>
        </p>
      </div>

      {hits !== null && severity && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-4"
        >
          {/* Severity banner */}
          <div
            className={cn(
              'rounded-xl border p-4 flex items-start gap-3',
              severity === 'Safe'
                ? 'bg-cyber-green/5 border-cyber-green/20'
                : 'bg-destructive/5 border-destructive/20'
            )}
          >
            <SeverityIcon severity={severity} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-semibold text-foreground">
                  {hits.length === 0
                    ? 'No breaches found'
                    : `${hits.length} breach${hits.length === 1 ? '' : 'es'} found`}
                </h4>
                <Badge variant="outline" className={severityBadgeClass(severity)}>
                  {severity}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {hits.length === 0
                  ? 'Great news — this email doesn’t appear in our simulated breach database. Stay vigilant!'
                  : 'Your credentials may have been exposed. Change passwords on affected services and enable 2FA.'}
              </p>
            </div>
          </div>

          {/* Breach list */}
          {hits.length > 0 && (
            <div className="max-h-96 overflow-y-auto pr-1 space-y-3">
              {hits.map((hit, idx) => (
                <motion.div
                  key={`${hit.name}-${hit.year}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + idx * 0.07, duration: 0.3 }}
                  className="rounded-lg border border-cyan/10 bg-slate-950/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Database className="h-4 w-4 text-cyan" />
                        <h5 className="font-semibold text-foreground">
                          {hit.name} <span className="text-muted-foreground font-normal">· {hit.year}</span>
                        </h5>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{hit.records} affected</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {hit.dataTypes.length} data type{hit.dataTypes.length === 1 ? '' : 's'}
                    </Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {hit.dataTypes.map((dt) => (
                      <span
                        key={dt}
                        className="rounded-md bg-cyber-purple/10 border border-cyber-purple/20 px-2 py-0.5 text-xs text-cyber-purple"
                      >
                        {dt}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}

// ============================================================================
// ─── 2. HASH GENERATOR ─────────────────────────────────────────────────────
// ============================================================================

type HashAlgo = 'md5' | 'sha1' | 'sha256' | 'sha512'

const ALL_ALGOS: HashAlgo[] = ['md5', 'sha1', 'sha256', 'sha512']

const ALGO_LABELS: Record<HashAlgo, string> = {
  md5: 'MD5',
  sha1: 'SHA-1',
  sha256: 'SHA-256',
  sha512: 'SHA-512',
}

// ── Compact dependency-free MD5 (RFC 1321) ──────────────────────────────────
function md5(input: string): string {
  const bytes = new TextEncoder().encode(input)
  const originalLength = bytes.length
  const bitLen = originalLength * 8

  const paddedLen = (((originalLength + 8) >> 6) + 1) << 6
  const padded = new Uint8Array(paddedLen)
  padded.set(bytes)
  padded[originalLength] = 0x80
  const dv = new DataView(padded.buffer)
  dv.setUint32(paddedLen - 8, bitLen >>> 0, true)
  dv.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000), true)

  const s = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21]
  const K = [
    0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
    0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
    0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
    0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
    0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
    0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
    0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
    0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391,
  ]

  let a0 = 0x67452301
  let b0 = 0xefcdab89
  let c0 = 0x98badcfe
  let d0 = 0x10325476

  const rotl = (x: number, c: number): number => ((x << c) | (x >>> (32 - c))) >>> 0

  for (let i = 0; i < paddedLen; i += 64) {
    const M: number[] = new Array(16)
    for (let j = 0; j < 16; j++) {
      M[j] = dv.getUint32(i + j * 4, true)
    }

    let A = a0
    let B = b0
    let C = c0
    let D = d0

    for (let j = 0; j < 64; j++) {
      let F: number
      let g: number
      if (j < 16) {
        F = (B & C) | (~B & D)
        g = j
      } else if (j < 32) {
        F = (D & B) | (~D & C)
        g = (5 * j + 1) % 16
      } else if (j < 48) {
        F = B ^ C ^ D
        g = (3 * j + 5) % 16
      } else {
        F = C ^ (B | ~D)
        g = (7 * j) % 16
      }
      F = (F + A + K[j] + M[g]) >>> 0
      A = D
      D = C
      C = B
      B = (B + rotl(F, s[Math.floor(j / 16)])) >>> 0
    }

    a0 = (a0 + A) >>> 0
    b0 = (b0 + B) >>> 0
    c0 = (c0 + C) >>> 0
    d0 = (d0 + D) >>> 0
  }

  const toHex = (n: number): string => {
    let h = ''
    for (let i = 0; i < 4; i++) {
      const b = (n >>> (i * 8)) & 0xff
      h += b.toString(16).padStart(2, '0')
    }
    return h
  }

  return toHex(a0) + toHex(b0) + toHex(c0) + toHex(d0)
}

async function computeHash(algo: HashAlgo, input: string): Promise<string> {
  if (algo === 'md5') return md5(input)
  const subtleAlgo: Record<Exclude<HashAlgo, 'md5'>, string> = {
    sha1: 'SHA-1',
    sha256: 'SHA-256',
    sha512: 'SHA-512',
  }
  const data = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest(subtleAlgo[algo], data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

interface HashResult {
  algo: HashAlgo
  value: string
  length: number
}

function HashGenerator() {
  const [text, setText] = useState('')
  const [selected, setSelected] = useState<HashAlgo[]>(['sha256'])
  const [results, setResults] = useState<HashResult[]>([])
  const [computing, setComputing] = useState(false)
  const incrementToolUsage = useProgressStore((s) => s.incrementToolUsage)

  const handleAlgoToggle = (value: string[]) => {
    setSelected(value as HashAlgo[])
    setResults([])
  }

  const handleGenerate = useCallback(async () => {
    if (!text || selected.length === 0) return
    setComputing(true)
    try {
      const computed = await Promise.all(
        selected.map(async (algo) => {
          const value = await computeHash(algo, text)
          return { algo, value, length: value.length }
        })
      )
      // Maintain canonical order
      const ordered = ALL_ALGOS.filter((a) => computed.some((c) => c.algo === a)).map(
        (a) => computed.find((c) => c.algo === a)!
      )
      setResults(ordered)
      // R3-D: track tool usage for the achievements system
      incrementToolUsage('hash')
    } finally {
      setComputing(false)
    }
  }, [text, selected, incrementToolUsage])

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="hash-input" className="text-cyan/90">
          Text to hash
        </Label>
        <Input
          id="hash-input"
          type="text"
          autoComplete="off"
          placeholder="Enter any text…"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setResults([])
          }}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-cyan/90">Algorithms</Label>
        <ToggleGroup
          type="multiple"
          value={selected}
          onValueChange={handleAlgoToggle}
          variant="outline"
          className="flex w-full flex-wrap gap-2 justify-start"
        >
          {ALL_ALGOS.map((algo) => (
            <ToggleGroupItem
              key={algo}
              value={algo}
              aria-label={`Toggle ${ALGO_LABELS[algo]}`}
              className="data-[state=on]:bg-cyan/15 data-[state=on]:text-cyan data-[state=on]:border-cyan/40"
            >
              {ALGO_LABELS[algo]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {selected.length === 0 && (
          <p className="text-xs text-muted-foreground">Select at least one algorithm.</p>
        )}
      </div>

      <Button
        onClick={handleGenerate}
        disabled={!text || selected.length === 0 || computing}
        className="gap-2 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20"
      >
        {computing ? (
          <>
            <RefreshCw className="h-4 w-4 animate-spin" />
            Computing…
          </>
        ) : (
          <>
            <Zap className="h-4 w-4" />
            Generate Hash{selected.length > 1 ? 'es' : ''}
          </>
        )}
      </Button>

      {results.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-3 max-h-[28rem] overflow-y-auto pr-1"
        >
          {results.map((r, idx) => (
            <motion.div
              key={r.algo}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.3 }}
              className="rounded-lg border border-cyan/10 bg-slate-950/60 p-3"
            >
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <HashIcon className="h-4 w-4 text-cyan" />
                  <span className="font-semibold text-foreground">{ALGO_LABELS[r.algo]}</span>
                  <Badge variant="secondary" className="text-xs font-mono">
                    {r.length} chars
                  </Badge>
                </div>
                <CopyButton value={r.value} />
              </div>
              <pre className="font-mono text-xs text-cyan/90 bg-slate-950/80 rounded-md p-3 break-all whitespace-pre-wrap leading-relaxed">
                {r.value}
              </pre>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}

// ============================================================================
// ─── 3. URL SCANNER ────────────────────────────────────────────────────────
// ============================================================================

type UrlVerdict = 'Safe' | 'Suspicious' | 'Dangerous'

interface UrlIndicator {
  label: string
  severity: 'low' | 'medium' | 'high'
  weight: number
}

const SUSPICIOUS_TLDS = ['.tk', '.ml', '.ga', '.cf', '.gq', '.top', '.xyz', '.click', '.country']
const URL_SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly']
const SUSPICIOUS_KEYWORDS = ['login', 'verify', 'account', 'secure', 'update', 'signin', 'wallet']

function tryParseUrl(raw: string): URL | null {
  try {
    let candidate = raw.trim()
    if (!candidate) return null
    if (!/^https?:\/\//i.test(candidate)) {
      candidate = 'http://' + candidate
    }
    return new URL(candidate)
  } catch {
    return null
  }
}

const IPV4_REGEX = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/

function scanUrl(raw: string): { indicators: UrlIndicator[]; score: number; verdict: UrlVerdict } {
  const indicators: UrlIndicator[] = []
  const url = tryParseUrl(raw)

  if (!url) {
    indicators.push({
      label: 'Invalid URL format — could not parse',
      severity: 'high',
      weight: 35,
    })
    return { indicators, score: 100, verdict: 'Dangerous' }
  }

  const hostname = url.hostname.toLowerCase()
  const fullHref = url.href.toLowerCase()
  const protocol = url.protocol.toLowerCase()

  // 1. IP in hostname
  if (IPV4_REGEX.test(hostname)) {
    indicators.push({
      label: 'Hostname is a raw IP address — common in phishing',
      severity: 'high',
      weight: 25,
    })
  }

  // 2. Suspicious TLD
  const matchedTld = SUSPICIOUS_TLDS.find((tld) => hostname.endsWith(tld))
  if (matchedTld) {
    indicators.push({
      label: `Suspicious TLD detected: ${matchedTld}`,
      severity: 'high',
      weight: 20,
    })
  }

  // 3. Excessive subdomains (> 3 dots)
  const dotCount = (hostname.match(/\./g) || []).length
  if (dotCount > 3) {
    indicators.push({
      label: `Excessive subdomains (${dotCount} dots in hostname)`,
      severity: 'medium',
      weight: 15,
    })
  }

  // 4. @ symbol in URL (before the host)
  if (url.username || url.password) {
    indicators.push({
      label: 'URL contains credentials (@) — classic obfuscation trick',
      severity: 'high',
      weight: 22,
    })
  } else if (raw.includes('@') && !raw.startsWith('mailto:')) {
    indicators.push({
      label: '“@” symbol present in URL — possible redirect obfuscation',
      severity: 'medium',
      weight: 12,
    })
  }

  // 5. URL shorteners
  const matchedShortener = URL_SHORTENERS.find((s) => hostname === s || hostname.endsWith('.' + s))
  if (matchedShortener) {
    indicators.push({
      label: `URL shortener detected (${matchedShortener}) — destination hidden`,
      severity: 'medium',
      weight: 12,
    })
  }

  // 6. HTTP vs HTTPS
  if (protocol === 'http:') {
    indicators.push({
      label: 'Insecure HTTP connection (no TLS encryption)',
      severity: 'medium',
      weight: 10,
    })
  }

  // 7. Suspicious keywords
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => fullHref.includes(kw))
  if (matchedKeywords.length > 0) {
    indicators.push({
      label: `Suspicious keyword(s): ${matchedKeywords.join(', ')}`,
      severity: matchedKeywords.length >= 2 ? 'high' : 'medium',
      weight: matchedKeywords.length >= 2 ? 18 : 10,
    })
  }

  // Positive indicator: HTTPS with no red flags
  if (protocol === 'https:' && indicators.length === 0) {
    indicators.push({
      label: 'HTTPS connection — encrypted transport',
      severity: 'low',
      weight: 0,
    })
  }
  if (indicators.length === 0) {
    indicators.push({
      label: 'No heuristic red flags detected',
      severity: 'low',
      weight: 0,
    })
  }

  const rawScore = indicators.reduce((acc, i) => acc + i.weight, 0)
  const score = Math.max(0, Math.min(100, rawScore))
  let verdict: UrlVerdict = 'Safe'
  if (score > 65) verdict = 'Dangerous'
  else if (score > 30) verdict = 'Suspicious'

  return { indicators, score, verdict }
}

function verdictColor(v: UrlVerdict): string {
  if (v === 'Safe') return '#22C55E'
  if (v === 'Suspicious') return '#F59E0B'
  return '#EF4444'
}

function verdictGlow(v: UrlVerdict): string {
  if (v === 'Safe') return 'glow-green'
  if (v === 'Suspicious') return ''
  return 'glow-red'
}

function VerdictIcon({ verdict }: { verdict: UrlVerdict }) {
  if (verdict === 'Safe') return <ShieldCheck className="h-6 w-6 text-cyber-green" />
  if (verdict === 'Suspicious') return <ShieldQuestion className="h-6 w-6 text-cyber-amber" />
  return <ShieldAlert className="h-6 w-6 text-destructive" />
}

function IndicatorRow({ indicator }: { indicator: UrlIndicator }) {
  const isPositive = indicator.severity === 'low'
  const Icon = isPositive ? CheckCircle2 : indicator.severity === 'high' ? XCircle : AlertTriangle
  const colorClass = isPositive
    ? 'text-cyber-green'
    : indicator.severity === 'high'
      ? 'text-destructive'
      : 'text-cyber-amber'

  return (
    <li className="flex items-start gap-2.5 py-1.5">
      <Icon className={cn('h-4 w-4 mt-0.5 shrink-0', colorClass)} />
      <span className="text-sm text-foreground/90">{indicator.label}</span>
    </li>
  )
}

function UrlScanner() {
  const [url, setUrl] = useState('')
  const [result, setResult] = useState<{ indicators: UrlIndicator[]; score: number; verdict: UrlVerdict } | null>(null)
  const [scanning, setScanning] = useState(false)
  const incrementToolUsage = useProgressStore((s) => s.incrementToolUsage)

  const handleScan = useCallback(() => {
    if (!url.trim()) return
    setScanning(true)
    // R3-D: track tool usage for the achievements system
    incrementToolUsage('url')
    window.setTimeout(() => {
      const r = scanUrl(url)
      setResult(r)
      setScanning(false)
    }, 600)
  }, [url, incrementToolUsage])

  const handleReset = useCallback(() => {
    setResult(null)
    setUrl('')
  }, [])

  const scoreColor = result ? verdictColor(result.verdict) : '#00E5FF'
  // Conic gradient for the risk gauge
  const gaugeStyle = useMemo(
    () => ({
      background: `conic-gradient(${scoreColor} ${result ? result.score : 0}%, rgba(255,255,255,0.06) ${result ? result.score : 0}%)`,
    }),
    [result, scoreColor]
  )

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="url-input" className="text-cyan/90">
          URL to scan
        </Label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="url-input"
              type="text"
              autoComplete="off"
              placeholder="https://example.com/login"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                if (result) setResult(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleScan()
              }}
              className="pl-9"
              disabled={scanning || result !== null}
            />
          </div>
          {result === null ? (
            <Button
              onClick={handleScan}
              disabled={scanning || !url.trim()}
              className="gap-2 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20"
            >
              {scanning ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Scanning…
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Scan
                </>
              )}
            </Button>
          ) : (
            <Button onClick={handleReset} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Scan Another
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground flex items-start gap-1.5">
          <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          <span>
            Heuristic checks include: IP hostnames, suspicious TLDs, excessive subdomains,{' '}
            <code className="text-cyan/80">@</code> obfuscation, URL shorteners, HTTPS, and
            suspicious keywords. Client-side only.
          </span>
        </p>
      </div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid gap-4 md:grid-cols-[auto_1fr] md:items-start"
        >
          {/* Risk gauge */}
          <div className="flex flex-col items-center gap-3 p-4 rounded-xl border border-cyan/10 bg-slate-950/40">
            <div
              className={cn(
                'relative h-28 w-28 rounded-full flex items-center justify-center',
                verdictGlow(result.verdict)
              )}
              style={gaugeStyle}
              role="img"
              aria-label={`Risk score: ${result.score} out of 100, verdict: ${result.verdict}`}
            >
              <div className="absolute inset-2 rounded-full bg-slate-950 flex flex-col items-center justify-center">
                <span
                  className="text-3xl font-bold font-mono"
                  style={{ color: scoreColor }}
                >
                  {result.score}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  / 100
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <VerdictIcon verdict={result.verdict} />
              <span className="font-bold text-lg" style={{ color: scoreColor }}>
                {result.verdict}
              </span>
            </div>
          </div>

          {/* Indicators list */}
          <div className="rounded-xl border border-cyan/10 bg-slate-950/40 p-4">
            <h4 className="text-sm font-semibold text-cyan/90 mb-2 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              {result.indicators.length} indicator{result.indicators.length === 1 ? '' : 's'}
            </h4>
            <ul className="max-h-64 overflow-y-auto pr-1 divide-y divide-cyan/5">
              {result.indicators.map((ind, idx) => (
                <IndicatorRow key={idx} indicator={ind} />
              ))}
            </ul>
          </div>
        </motion.div>
      )}
    </div>
  )
}

// ============================================================================
// ─── 4. TOKEN GENERATOR ────────────────────────────────────────────────────
// ============================================================================

type TokenType = 'hex' | 'base64' | 'alphanumeric' | 'uuid'

const TOKEN_TYPES: { id: TokenType; label: string; description: string }[] = [
  { id: 'hex', label: 'Hex', description: '0-9, a-f' },
  { id: 'base64', label: 'Base64', description: 'URL-safe' },
  { id: 'alphanumeric', label: 'Alphanumeric', description: 'A-Z a-z 0-9' },
  { id: 'uuid', label: 'UUID v4', description: 'RFC 4122' },
]

const ALPHANUMERIC_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

function randomBytes(n: number): Uint8Array {
  const arr = new Uint8Array(n)
  crypto.getRandomValues(arr)
  return arr
}

function generateHexToken(length: number): string {
  const bytes = randomBytes(Math.ceil(length / 2))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, length)
}

function generateBase64Token(length: number): string {
  const byteLength = Math.max(1, Math.ceil((length * 3) / 4))
  const bytes = randomBytes(byteLength)
  let bin = ''
  bytes.forEach((b) => {
    bin += String.fromCharCode(b)
  })
  // URL-safe base64, no padding
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, length)
}

function generateAlphanumericToken(length: number): string {
  const chars = ALPHANUMERIC_CHARS
  const maxByte = 256 - (256 % chars.length) // rejection threshold to avoid modulo bias
  let result = ''
  while (result.length < length) {
    const buf = randomBytes(length - result.length + 4)
    for (let i = 0; i < buf.length && result.length < length; i++) {
      const b = buf[i]
      if (b < maxByte) {
        result += chars[b % chars.length]
      }
    }
  }
  return result
}

function generateUuidV4(): string {
  const bytes = randomBytes(16)
  // version 4
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  // variant 10xx
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

function calcEntropyBits(type: TokenType, length: number): number {
  switch (type) {
    case 'hex':
      return length * 4
    case 'base64':
      return length * 6
    case 'alphanumeric':
      return Math.round(length * Math.log2(ALPHANUMERIC_CHARS.length))
    case 'uuid':
      return 122
  }
}

function generateToken(type: TokenType, length: number): string {
  switch (type) {
    case 'hex':
      return generateHexToken(length)
    case 'base64':
      return generateBase64Token(length)
    case 'alphanumeric':
      return generateAlphanumericToken(length)
    case 'uuid':
      return generateUuidV4()
  }
}

function entropyRating(bits: number): { label: string; color: string } {
  if (bits >= 128) return { label: 'Excellent', color: 'text-cyber-green' }
  if (bits >= 80) return { label: 'Strong', color: 'text-cyan' }
  if (bits >= 50) return { label: 'Moderate', color: 'text-cyber-amber' }
  return { label: 'Weak', color: 'text-destructive' }
}

function TokenGenerator() {
  const [length, setLength] = useState(32)
  const [tokenType, setTokenType] = useState<TokenType>('hex')
  // Lazy initial token — generated once on mount, no effect needed
  const [token, setToken] = useState<string>(() => generateToken('hex', 32))
  const [revealed, setRevealed] = useState(true)
  const incrementToolUsage = useProgressStore((s) => s.incrementToolUsage)

  const isUuid = tokenType === 'uuid'
  const effectiveLength = isUuid ? 36 : length
  const entropyBits = calcEntropyBits(tokenType, effectiveLength)
  const rating = entropyRating(entropyBits)

  const regenerate = useCallback((type: TokenType, len: number) => {
    setToken(generateToken(type, len))
    // R3-D: track tool usage for the achievements system
    incrementToolUsage('token')
  }, [incrementToolUsage])

  const handleTypeChange = useCallback(
    (v: string) => {
      if (!v) return
      const newType = v as TokenType
      setTokenType(newType)
      const newLen = newType === 'uuid' ? 36 : length
      regenerate(newType, newLen)
    },
    [length, regenerate]
  )

  const handleLengthChange = useCallback(
    (v: number[]) => {
      const newLen = v[0] ?? 32
      setLength(newLen)
      if (tokenType !== 'uuid') {
        regenerate(tokenType, newLen)
      }
    },
    [tokenType, regenerate]
  )

  const handleRegenerateClick = useCallback(() => {
    regenerate(tokenType, effectiveLength)
  }, [tokenType, effectiveLength, regenerate])

  return (
    <div className="space-y-5">
      {/* Token type selector */}
      <div className="space-y-2">
        <Label className="text-cyan/90">Token type</Label>
        <ToggleGroup
          type="single"
          value={tokenType}
          onValueChange={handleTypeChange}
          variant="outline"
          className="flex w-full flex-wrap gap-2 justify-start"
        >
          {TOKEN_TYPES.map((t) => (
            <ToggleGroupItem
              key={t.id}
              value={t.id}
              aria-label={`Select ${t.label}`}
              className="data-[state=on]:bg-cyan/15 data-[state=on]:text-cyan data-[state=on]:border-cyan/40"
            >
              <div className="flex flex-col items-start leading-tight py-0.5">
                <span className="text-sm font-medium">{t.label}</span>
                <span className="text-[10px] text-muted-foreground">{t.description}</span>
              </div>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {/* Length slider (hidden for UUID) */}
      {!isUuid && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="token-length" className="text-cyan/90">
              Token length
            </Label>
            <Badge variant="secondary" className="font-mono">
              {length} characters
            </Badge>
          </div>
          <Slider
            id="token-length"
            min={8}
            max={64}
            step={1}
            value={[length]}
            onValueChange={handleLengthChange}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>8</span>
            <span>16</span>
            <span>32</span>
            <span>48</span>
            <span>64</span>
          </div>
        </div>
      )}

      {/* Entropy display */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-cyan/10 bg-slate-950/40 p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Entropy</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-xl font-bold text-cyan">{entropyBits}</span>
            <span className="text-xs text-muted-foreground">bits</span>
          </div>
        </div>
        <div className="rounded-lg border border-cyan/10 bg-slate-950/40 p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Strength</div>
          <div className="mt-1 flex items-center gap-2">
            <Sparkles className={cn('h-4 w-4', rating.color)} />
            <span className={cn('text-sm font-semibold', rating.color)}>{rating.label}</span>
          </div>
        </div>
      </div>

      {/* Generate button */}
      <Button
        onClick={handleRegenerateClick}
        className="gap-2 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20"
      >
        <RefreshCw className="h-4 w-4" />
        Regenerate Token
      </Button>

      {/* Token output */}
      {token && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-lg border border-cyan/10 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-cyan" />
              <span className="font-semibold text-foreground">Generated token</span>
              <Badge variant="secondary" className="text-xs font-mono">
                {token.length} chars
              </Badge>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setRevealed((r) => !r)}
                className="gap-1.5"
                aria-label={revealed ? 'Hide token' : 'Reveal token'}
              >
                {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{revealed ? 'Hide' : 'Reveal'}</span>
              </Button>
              <CopyButton value={token} />
            </div>
          </div>
          <pre
            className="font-mono text-sm text-cyan/90 bg-slate-950/80 rounded-md p-3 break-all whitespace-pre-wrap leading-relaxed select-all"
            aria-label="Generated security token"
          >
            {revealed ? token : '•'.repeat(Math.min(token.length, 32))}
          </pre>
        </motion.div>
      )}
    </div>
  )
}

// ============================================================================
// ─── Tool metadata (for tab config) ────────────────────────────────────────
// ============================================================================

interface ToolMeta {
  id: string
  label: string
  shortLabel: string
  icon: typeof Mail
  title: string
  description: string
}

const TOOLS: ToolMeta[] = [
  {
    id: 'breach',
    label: 'Breach Checker',
    shortLabel: 'Breach',
    icon: Mail,
    title: 'Breach Checker',
    description: 'Check if an email address appears in known data breaches.',
  },
  {
    id: 'hash',
    label: 'Hash Generator',
    shortLabel: 'Hash',
    icon: HashIcon,
    title: 'Hash Generator',
    description: 'Compute MD5, SHA-1, SHA-256 and SHA-512 hashes of any text.',
  },
  {
    id: 'url',
    label: 'URL Scanner',
    shortLabel: 'URL',
    icon: Globe,
    title: 'URL Scanner',
    description: 'Heuristically score a URL for phishing and malware risk.',
  },
  {
    id: 'token',
    label: 'Token Generator',
    shortLabel: 'Token',
    icon: KeyRound,
    title: 'Token Generator',
    description: 'Generate cryptographically secure random tokens and UUIDs.',
  },
]

// ============================================================================
// ─── Page ──────────────────────────────────────────────────────────────────
// ============================================================================

export default function SecurityToolsPage() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  const [activeTool, setActiveTool] = useState('breach')

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.05 },
    },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
  }

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-8"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="text-center sm:text-left">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan/10 border border-cyan/20 glow-cyan">
                <ShieldCheck className="h-6 w-6 text-cyan" />
              </div>
              <Badge variant="outline" className="border-cyan/30 text-cyan bg-cyan/5">
                <Sparkles className="h-3 w-3" />
                ThreatZero Toolkit
              </Badge>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              <span className="gradient-text">Security Toolkit</span>
            </h1>
            <p className="mt-3 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto sm:mx-0">
              Four client-side security utilities — check data breaches, generate hashes, scan
              suspicious URLs and create cryptographically secure tokens. Everything runs in your
              browser; no data is ever sent to a server.
            </p>
          </motion.div>

          {/* Tools card with global Tabs */}
          <motion.div variants={itemVariants}>
            <Card className="glass-strong card-accent card-lift overflow-hidden">
              <Tabs value={activeTool} onValueChange={setActiveTool} className="gap-0">
                <CardHeader className="border-b border-cyan/10">
                  <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto bg-slate-950/40 p-1">
                    {TOOLS.map((tool) => {
                      const Icon = tool.icon
                      return (
                        <TabsTrigger
                          key={tool.id}
                          value={tool.id}
                          className="flex flex-col items-center gap-1 py-2 px-2 data-[state=active]:bg-cyan/10 data-[state=active]:text-cyan data-[state=active]:shadow-none"
                        >
                          <Icon className="h-4 w-4" />
                          <span className="text-xs sm:text-sm font-medium">{tool.shortLabel}</span>
                        </TabsTrigger>
                      )
                    })}
                  </TabsList>
                </CardHeader>
                <CardContent>
                  {TOOLS.map((tool) => (
                    <TabsContent key={tool.id} value={tool.id} className="mt-2">
                      <div className="mb-5">
                        <CardTitle className="flex items-center gap-2 text-xl">
                          <tool.icon className="h-5 w-5 text-cyan" />
                          {tool.title}
                        </CardTitle>
                        <CardDescription className="mt-1.5">
                          {tool.description}
                        </CardDescription>
                      </div>
                      {tool.id === 'breach' && <BreachChecker />}
                      {tool.id === 'hash' && <HashGenerator />}
                      {tool.id === 'url' && <UrlScanner />}
                      {tool.id === 'token' && <TokenGenerator />}
                    </TabsContent>
                  ))}
                </CardContent>
              </Tabs>
            </Card>
          </motion.div>

          {/* Footer CTA */}
          <motion.div variants={itemVariants}>
            <Card className="glass card-accent">
              <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6">
                <div className="flex items-center gap-3 text-center sm:text-left">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyber-purple/15 border border-cyber-purple/20">
                    <Lock className="h-5 w-5 text-cyber-purple" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Want to learn more?</h3>
                    <p className="text-sm text-muted-foreground">
                      Explore our learning modules and security quizzes.
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setCurrentPage('home')}
                  variant="outline"
                  className="gap-2 border-cyan/30 text-cyan hover:bg-cyan/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Home
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
