'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mail,
  Link2,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  ShieldX,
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
  Radar,
  CloudOff,
  Clock,
  KeyRound,
  Bug,
  EyeOff,
  SatelliteDish,
  CheckCircle2,
  Sparkles,
  History,
  Database,
  Trash2,
  RotateCcw,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useUserProgress } from '@/hooks/use-user-progress'
import { useScanHistory } from '@/hooks/use-scan-history'
import type {
  HeuristicResult,
  Evidence,
  Severity,
  RiskCategory,
  ScanResult,
  ScanHistoryItem,
  ThreatIntelResult,
  ThreatIntelStatus,
} from '@/lib/phishtrace/types'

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

// ─── Threat-Intelligence Display Helpers ───────────────────────────────
/**
 * Metadata for each distinct live-lookup status. Each entry binds an icon,
 * a color theme, a short headline, and the semantic "bucket" the UI uses to
 * pick the right framing (success / failure / warning / danger).
 *
 * The four buckets the UI must distinguish:
 *   'match'        → confirmed live threat (red, danger)
 *   'no_match'     → live lookup completed, no match (green, success-but-caveat)
 *   'unavailable' / 'misconfigured' / 'timeout' / 'rate_limited' / 'error'
 *                  → live lookup NOT completed (amber, warning)
 */
type ThreatIntelBucket = 'match' | 'no_match' | 'unavailable'

interface ThreatIntelMeta {
  icon: React.ElementType
  color: string
  bg: string
  border: string
  headline: string
  bucket: ThreatIntelBucket
}

const THREAT_INTEL_META: Record<ThreatIntelStatus, ThreatIntelMeta> = {
  match: {
    icon: ShieldX,
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.10)',
    border: 'rgba(239,68,68,0.45)',
    headline: 'Confirmed known threat',
    bucket: 'match',
  },
  no_match: {
    icon: CheckCircle2,
    color: '#22C55E',
    bg: 'rgba(34,197,94,0.10)',
    border: 'rgba(34,197,94,0.40)',
    headline: 'No known threat returned',
    bucket: 'no_match',
  },
  unavailable: {
    icon: CloudOff,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.10)',
    border: 'rgba(245,158,11,0.40)',
    headline: 'Live verification not completed',
    bucket: 'unavailable',
  },
  misconfigured: {
    icon: KeyRound,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.10)',
    border: 'rgba(245,158,11,0.40)',
    headline: 'Live verification not configured',
    bucket: 'unavailable',
  },
  timeout: {
    icon: Clock,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.10)',
    border: 'rgba(245,158,11,0.40)',
    headline: 'Live lookup timed out',
    bucket: 'unavailable',
  },
  rate_limited: {
    icon: Radar,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.10)',
    border: 'rgba(245,158,11,0.40)',
    headline: 'Live lookup rate-limited',
    bucket: 'unavailable',
  },
  error: {
    icon: Bug,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.10)',
    border: 'rgba(245,158,11,0.40)',
    headline: 'Live lookup failed',
    bucket: 'unavailable',
  },
}

/** Human-readable label for a Google Safe Browsing threat type enum. */
function threatTypeLabel(t: string): string {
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
          className="text-4xl font-bold tabular-nums"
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

// ─── Live Threat-Intelligence Card ─────────────────────────
/**
 * Renders the Google Safe Browsing v5 layer distinctly from the heuristic
 * layer. The four buckets the UI must distinguish visually:
 *
 *   match       → red panel, lists matched threat types
 *   no_match    → green panel, "no known threat" (with the explicit caveat
 *                 that this is not a safety guarantee)
 *   unavailable → amber panel, "live verification not completed" + reason
 *
 * Attribution and the data-sharing reminder are always shown.
 */
function ThreatIntelCard({ threatIntel }: { threatIntel: ThreatIntelResult }) {
  const meta = THREAT_INTEL_META[threatIntel.status]
  const Icon = meta.icon
  const lookedUpAt = new Date(threatIntel.lookedUpAt)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      className="rounded-lg border overflow-hidden"
      style={{
        borderColor: meta.border,
        backgroundColor: meta.bg,
      }}
    >
      {/* Header row */}
      <div className="flex items-start gap-3 p-4">
        <div
          className="shrink-0 w-9 h-9 rounded-md flex items-center justify-center"
          style={{ backgroundColor: `${meta.color}20`, border: `1px solid ${meta.color}40` }}
        >
          <Icon className="w-5 h-5" style={{ color: meta.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <SatelliteDish className="w-3.5 h-3.5" style={{ color: meta.color }} />
              Live Threat Intelligence
            </h3>
            <Badge
              variant="outline"
              className="text-[10px] px-1.5 py-0"
              style={{ color: meta.color, borderColor: `${meta.color}50`, backgroundColor: `${meta.color}15` }}
            >
              {meta.headline}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
            {threatIntel.message}
          </p>
        </div>
      </div>

      {/* Matched threat types (only when status === 'match') */}
      {threatIntel.status === 'match' && threatIntel.threatTypes.length > 0 && (
        <div className="px-4 pb-3 -mt-1">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
            Matched threat types
          </p>
          <div className="flex flex-wrap gap-1.5">
            {threatIntel.threatTypes.map((t, i) => (
              <Badge
                key={`${t}-${i}`}
                variant="outline"
                className="text-[11px] px-2 py-0.5 border-cyber-red/50 text-cyber-red bg-cyber-red/10"
              >
                <ShieldX className="w-3 h-3 mr-1" />
                {threatTypeLabel(t)}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Footer: provenance + timestamp */}
      <div className="px-4 py-2 border-t border-border/30 bg-background/30 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground/70">
        <span className="flex items-center gap-1">
          <Sparkles className="w-2.5 h-2.5" />
          Source: Google Safe Browsing v5
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-2.5 h-2.5" />
          Looked up: {lookedUpAt.toLocaleString()}
        </span>
        {threatIntel.expireTime && (
          <span className="flex items-center gap-1">
            <Info className="w-2.5 h-2.5" />
            Cache expires: {new Date(threatIntel.expireTime).toLocaleString()}
          </span>
        )}
      </div>

      {/* Bucket-specific secondary guidance */}
      {meta.bucket === 'no_match' && (
        <div className="px-4 py-2 border-t border-cyber-green/20 bg-cyber-green/5">
          <p className="text-[11px] text-cyber-green/90 leading-relaxed">
            Google returned no matching threat for this lookup. <span className="font-semibold">This does not
            guarantee the URL is safe</span> — only that no known threat was returned. New threats take time
            to be indexed.
          </p>
        </div>
      )}
      {meta.bucket === 'unavailable' && (
        <div className="px-4 py-2 border-t border-cyber-amber/20 bg-cyber-amber/5">
          <p className="text-[11px] text-cyber-amber/90 leading-relaxed">
            Heuristic analysis above still ran. The local pattern-based score is your best available signal
            until live verification can complete.
          </p>
        </div>
      )}
      {meta.bucket === 'match' && (
        <div className="px-4 py-2 border-t border-cyber-red/20 bg-cyber-red/5">
          <p className="text-[11px] text-cyber-red/90 leading-relaxed">
            This URL appears on Google&apos;s list of known threats. Do not visit it, and do not enter any
            credentials or personal information. If you already did, change your passwords immediately.
          </p>
        </div>
      )}
    </motion.div>
  )
}

// ─── Scan History Panel ─────────────────────────────────────
/**
 * Recent-scan history list with timestamps, risk badges, and a "revisit"
 * action that reloads a past report into the main result view.
 *
 * Authenticated users see server-side history (from the DB via the history
 * API). Guests see localStorage history. The source is shown with a small
 * badge (Database / Local) so it's clear where the data lives.
 */
function intelStatusBadge(status: ScanHistoryItem['intelStatus']) {
  switch (status) {
    case 'checked_threat':
      return { label: 'Live: threat', color: '#EF4444', icon: ShieldX }
    case 'checked_clean':
      return { label: 'Live: clean', color: '#22C55E', icon: CheckCircle2 }
    case 'error':
      return { label: 'Live: error', color: '#F59E0B', icon: Bug }
    case 'unavailable':
    default:
      return { label: 'Heuristic only', color: '#94A3B8', icon: CloudOff }
  }
}

function ScanHistoryPanel({
  items,
  loading,
  error,
  mode,
  onRevisit,
  onRemove,
  onRefresh,
  revisitingId,
}: {
  items: ScanHistoryItem[]
  loading: boolean
  error: string | null
  mode: 'database' | 'local'
  onRevisit: (item: ScanHistoryItem) => void
  onRemove: (id: string) => void
  onRefresh: () => void
  revisitingId: string | null
}) {
  return (
    <div className="rounded-lg border border-border/50 glass overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border/40 bg-background/30">
        <div className="flex items-center gap-2 min-w-0">
          <History className="w-4 h-4 text-cyan shrink-0" />
          <h3 className="text-sm font-semibold text-foreground truncate">
            Recent Scans
          </h3>
          <Badge
            variant="outline"
            className="text-[10px] px-1.5 py-0 shrink-0"
            title={
              mode === 'database'
                ? 'Stored in your account (server-side, RLS-protected)'
                : 'Stored in this browser only (localStorage)'
            }
          >
            {mode === 'database' ? (
              <>
                <Database className="w-2.5 h-2.5 mr-1" />
                Synced
              </>
            ) : (
              <>
                <Lock className="w-2.5 h-2.5 mr-1" />
                Local
              </>
            )}
          </Badge>
          {!loading && items.length > 0 && (
            <span className="text-[10px] text-muted-foreground/60">
              {items.length} {items.length === 1 ? 'scan' : 'scans'}
            </span>
          )}
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="text-muted-foreground hover:text-cyan transition-colors disabled:opacity-40 shrink-0"
          aria-label="Refresh scan history"
          title="Refresh"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Body */}
      <div className="max-h-80 overflow-y-auto scrollbar-cyber">
        {loading ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            <span className="text-sm">Loading history…</span>
          </div>
        ) : error ? (
          <div className="flex items-start gap-2 p-4 text-sm text-cyber-red/80">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center px-4">
            <History className="w-6 h-6 text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">
              No scans yet.
            </p>
            <p className="text-xs text-muted-foreground/60 mt-0.5">
              {mode === 'database'
                ? 'Your scans will appear here after analysis.'
                : 'Guest scans are saved in this browser only.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border/30">
            {items.map((item, i) => {
              const meta = CATEGORY_META[item.finalRiskCategory]
              const intel = intelStatusBadge(item.intelStatus)
              const IntelIcon = intel.icon
              const isRevisiting = revisitingId === item.id
              return (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.3) }}
                  className="group flex items-center gap-3 px-4 py-2.5 hover:bg-cyan/5 transition-colors"
                >
                  {/* Score chip */}
                  <div
                    className="shrink-0 w-10 h-10 rounded-md flex flex-col items-center justify-center border"
                    style={{
                      borderColor: `${meta.color}40`,
                      backgroundColor: `${meta.color}12`,
                    }}
                    title={`${item.finalScore}/100 · ${item.finalRiskLabel}`}
                  >
                    <span
                      className="text-sm font-bold tabular-nums leading-none"
                      style={{ color: meta.color }}
                    >
                      {item.finalScore}
                    </span>
                  </div>

                  {/* Main info */}
                  <button
                    onClick={() => onRevisit(item)}
                    disabled={isRevisiting}
                    className="flex-1 min-w-0 text-left disabled:opacity-50"
                    title="Click to revisit this report"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Globe className="w-3 h-3 text-muted-foreground shrink-0" />
                      <span className="text-xs font-mono text-foreground truncate">
                        {item.host ?? item.url}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <Badge
                        variant="outline"
                        className="text-[9px] px-1 py-0 leading-none"
                        style={{ color: meta.color, borderColor: `${meta.color}50` }}
                      >
                        {item.finalRiskLabel}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="text-[9px] px-1 py-0 leading-none border-border/40 text-muted-foreground"
                        title={intel.label}
                      >
                        <IntelIcon className="w-2 h-2 mr-0.5" style={{ color: intel.color }} />
                        {intel.label}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground/60 flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {formatRelative(item.createdAt)}
                      </span>
                    </div>
                  </button>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isRevisiting ? (
                      <Loader2 className="w-3.5 h-3.5 text-cyan animate-spin" />
                    ) : (
                      <button
                        onClick={() => onRevisit(item)}
                        className="text-muted-foreground hover:text-cyan p-1"
                        aria-label="Revisit report"
                        title="Revisit report"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {mode === 'local' && (
                      <button
                        onClick={() => onRemove(item.id)}
                        className="text-muted-foreground hover:text-cyber-red p-1"
                        aria-label="Delete scan"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </motion.li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

/** Compact relative-time formatter ("just now", "5m ago", "2h ago", "3d ago"). */
function formatRelative(iso: string): string {
  try {
    const then = new Date(iso).getTime()
    const now = Date.now()
    const diff = Math.max(0, now - then)
    const min = Math.floor(diff / 60_000)
    if (min < 1) return 'just now'
    if (min < 60) return `${min}m ago`
    const hr = Math.floor(min / 60)
    if (hr < 24) return `${hr}h ago`
    const day = Math.floor(hr / 24)
    if (day < 30) return `${day}d ago`
    return new Date(iso).toLocaleDateString()
  } catch {
    return ''
  }
}

// ─── Main Phishing Detector Page ────────────────────────────
export default function PhishingDetector() {
  const [emailContent, setEmailContent] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const [emailResult, setEmailResult] = useState<EmailAnalysisResult | null>(null)
  const [urlResult, setUrlResult] = useState<ScanResult | null>(null)
  const [emailLoading, setEmailLoading] = useState(false)
  const [urlLoading, setUrlLoading] = useState(false)
  const [urlError, setUrlError] = useState<UrlError | null>(null)
  const [revisitingId, setRevisitingId] = useState<string | null>(null)
  const [saveToast, setSaveToast] = useState<{ ok: boolean; message: string } | null>(null)
  const { recordToolUsed } = useUserProgress()
  const history = useScanHistory()

  // Auto-dismiss the save toast after a few seconds.
  useEffect(() => {
    if (!saveToast) return
    const t = setTimeout(() => setSaveToast(null), 5000)
    return () => clearTimeout(t)
  }, [saveToast])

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
      // The new response shape is { result: { heuristic, threatIntel, ... } }.
      const result = (body as { result?: unknown }).result as Partial<ScanResult> | undefined
      if (
        !result ||
        typeof result.finalScore !== 'number' ||
        typeof result.finalRiskCategory !== 'string' ||
        typeof result.confirmedThreat !== 'boolean' ||
        !result.heuristic ||
        typeof result.heuristic.score !== 'number' ||
        !Array.isArray(result.heuristic.evidence) ||
        typeof result.heuristic.riskCategory !== 'string' ||
        !result.threatIntel ||
        typeof result.threatIntel.status !== 'string' ||
        result.threatIntel.source !== 'safe_browsing_v5'
      ) {
        setUrlError({
          kind: 'malformed',
          message: 'The analysis response was incomplete. Please try again.',
        })
        return
      }

      const finalResult = result as ScanResult
      setUrlResult(finalResult)

      // Record in history. For authenticated users the server already saved
      // the row; this refreshes the list. For guests it stores a local copy.
      // We don't await this — the result is already visible to the user.
      void history.addScan(finalResult).then(() => {
        // Surface a toast based on the honest save outcome.
        const s = history.lastSave
        if (s && !s.saved && s.source === 'database') {
          setSaveToast({
            ok: false,
            message:
              s.error ? `Scan analyzed, but not saved: ${s.error}` : 'Scan analyzed, but not saved to history.',
          })
        } else if (s && s.saved && s.source === 'local') {
          setSaveToast({
            ok: true,
            message: 'Scan saved to this browser (sign in to sync history).',
          })
        } else if (s && s.saved && s.source === 'database') {
          setSaveToast({ ok: true, message: 'Scan saved to your history.' })
        }
      })
    } catch {
      // fetch() only rejects on network-level failures (DNS, connection refused, etc.)
      setUrlError({
        kind: 'network',
        message: 'Could not reach the analysis service. Check your connection and try again.',
      })
    } finally {
      setUrlLoading(false)
    }
  }, [urlInput, urlLoading, recordToolUsed, history])

  /**
   * Revisit a past scan: fetch the full detail and load it into the result
   * view so the user sees the exact same report (no re-analysis).
   */
  const handleRevisit = useCallback(
    async (item: ScanHistoryItem) => {
      setRevisitingId(item.id)
      setUrlError(null)
      try {
        const detail = await history.revisit(item.id)
        if (!detail) {
          setSaveToast({
            ok: false,
            message: 'Could not load that scan. It may have been deleted.',
          })
          return
        }
        setUrlResult(detail.result)
        setUrlInput(detail.url)
        // Scroll the result into view.
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      } finally {
        setRevisitingId(null)
      }
    },
    [history]
  )

  const handleRemoveScan = useCallback(
    async (id: string) => {
      await history.remove(id)
    },
    [history]
  )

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
                    aria-label="Email content to analyze"
                    className="min-h-[140px] input-cyber resize-none"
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
                      aria-label="URL to analyze"
                      className="pl-10 input-cyber"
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

                {/* Privacy notice — must be shown BEFORE the user submits. */}
                <div className="flex items-start gap-3 p-3 rounded-lg border border-cyber-amber/25 bg-cyber-amber/5">
                  <EyeOff className="w-4 h-4 text-cyber-amber shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    URL analysis also queries <span className="text-cyber-amber font-medium">Google Safe Browsing</span>,
                    which submits the URL to Google for reputation lookup. Do not submit URLs that contain
                    private tokens, session IDs, or sensitive personal data.
                  </p>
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

                      {/* ─── Final Risk Gauge (merged score) ───────────────── */}
                      <RiskGauge
                        score={urlResult.finalScore}
                        icon={urlResult.confirmedThreat ? ShieldX : getRiskIcon(urlResult.finalScore)}
                      />
                      <div className="text-center">
                        <Badge
                          className={`text-sm px-4 py-1.5 ${CATEGORY_META[urlResult.finalRiskCategory].glow}`}
                          style={{
                            backgroundColor: `${CATEGORY_META[urlResult.finalRiskCategory].color}20`,
                            color: CATEGORY_META[urlResult.finalRiskCategory].color,
                            borderColor: `${CATEGORY_META[urlResult.finalRiskCategory].color}40`,
                          }}
                        >
                          {urlResult.confirmedThreat
                            ? 'Confirmed threat'
                            : CATEGORY_META[urlResult.finalRiskCategory].label}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-2">
                          Final risk · {urlResult.finalScore}/100
                          {urlResult.confirmedThreat && (
                            <span className="text-cyber-red ml-1">
                              · live match overrides heuristic
                            </span>
                          )}
                        </p>
                        {/* Always show the heuristic score separately so users
                            can see both assessments side by side. */}
                        {urlResult.finalScore !== urlResult.heuristic.score && (
                          <p className="text-[11px] text-muted-foreground/70 mt-1">
                            Heuristic-only score was {urlResult.heuristic.score}/100 ({urlResult.heuristic.riskLabel})
                          </p>
                        )}
                      </div>

                      {/* ─── Live Threat Intelligence layer ─────────────────── */}
                      <ThreatIntelCard threatIntel={urlResult.threatIntel} />

                      {/* ─── Analyzed URL details (from heuristic) ─────────── */}
                      <div className="glass rounded-lg p-4 space-y-2">
                        <div className="flex items-start gap-2">
                          <Globe className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">Hostname</p>
                            <p className="text-sm font-mono text-foreground truncate">
                              {urlResult.heuristic.normalized.host}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Link2 className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">Analyzed URL</p>
                            <p className="text-xs font-mono text-muted-foreground break-all">
                              {urlResult.heuristic.normalized.href}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Lock className="w-4 h-4 text-cyan shrink-0" />
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${urlResult.heuristic.normalized.secure ? 'border-cyber-green/40 text-cyber-green' : 'border-cyber-amber/40 text-cyber-amber'}`}
                          >
                            {urlResult.heuristic.normalized.secure ? 'HTTPS' : 'HTTP (unencrypted)'}
                          </Badge>
                        </div>
                      </div>

                      {/* ─── Heuristic Evidence ────────────────────────────── */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-cyan" />
                          Heuristic Evidence ({urlResult.heuristic.evidence.length}{' '}
                          {urlResult.heuristic.evidence.length === 1 ? 'finding' : 'findings'})
                        </h3>
                        <p className="text-[11px] text-muted-foreground/70 -mt-1">
                          Local pattern analysis only · score {urlResult.heuristic.score}/100
                        </p>
                        {urlResult.heuristic.evidence.length === 0 ? (
                          <div className="flex items-start gap-2 p-3 rounded-lg glass border border-cyber-green/30">
                            <ShieldCheck className="w-4 h-4 text-cyber-green shrink-0 mt-0.5" />
                            <p className="text-sm text-muted-foreground">
                              No suspicious URL patterns were detected by the heuristic engine.
                            </p>
                          </div>
                        ) : (
                          <ul className="space-y-2">
                            {urlResult.heuristic.evidence.map((item, i) => (
                              <EvidenceRow key={item.rule} item={item} index={i} />
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* ─── Recommendations ────────────────────────────────── */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <ChevronRight className="w-4 h-4 text-cyan" />
                          Recommended Actions
                        </h3>
                        <ul className="space-y-2">
                          {urlResult.heuristic.recommendations.map((rec, i) => (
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

                      {/* ─── Disclaimer + Google attribution ──────────────── */}
                      <div className="flex items-start gap-3 p-4 rounded-lg border border-cyan/20 bg-cyan/5">
                        <ShieldQuestion className="w-5 h-5 text-cyan shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">About this analysis</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            This result combines <span className="text-cyan">local heuristic pattern analysis</span> with
                            a <span className="text-cyan">live Google Safe Browsing v5</span> lookup. Heuristics can
                            miss novel threats, and Safe Browsing may not have indexed every malicious URL —
                            detection may be incomplete and accuracy is not guaranteed.
                          </p>
                          <p className="text-[11px] text-muted-foreground/70 leading-relaxed pt-1">
                            A "no known threat returned" status means Google returned no match for this lookup —
                            it does <span className="font-semibold">not</span> guarantee the URL is safe. Always
                            verify links independently and never enter credentials on a page you do not fully trust.
                          </p>
                          <p className="text-[10px] text-muted-foreground/60 pt-1.5 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            Live threat data provided by Google Safe Browsing v5 —
                            <a
                              href="https://developers.google.com/safe-browsing"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline hover:text-cyan inline-flex items-center gap-0.5"
                            >
                              learn more
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* ── Save outcome toast (honest feedback) ──────────────── */}
                <AnimatePresence>
                  {saveToast && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className={`flex items-start gap-2 p-3 rounded-lg border text-xs ${
                        saveToast.ok
                          ? 'border-cyber-green/30 bg-cyber-green/5 text-cyber-green'
                          : 'border-cyber-amber/30 bg-cyber-amber/5 text-cyber-amber'
                      }`}
                    >
                      {saveToast.ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      )}
                      <span className="leading-relaxed">{saveToast.message}</span>
                      <button
                        onClick={() => setSaveToast(null)}
                        className="ml-auto text-current/60 hover:text-current text-[10px] shrink-0"
                        aria-label="Dismiss"
                      >
                        ✕
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* ── Recent scan history ──────────────────────────────── */}
                <ScanHistoryPanel
                  items={history.items}
                  loading={history.loading}
                  error={history.error}
                  mode={history.mode}
                  onRevisit={handleRevisit}
                  onRemove={handleRemoveScan}
                  onRefresh={() => void history.refresh()}
                  revisitingId={revisitingId}
                />
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </section>
  )
}
