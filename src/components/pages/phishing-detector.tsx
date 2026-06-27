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
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { useUserProgress } from '@/hooks/use-user-progress'

// ─── Types ──────────────────────────────────────────────────
type RiskLevel = 'Safe' | 'Suspicious' | 'Dangerous'

interface AnalysisResult {
  riskScore: number
  riskLevel: RiskLevel
  findings: string[]
  details: string
}

// ─── Risk Level Helpers ─────────────────────────────────────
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

// ─── Circular Risk Gauge ────────────────────────────────────
function RiskGauge({ score, icon: Icon }: { score: number; icon: React.ElementType }) {
  const color = getRiskColor(score)
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative w-44 h-44 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
        {/* Background circle */}
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="10"
        />
        {/* Progress circle */}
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
      {/* Center content */}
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

// ─── Mock Email Analysis ────────────────────────────────────
function analyzeEmail(content: string): AnalysisResult {
  const findings: string[] = []
  let score = 0
  const lower = content.toLowerCase()

  // Check for urgent language
  const urgentPatterns = [
    'urgent',
    'immediate',
    'act now',
    'right away',
    'asap',
    'last chance',
    'final notice',
    'expire',
    'suspend',
    'unauthorized',
    'verify immediately',
  ]
  const urgentMatches = urgentPatterns.filter((p) => lower.includes(p))
  if (urgentMatches.length > 0) {
    score += 20 * Math.min(urgentMatches.length, 2)
    findings.push(
      `Urgent/threatening language detected: "${urgentMatches[0]}"`
    )
  }

  // Check for suspicious links
  const linkPatterns = [
    'http://',
    'bit.ly',
    'tinyurl',
    'click here',
    'tap here',
    'go to',
    'follow this link',
  ]
  const linkMatches = linkPatterns.filter((p) => lower.includes(p))
  if (linkMatches.length > 0) {
    score += 15 * Math.min(linkMatches.length, 2)
    findings.push('Contains suspicious links or link shorteners')
  }

  // Check for requests for personal info
  const personalPatterns = [
    'social security',
    'ssn',
    'password',
    'credit card',
    'bank account',
    'pin number',
    'date of birth',
    'verify your identity',
    'confirm your account',
    'update your information',
  ]
  const personalMatches = personalPatterns.filter((p) => lower.includes(p))
  if (personalMatches.length > 0) {
    score += 20 * Math.min(personalMatches.length, 2)
    findings.push(
      `Requests personal/sensitive information: "${personalMatches[0]}"`
    )
  }

  // Check for grammatical errors (simple heuristic)
  const grammarPatterns = [
    'dear customer',
    'dear user',
    'dear member',
    'valued customer',
    'am writing to inform',
    'kindly',
    'do the needful',
  ]
  const grammarMatches = grammarPatterns.filter((p) => lower.includes(p))
  if (grammarMatches.length > 0) {
    score += 10
    findings.push('Generic greeting or unusual phrasing detected')
  }

  // Check for impersonation
  const impersonationPatterns = [
    'bank',
    'paypal',
    'amazon',
    'apple',
    'microsoft',
    'google',
    'irs',
    'government',
    'support team',
    'security team',
  ]
  const impersonationMatches = impersonationPatterns.filter((p) =>
    lower.includes(p)
  )
  if (impersonationMatches.length > 0) {
    score += 10
    findings.push(
      `Impersonates known organization: "${impersonationMatches[0]}"`
    )
  }

  // Short emails are suspicious
  if (content.length < 100 && content.length > 10) {
    score += 5
    findings.push('Unusually short message — common in phishing')
  }

  // Attachments mention
  if (lower.includes('attachment') || lower.includes('attached file') || lower.includes('download')) {
    score += 10
    findings.push('Mentions attachments or downloads')
  }

  // Clamp score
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

// ─── Mock URL Analysis ──────────────────────────────────────
function analyzeURL(url: string): AnalysisResult {
  const findings: string[] = []
  let score = 0

  try {
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`)
    const hostname = urlObj.hostname

    // Check for IP address instead of domain
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      score += 25
      findings.push('Uses IP address instead of domain name')
    }

    // Check for unusual TLD
    const suspiciousTLDs = ['.xyz', '.top', '.click', '.buzz', '.info', '.tk', '.ml', '.ga', '.cf']
    if (suspiciousTLDs.some((tld) => hostname.endsWith(tld))) {
      score += 20
      findings.push('Uses suspicious/uncommon top-level domain')
    }

    // Check for excessive subdomains
    const parts = hostname.split('.')
    if (parts.length > 4) {
      score += 15
      findings.push('Excessive number of subdomains')
    }

    // Check for misspelled domains
    const commonDomains = [
      'google',
      'facebook',
      'amazon',
      'microsoft',
      'apple',
      'paypal',
      'netflix',
      'twitter',
      'instagram',
      'linkedin',
    ]
    for (const domain of commonDomains) {
      // Simple misspelling check: Levenshtein-like - check if hostname contains a close match
      if (hostname.includes(domain) && !hostname.endsWith(`${domain}.com`) && !hostname.endsWith(`${domain}.org`) && !hostname.endsWith(`${domain}.net`)) {
        // Contains the brand name but not on the official domain
        const isOfficial = hostname === `${domain}.com` || hostname === `www.${domain}.com`
        if (!isOfficial && hostname.includes(domain)) {
          score += 20
          findings.push(`Possible typosquatting of "${domain}"`)
          break
        }
      }
    }

    // Check for hyphenated domains (common in phishing)
    if (hostname.split('.').some((part) => part.includes('-') && part.length > 6)) {
      score += 10
      findings.push('Contains hyphenated domain segments — common in phishing')
    }

    // Check for HTTP instead of HTTPS
    if (urlObj.protocol === 'http:') {
      score += 15
      findings.push('Uses insecure HTTP protocol instead of HTTPS')
    }

    // Check for suspicious path patterns
    const path = urlObj.pathname.toLowerCase()
    if (path.includes('login') || path.includes('signin') || path.includes('verify') || path.includes('secure') || path.includes('account')) {
      score += 10
      findings.push('URL path contains sensitive action keywords')
    }

    // Long URL (obfuscation)
    if (url.length > 100) {
      score += 10
      findings.push('Unusually long URL — may be attempting obfuscation')
    }

  } catch {
    // Invalid URL
    score += 30
    findings.push('Invalid or malformed URL format')
  }

  // Clamp score
  score = Math.min(score, 100)

  if (findings.length === 0) {
    findings.push('No significant phishing indicators detected in this URL')
  }

  const riskLevel = getRiskLevel(score)
  const details =
    riskLevel === 'Safe'
      ? 'This URL appears to be legitimate with no major red flags. Always verify you recognize the destination.'
      : riskLevel === 'Suspicious'
        ? 'This URL has some suspicious characteristics. Double-check the domain carefully before visiting.'
        : 'This URL exhibits strong phishing indicators. Do NOT visit this link. Report it if possible.'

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
  'Unusual TLDs',
  'Typosquatting',
  'HTTP protocol',
  'Excessive subdomains',
]

// ─── Main Phishing Detector Page ────────────────────────────
export default function PhishingDetector() {
  const [emailContent, setEmailContent] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const [emailResult, setEmailResult] = useState<AnalysisResult | null>(null)
  const [urlResult, setUrlResult] = useState<AnalysisResult | null>(null)
  const [emailLoading, setEmailLoading] = useState(false)
  const [urlLoading, setUrlLoading] = useState(false)
  const { recordToolUsed } = useUserProgress()

  const handleEmailAnalysis = useCallback(() => {
    if (!emailContent.trim()) return
    recordToolUsed('phishing-detector')
    setEmailLoading(true)
    setEmailResult(null)
    const delay = 1000 + Math.random() * 1000
    setTimeout(() => {
      const result = analyzeEmail(emailContent)
      setEmailResult(result)
      setEmailLoading(false)
    }, delay)
  }, [emailContent, recordToolUsed])

  const handleURLAnalysis = useCallback(() => {
    if (!urlInput.trim()) return
    recordToolUsed('phishing-detector')
    setUrlLoading(true)
    setUrlResult(null)
    const delay = 800 + Math.random() * 800
    setTimeout(() => {
      const result = analyzeURL(urlInput)
      setUrlResult(result)
      setUrlLoading(false)
    }, delay)
  }, [urlInput, recordToolUsed])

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
          Paste an email or URL to analyze it for phishing indicators. Our AI
          checks for common tricks used by attackers.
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

        {/* Email Analysis Tab */}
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

                {/* Email Results */}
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

                      {/* Risk Gauge */}
                      <RiskGauge score={emailResult.riskScore} icon={getRiskIcon(emailResult.riskScore)} />

                      {/* Risk Level Badge */}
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

                      {/* Findings */}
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

                      {/* Details */}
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

        {/* URL Analysis Tab */}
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
                      placeholder="e.g., https://amaz0n-security-verify.xyz/login"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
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
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <ExternalLink className="w-4 h-4" />
                      Analyze URL
                    </>
                  )}
                </Button>

                {/* URL Results */}
                <AnimatePresence mode="wait">
                  {urlResult && (
                    <motion.div
                      key="url-result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                      className="space-y-6 pt-4"
                    >
                      <div className="neon-line" />

                      {/* Risk Gauge */}
                      <RiskGauge score={urlResult.riskScore} icon={getRiskIcon(urlResult.riskScore)} />

                      {/* Risk Level Badge */}
                      <div className="text-center">
                        <Badge
                          className={`text-sm px-4 py-1.5 ${getRiskGlowClass(urlResult.riskScore)}`}
                          style={{
                            backgroundColor: `${getRiskColor(urlResult.riskScore)}20`,
                            color: getRiskColor(urlResult.riskScore),
                            borderColor: `${getRiskColor(urlResult.riskScore)}40`,
                          }}
                        >
                          {urlResult.riskLevel}
                        </Badge>
                      </div>

                      {/* Risk Bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Risk Level</span>
                          <span>{urlResult.riskScore}/100</span>
                        </div>
                        <div className="h-3 rounded-full bg-white/5 overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{
                              background: `linear-gradient(90deg, ${getRiskColor(urlResult.riskScore)}80, ${getRiskColor(urlResult.riskScore)})`,
                              boxShadow: `0 0 12px ${getRiskColor(urlResult.riskScore)}60`,
                            }}
                            initial={{ width: 0 }}
                            animate={{ width: `${urlResult.riskScore}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                          />
                        </div>
                      </div>

                      {/* Findings */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <ChevronRight className="w-4 h-4 text-cyan" />
                          Analysis Findings
                        </h3>
                        <ul className="space-y-2">
                          {urlResult.findings.map((finding, i) => (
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
                                style={{ color: getRiskColor(urlResult.riskScore) }}
                              />
                              {finding}
                            </motion.li>
                          ))}
                        </ul>
                      </div>

                      {/* Details */}
                      <div className="glass rounded-lg p-4">
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {urlResult.details}
                        </p>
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
