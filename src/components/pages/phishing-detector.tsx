'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mail,
  Link2,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  AlertTriangle,
  Loader2,
  ChevronRight,
  Globe,
  ExternalLink,
  Info,
  WifiOff,
  SearchX,
  ServerCrash,
  Lock,
  BarChart3,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useUserProgress } from '@/hooks/use-user-progress'
import type { HeuristicResult, Evidence, Severity, RiskCategory } from '@/lib/phishtrace/types'

// ─── Email Tab Types (unchanged legacy mock) ────────────────
type RiskLevel = 'Safe' | 'Suspicious' | 'Dangerous'

interface EmailAnalysisResult {
  riskScore: number
  riskLevel: RiskLevel
  findings: string[]
  details: string
}

// ─── Risk Display Helpers (email tab + shared gauge) ────────
function getRiskLevel(score: number): RiskLevel {
  if (score <= 30) return 'Safe'
  if (score <= 60) return 'Suspicious'
  return 'Dangerous'
}

function getRiskColor(score: number): string {
  if (score <= 30) return '#22C55E'
  if (score <= 60) return '#F59E0B'
  return '#EF4444'
}

function getRiskGlowClass(score: number): string {
  if (score <= 30) return 'glow-green'
  if (score <= 60) return ''
  return 'glow-red'
}

function getRiskIcon(score: number) {
  if (score <= 30) return ShieldCheck
  if (score <= 60) return ShieldQuestion
  return ShieldAlert
}

// ─── PhishTrace Risk Category Display Helpers ───────────────
const CATEGORY_META: Record<RiskCategory, { color: string; glow: string; label: string }> = {
  clean: { color: '#22C55E', glow: 'glow-green', label: 'No suspicious patterns' },
  low_risk: { color: '#4ADE80', glow: 'glow-green', label: 'Low risk' },
  suspicious: { color: '#F59E0B', glow: '', label: 'Suspicious' },
  high_risk: { color: '#F97316', glow: 'glow-red', label: 'High risk' },
  critical: { color: '#EF4444', glow: 'glow-red', label: 'Critical' },
}

const SEVERITY_META: Record<Severity, { color: string; bg: string; label: string }> = {
  info: { color: '#60A5FA', bg: 'rgba(96,165,250,0.12)', label: 'Info' },
  low: { color: '#4ADE80', bg: 'rgba(74,222,128,0.12)', label: 'Low' },
  medium: { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', label: 'Medium' },
  high: { color: '#F97316', bg: 'rgba(249,115,22,0.12)', label: 'High' },
  critical: { color: '#EF4444', bg: 'rgba(239,68,68,0.12)', label: 'Critical' },
}

// ─── Circular Risk Gauge (shared by both tabs) ──────────────
function RiskGauge({ score, icon: Icon }: { score: number; icon: React.ElementType }) {
  const color = getRiskColor(score)
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative w-44 h-44 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="10"
        />
        <motion.circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{
            filter: `drop-shadow(0 0 8px ${color}80)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <Icon className="w-6 h-6 mb-1" style={{ color }} />
        <motion.span
          className="text-3xl font-bold"
          style={{ color }}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4, type: 'spring' }}
        >
          {score}
        </motion.span>
        <span className="text-xs text-muted-foreground">Risk Score</span>
      </div>
    </div>
  )
}

// ─── Email Mock Analysis (unchanged — separate feature) ─────
function analyzeEmail(content: string): EmailAnalysisResult {
  const findings: string[] = []
  let score = 0
  const lower = content.toLowerCase()

  const urgentPatterns = [
    'urgent', 'immediate', 'act now', 'right away', 'asap', 'last chance',
    'final notice', 'expire', 'suspend', 'unauthorized', 'verify immediately',
  ]
  const urgentMatches = urgentPatterns.filter((p) => lower.includes(p))
  if (urgentMatches.length > 0) {
    score += 20 * Math.min(urgentMatches.length, 2)
    findings.push(`Urgent/threatening language detected: "${urgentMatches[0]}"`)
  }

  const linkPatterns = ['http://', 'bit.ly', 'tinyurl', 'click here', 'tap here', 'go to', 'follow this link']
  const linkMatches = linkPatterns.filter((p) => lower.includes(p))
  if (linkMatches.length > 0) {
    score += 15 * Math.min(linkMatches.length, 2)
    findings.push('Contains suspicious links or link shorteners')
  }

  const personalPatterns = [
    'social security', 'ssn', 'password', 'credit card', 'bank account',
    'pin number', 'date of birth', 'verify your identity', 'confirm your account',
    'update your information',
  ]
  const personalMatches = personalPatterns.filter((p) => lower.includes(p))
  if (personalMatches.length > 0) {
    score += 20 * Math.min(personalMatches.length, 2)
    findings.push(`Requests personal/sensitive information: "${personalMatches[0]}"`)
  }

  const grammarPatterns = [
    'dear customer', 'dear user', 'dear member', 'valued customer',
    'am writing to inform', 'kindly', 'do the needful',
  ]
  const grammarMatches = grammarPatterns.filter((p) => lower.includes(p))
  if (grammarMatches.length > 0) {
    score += 10
    findings.push('Generic greeting or unusual phrasing detected')
  }

  const impersonationPatterns = [
    'bank', 'paypal', 'amazon', 'apple', 'microsoft', 'google', 'irs',
    'government', 'support team', 'security team',
  ]
  const impersonationMatches = impersonationPatterns.filter((p) => lower.includes(p))
  if (impersonationMatches.length > 0) {
    score += 10
    findings.push(`Impersonates known organization: "${impersonationMatches[0]}"`)
  }

  if (content.length < 100 && content.length > 10) {
    score += 5
    findings.push('Unusually short message — common in phishing')
  }

  if (lower.includes('attachment') || lower.includes('attached file') || lower.includes('download')) {
    score += 10
    findings.push('Mentions attachments or downloads')
  }

  score = Math.min(score, 100)

  if (findings.length === 0) {
    findings.push('No significant phishing indicators detected')
  }

  const riskLevel = getRiskLevel(score)
  const details =
    riskLevel === 'Safe'
      ? 'This email appears to be legitimate with no major red flags. However, always remain cautious.'
      : riskLevel === 'Suspicious'
        ? 'This email contains some suspicious elements. Verify the sender through official channels before taking any action.'
        : 'This email exhibits multiple phishing indicators. Do NOT click any links or provide any information. Report this email as phishing.'

  return { riskScore: score, riskLevel, findings, details }
}

// ─── Example Indicators ─────────────────────────────────────
const emailIndicators = [
  'Urgent language',
  'Suspicious links',
  'Requests for info',
  'Generic greeting',
  'Grammatical errors',
]

const urlIndicators = [
  'IP addresses',
  'Lookalike domains',
  'Punycode/IDN',
  'URL shorteners',
  'Embedded credentials',
  'Suspicious TLDs',
]

// ─── API Error Categories ───────────────────────────────────
type UrlError =
  | { kind: 'invalid_url'; message: string }
  | { kind: 'unsupported_protocol'; message: string }
  | { kind: 'network'; message: string }
  | { kind: 'server'; message: string }
  | { kind: 'malformed'; message: string }

function errorIcon(kind: UrlError['kind']) {
  switch (kind) {
    case 'invalid_url':
    case 'unsupported_protocol':
      return SearchX
    case 'network':
      return WifiOff
    case 'server':
      return ServerCrash
    case 'malformed':
      return AlertTriangle
  }
}

// ─── Evidence Row ───────────────────────────────────────────
function EvidenceRow({ item, index }: { item: Evidence; index: number }) {
  const meta = SEVERITY_META[item.severity]
  return (
    <motion.li
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className="flex items-start gap-3 p-3 rounded-lg glass border border-border/40"
    >
      <AlertTriangle
        className="w-4 h-4 mt-0.5 shrink-0"
        style={{ color: meta.color }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="text-sm font-medium text-foreground">{item.title}</span>
          <Badge
            variant="outline"
            className="text-[10px] px-1.5 py-0"
            style={{ color: meta.color, borderColor: `${meta.color}50`, backgroundColor: meta.bg }}
          >
            {meta.label}
          </Badge>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-cyan/30 text-cyan">
            +{item.contribution}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
      </div>
    </motion.li>
  )
}

// ─── Main Phishing Detector Page ────────────────────────────
export default function PhishingDetector() {
  const [emailContent, setEmailContent] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const [emailResult, setEmailResult] = useState<EmailAnalysisResult | null>(null)
  const [urlResult, setUrlResult] = useState<HeuristicResult | null>(null)
  const [emailLoading, setEmailLoading] = useState(false)
  const [urlLoading, setUrlLoading] = useState(false)
  const [urlError, setUrlError] = useState<UrlError | null>(null)
  const { recordToolUsed } = useUserProgress()

  const handleEmailAnalysis = useCallback(() => {
    if (!emailContent.trim() || emailLoading) return
    recordToolUsed('phishing-detector')
    setEmailLoading(true)
    setEmailResult(null)
    const delay = 1000 + Math.random() * 1000
    setTimeout(() => {
      const result = analyzeEmail(emailContent)
      setEmailResult(result)
      setEmailLoading(false)
    }, delay)
  }, [emailContent, emailLoading, recordToolUsed])

  /**
   * POST the URL to the PhishTrace API and display the structured result.
   * Guards against duplicate submissions while a request is in-flight.
   */
  const handleURLAnalysis = useCallback(async () => {
    if (!urlInput.trim() || urlLoading) return
    recordToolUsed('phishing-detector')
    setUrlLoading(true)
    setUrlResult(null)
    setUrlError(null)

    try {
      const response = await fetch('/api/phishtrace/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim() }),
      })

      // Parse the response body defensively — even error responses may be
      // malformed if a proxy intercepted the request.
      let body: unknown
      try {
        body = await response.json()
      } catch {
        setUrlError({
          kind: 'malformed',
          message: 'The server returned an unreadable response. Please try again.',
        })
        return
      }

      if (!response.ok || !(body as Record<string, unknown>).ok) {
        const errBody = body as { error?: string; code?: string }
        if (errBody.code === 'invalid_url') {
          setUrlError({
            kind: 'invalid_url',
            message: errBody.error ?? 'That does not look like a valid URL. Check the format and try again.',
          })
        } else if (errBody.code === 'unsupported_protocol') {
          setUrlError({
            kind: 'unsupported_protocol',
            message: errBody.error ?? 'Only HTTP and HTTPS URLs can be analyzed.',
          })
        } else if (response.status >= 500) {
          setUrlError({
            kind: 'server',
            message: 'The analysis service is temporarily unavailable. Please try again in a moment.',
          })
        } else {
          setUrlError({
            kind: 'server',
            message: errBody.error ?? `Analysis failed (HTTP ${response.status}).`,
          })
        }
        return
      }

      // Basic shape validation — guard against a malformed success payload.
      const result = (body as { result?: unknown }).result
      if (
        !result ||
        typeof (result as HeuristicResult).score !== 'number' ||
        !Array.isArray((result as HeuristicResult).evidence) ||
        typeof (result as HeuristicResult).riskCategory !== 'string'
      ) {
        setUrlError({
          kind: 'malformed',
          message: 'The analysis response was incomplete. Please try again.',
        })
        return
      }

      setUrlResult(result as HeuristicResult)
    } catch {
      // fetch() only rejects on network-level failures (DNS, connection refused, etc.)
      setUrlError({
        kind: 'network',
        message: 'Could not reach the analysis service. Check your connection and try again.',
      })
    } finally {
      setUrlLoading(false)
    }
  }, [urlInput, urlLoading, recordToolUsed])

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pt-24">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
          <span className="gradient-text">Phishing Detector</span>
        </h1>
        <div className="neon-line w-32 mx-auto mb-4" />
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Paste an email or URL to analyze it for phishing indicators. URL analysis runs on the
          server with the PhishTrace heuristic engine.
        </p>
      </motion.div>

      {/* Example Indicators */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex flex-wrap justify-center gap-2 mb-10"
      >
        {emailIndicators.map((indicator) => (
          <Badge
            key={indicator}
            variant="outline"
            className="border-cyber-red/30 text-cyber-red/80 text-xs"
          >
            <AlertTriangle className="w-3 h-3 mr-1" />
            {indicator}
          </Badge>
        ))}
      </motion.div>

      {/* Tabs */}
      <Tabs defaultValue="email" className="w-full">
        <TabsList className="mx-auto flex w-full max-w-md glass-strong">
          <TabsTrigger
            value="email"
            className="flex-1 gap-2 data-[state=active]:bg-cyan/10 data-[state=active]:text-cyan"
          >
            <Mail className="w-4 h-4" />
            Email Analysis
          </TabsTrigger>
          <TabsTrigger
            value="url"
            className="flex-1 gap-2 data-[state=active]:bg-cyan/10 data-[state=active]:text-cyan"
          >
            <Globe className="w-4 h-4" />
            URL Analysis
          </TabsTrigger>
        </TabsList>

        {/* Email Analysis Tab (legacy mock — unchanged) */}
        <TabsContent value="email">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="glass-strong border-border/50">
              <CardContent className="p-6 space-y-6">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Paste Email Content
                  </label>
                  <Textarea
                    placeholder="Paste the suspicious email content here... (e.g., 'Dear Customer, your account has been compromised. Click here to verify...')"
                    value={emailContent}
                    onChange={(e) => setEmailContent(e.target.value)}
                    className="min-h-[140px] glass border-border/50 focus:border-cyan/50 resize-none"
                  />
                </div>

                <Button
                  onClick={handleEmailAnalysis}
                  disabled={emailLoading || !emailContent.trim()}
                  className="w-full sm:w-auto gap-2 bg-cyan/10 text-cyan hover:bg-cyan/20 border border-cyan/30"
                >
                  {emailLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-4 h-4" />
                      Analyze Email
                    </>
                  )}
                </Button>

                <AnimatePresence mode="wait">
                  {emailResult && (
                    <motion.div
                      key="email-result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                      className="space-y-6 pt-4"
                    >
                      <div className="neon-line" />

                      <RiskGauge score={emailResult.riskScore} icon={getRiskIcon(emailResult.riskScore)} />

                      <div className="text-center">
                        <Badge
                          className={`text-sm px-4 py-1.5 ${getRiskGlowClass(emailResult.riskScore)}`}
                          style={{
                            backgroundColor: `${getRiskColor(emailResult.riskScore)}20`,
                            color: getRiskColor(emailResult.riskScore),
                            borderColor: `${getRiskColor(emailResult.riskScore)}40`,
                          }}
                        >
                          {emailResult.riskLevel}
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <ChevronRight className="w-4 h-4 text-cyan" />
                          Analysis Findings
                        </h3>
                        <ul className="space-y-2">
                          {emailResult.findings.map((finding, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.15 }}
                              className="animate-fade-up-stagger flex items-start gap-2 text-sm text-muted-foreground"
                              style={{ '--stagger-i': i } as React.CSSProperties}
                            >
                              <AlertTriangle
                                className="w-4 h-4 mt-0.5 shrink-0"
                                style={{ color: getRiskColor(emailResult.riskScore) }}
                              />
                              {finding}
                            </motion.li>
                          ))}
                        </ul>
                      </div>

                      <div className="glass rounded-lg p-4">
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {emailResult.details}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* URL Analysis Tab — PhishTrace API-backed */}
        <TabsContent value="url">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="glass-strong border-border/50">
              <CardContent className="p-6 space-y-6">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Enter URL to Analyze
                  </label>
                  <div className="relative">
                    <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="e.g., https://example.com"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleURLAnalysis()
                      }}
                      disabled={urlLoading}
                      className="pl-10 glass border-border/50 focus:border-cyan/50"
                    />
                  </div>
                </div>

                {/* URL Indicators */}
                <div className="flex flex-wrap gap-2">
                  {urlIndicators.map((indicator) => (
                    <Badge
                      key={indicator}
                      variant="outline"
                      className="border-cyber-amber/30 text-cyber-amber/80 text-xs"
                    >
                      {indicator}
                    </Badge>
                  ))}
                </div>

                <Button
                  onClick={handleURLAnalysis}
                  disabled={urlLoading || !urlInput.trim()}
                  className="w-full sm:w-auto gap-2 bg-cyan/10 text-cyan hover:bg-cyan/20 border border-cyan/30"
                >
                  {urlLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing…
                    </>
                  ) : (
                    <>
                      <ExternalLink className="w-4 h-4" />
                      Analyze URL
                    </>
                  )}
                </Button>

                {/* Error display */}
                <AnimatePresence mode="wait">
                  {urlError && !urlLoading && (
                    <motion.div
                      key="url-error"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="flex items-start gap-3 p-4 rounded-lg border border-cyber-red/40 bg-cyber-red/10"
                    >
                      {(() => {
                        const Icon = errorIcon(urlError.kind)
                        return <Icon className="w-5 h-5 text-cyber-red shrink-0 mt-0.5" />
                      })()}
                      <div className="flex-1">
                        <p className="text-sm font-medium text-cyber-red mb-0.5">
                          {urlError.kind === 'network'
                            ? 'Connection failed'
                            : urlError.kind === 'server'
                              ? 'Service error'
                              : urlError.kind === 'malformed'
                                ? 'Unexpected response'
                                : 'Invalid URL'}
                        </p>
                        <p className="text-sm text-cyber-red/80 leading-relaxed">{urlError.message}</p>
                      </div>
                      <button
                        onClick={() => setUrlError(null)}
                        className="text-cyber-red/50 hover:text-cyber-red text-xs shrink-0"
                        aria-label="Dismiss error"
                      >
                        ✕
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* URL Results */}
                <AnimatePresence mode="wait">
                  {urlResult && !urlLoading && (
                    <motion.div
                      key="url-result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                      className="space-y-6 pt-4"
                    >
                      <div className="neon-line" />

                      {/* Risk Gauge + category */}
                      <RiskGauge
                        score={urlResult.score}
                        icon={getRiskIcon(urlResult.score)}
                      />
                      <div className="text-center">
                        <Badge
                          className={`text-sm px-4 py-1.5 ${CATEGORY_META[urlResult.riskCategory].glow}`}
                          style={{
                            backgroundColor: `${CATEGORY_META[urlResult.riskCategory].color}20`,
                            color: CATEGORY_META[urlResult.riskCategory].color,
                            borderColor: `${CATEGORY_META[urlResult.riskCategory].color}40`,
                          }}
                        >
                          {CATEGORY_META[urlResult.riskCategory].label}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-2">
                          Heuristic score · {urlResult.score}/100
                        </p>
                      </div>

                      {/* Analyzed URL details */}
                      <div className="glass rounded-lg p-4 space-y-2">
                        <div className="flex items-start gap-2">
                          <Globe className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">Hostname</p>
                            <p className="text-sm font-mono text-foreground truncate">{urlResult.normalized.host}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Link2 className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">Analyzed URL</p>
                            <p className="text-xs font-mono text-muted-foreground break-all">{urlResult.normalized.href}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Lock className="w-4 h-4 text-cyan shrink-0" />
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${urlResult.normalized.secure ? 'border-cyber-green/40 text-cyber-green' : 'border-cyber-amber/40 text-cyber-amber'}`}
                          >
                            {urlResult.normalized.secure ? 'HTTPS' : 'HTTP (unencrypted)'}
                          </Badge>
                        </div>
                      </div>

                      {/* Evidence */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-cyan" />
                          Evidence ({urlResult.evidence.length} {urlResult.evidence.length === 1 ? 'finding' : 'findings'})
                        </h3>
                        {urlResult.evidence.length === 0 ? (
                          <div className="flex items-start gap-2 p-3 rounded-lg glass border border-cyber-green/30">
                            <ShieldCheck className="w-4 h-4 text-cyber-green shrink-0 mt-0.5" />
                            <p className="text-sm text-muted-foreground">
                              No suspicious URL patterns were detected by the heuristic engine.
                            </p>
                          </div>
                        ) : (
                          <ul className="space-y-2">
                            {urlResult.evidence.map((item, i) => (
                              <EvidenceRow key={item.rule} item={item} index={i} />
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* Recommendations */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <ChevronRight className="w-4 h-4 text-cyan" />
                          Recommended Actions
                        </h3>
                        <ul className="space-y-2">
                          {urlResult.recommendations.map((rec, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.1 }}
                              className="flex items-start gap-2 text-sm text-muted-foreground"
                            >
                              <Info className="w-4 h-4 mt-0.5 shrink-0 text-cyan" />
                              {rec}
                            </motion.li>
                          ))}
                        </ul>
                      </div>

                      {/* Heuristic disclaimer — required: never claim verified safety */}
                      <div className="flex items-start gap-3 p-4 rounded-lg border border-cyan/20 bg-cyan/5">
                        <ShieldQuestion className="w-5 h-5 text-cyan shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-foreground mb-1">About this analysis</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            This result comes from <span className="text-cyan">heuristic pattern analysis only</span> —
                            no live threat-intelligence database was queried. Heuristics cannot guarantee a URL
                            is safe or unsafe. Always verify links independently and never enter credentials on
                            a page you do not fully trust.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </section>
  )
}
