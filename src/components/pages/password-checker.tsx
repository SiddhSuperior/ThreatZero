'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Eye,
  EyeOff,
  Check,
  X,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Lightbulb,
  Clock,
  Zap,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

// ─── Types ──────────────────────────────────────────────────
type StrengthLabel = 'Weak' | 'Fair' | 'Good' | 'Strong' | 'Very Strong'

interface PasswordAnalysis {
  score: number
  strengthLabel: StrengthLabel
  entropy: number
  crackTime: string
  rules: {
    uppercase: boolean
    lowercase: boolean
    numbers: boolean
    special: boolean
    minLength: boolean
    noRepeats: boolean
  }
  suggestions: string[]
  poolSize: number
}

// ─── Password Analysis Logic ────────────────────────────────
function analyzePassword(password: string): PasswordAnalysis {
  if (!password) {
    return {
      score: 0,
      strengthLabel: 'Weak',
      entropy: 0,
      crackTime: 'Instant',
      rules: {
        uppercase: false,
        lowercase: false,
        numbers: false,
        special: false,
        minLength: false,
        noRepeats: true,
      },
      suggestions: ['Enter a password to get started'],
      poolSize: 0,
    }
  }

  const hasUppercase = /[A-Z]/.test(password)
  const hasLowercase = /[a-z]/.test(password)
  const hasNumbers = /[0-9]/.test(password)
  const hasSpecial = /[^A-Za-z0-9]/.test(password)

  // Check for repeated characters (3+ in a row)
  const hasRepeats = /(.)\1{2,}/.test(password)

  // Check for common patterns
  const lower = password.toLowerCase()
  const commonPatterns = ['123', 'abc', 'qwerty', 'password', 'letmein', 'welcome', 'monkey', 'dragon', '111111', '000000']
  const hasCommonPattern = commonPatterns.some((p) => lower.includes(p))

  // Calculate score
  let score = 0
  if (hasUppercase) score += 1
  if (hasLowercase) score += 1
  if (hasNumbers) score += 1
  if (hasSpecial) score += 1
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (password.length >= 16) score += 1
  if (hasRepeats) score -= 1
  if (hasCommonPattern) score -= 1

  // Clamp
  score = Math.max(0, Math.min(score, 7))

  // Strength label
  let strengthLabel: StrengthLabel
  if (score <= 1) strengthLabel = 'Weak'
  else if (score <= 3) strengthLabel = 'Fair'
  else if (score === 4) strengthLabel = 'Good'
  else if (score === 5) strengthLabel = 'Strong'
  else strengthLabel = 'Very Strong'

  // Calculate pool size
  let poolSize = 0
  if (hasLowercase) poolSize += 26
  if (hasUppercase) poolSize += 26
  if (hasNumbers) poolSize += 10
  if (hasSpecial) poolSize += 33

  if (poolSize === 0) poolSize = 1 // fallback

  // Entropy
  const entropy = Math.log2(Math.pow(poolSize, password.length))

  // Crack time estimation (10 billion guesses/second)
  const guessesPerSecond = 10_000_000_000
  const totalCombinations = Math.pow(poolSize, password.length)
  const secondsToCrack = totalCombinations / guessesPerSecond / 2 // average is half the space

  const crackTime = formatCrackTime(secondsToCrack)

  // Suggestions
  const suggestions: string[] = []
  if (!hasUppercase) suggestions.push('Add uppercase letters (A-Z)')
  if (!hasLowercase) suggestions.push('Add lowercase letters (a-z)')
  if (!hasNumbers) suggestions.push('Include numbers (0-9)')
  if (!hasSpecial) suggestions.push('Add special characters (!@#$%)')
  if (password.length < 12) suggestions.push('Make it at least 12 characters long')
  if (hasRepeats) suggestions.push('Avoid 3+ repeated characters in a row')
  if (hasCommonPattern) suggestions.push('Avoid common patterns like "123", "abc", "password"')
  if (suggestions.length === 0) suggestions.push('Great password! Consider using a password manager to store it.')

  return {
    score,
    strengthLabel,
    entropy,
    crackTime,
    rules: {
      uppercase: hasUppercase,
      lowercase: hasLowercase,
      numbers: hasNumbers,
      special: hasSpecial,
      minLength: password.length >= 12,
      noRepeats: !hasRepeats,
    },
    suggestions,
    poolSize,
  }
}

function formatCrackTime(seconds: number): string {
  if (!isFinite(seconds) || seconds > 1e18) return 'Centuries'
  if (seconds < 0.001) return 'Instant'
  if (seconds < 1) return 'Less than a second'
  if (seconds < 60) return `${Math.round(seconds)} second${Math.round(seconds) !== 1 ? 's' : ''}`
  if (seconds < 3600) return `${Math.round(seconds / 60)} minute${Math.round(seconds / 60) !== 1 ? 's' : ''}`
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hour${Math.round(seconds / 3600) !== 1 ? 's' : ''}`
  if (seconds < 2592000) return `${Math.round(seconds / 86400)} day${Math.round(seconds / 86400) !== 1 ? 's' : ''}`
  if (seconds < 31536000) return `${Math.round(seconds / 2592000)} month${Math.round(seconds / 2592000) !== 1 ? 's' : ''}`
  if (seconds < 31536000 * 100) return `${Math.round(seconds / 31536000)} year${Math.round(seconds / 31536000) !== 1 ? 's' : ''}`
  if (seconds < 31536000 * 1000) return `${Math.round(seconds / 31536000 / 100) * 100}+ years`
  return 'Centuries'
}

// ─── Strength Colors ────────────────────────────────────────
function getStrengthColor(label: StrengthLabel): string {
  switch (label) {
    case 'Weak':
      return '#EF4444'
    case 'Fair':
      return '#F59E0B'
    case 'Good':
      return '#EAB308'
    case 'Strong':
      return '#22C55E'
    case 'Very Strong':
      return '#00E5FF'
  }
}

function getStrengthPercent(label: StrengthLabel): number {
  switch (label) {
    case 'Weak':
      return 20
    case 'Fair':
      return 40
    case 'Good':
      return 60
    case 'Strong':
      return 80
    case 'Very Strong':
      return 100
  }
}

function getStrengthIcon(label: StrengthLabel) {
  switch (label) {
    case 'Weak':
      return ShieldAlert
    case 'Fair':
      return ShieldQuestion
    case 'Good':
      return Shield
    case 'Strong':
      return ShieldCheck
    case 'Very Strong':
      return ShieldCheck
  }
}

// ─── Rule Row ───────────────────────────────────────────────
function RuleRow({ label, passed }: { label: string; passed: boolean }) {
  return (
    <motion.div
      className="flex items-center gap-3 py-1.5"
      initial={false}
      animate={{ opacity: 1 }}
    >
      <motion.div
        className="flex items-center justify-center w-5 h-5 rounded-full shrink-0"
        style={{
          backgroundColor: passed ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          border: `1px solid ${passed ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
        }}
      >
        <AnimatePresence mode="wait">
          {passed ? (
            <motion.div
              key="check"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <Check className="w-3 h-3 text-cyber-green" />
            </motion.div>
          ) : (
            <motion.div
              key="x"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <X className="w-3 h-3 text-cyber-red" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <span
        className={`text-sm ${passed ? 'text-foreground' : 'text-muted-foreground'}`}
      >
        {label}
      </span>
    </motion.div>
  )
}

// ─── Main Password Checker Page ─────────────────────────────
export default function PasswordChecker() {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const analysis = useMemo(() => analyzePassword(password), [password])
  const strengthColor = getStrengthColor(analysis.strengthLabel)
  const strengthPercent = getStrengthPercent(analysis.strengthLabel)

  const rules = [
    { label: 'Uppercase letters (A-Z)', passed: analysis.rules.uppercase },
    { label: 'Lowercase letters (a-z)', passed: analysis.rules.lowercase },
    { label: 'Numbers (0-9)', passed: analysis.rules.numbers },
    { label: 'Special characters (!@#$%)', passed: analysis.rules.special },
    { label: 'Length ≥ 12 characters', passed: analysis.rules.minLength },
    { label: 'No repeated characters (3+)', passed: analysis.rules.noRepeats },
  ]

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto pt-24">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
          <span className="gradient-text">Password Strength Checker</span>
        </h1>
        <div className="neon-line w-32 mx-auto mb-4" />
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Type a password to see its strength in real-time. Learn what makes a
          password truly secure.
        </p>
      </motion.div>

      <Card className="glass-strong border-border/50">
        <CardContent className="p-6 space-y-8">
          {/* Password Input */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <label className="text-sm font-medium text-foreground mb-2 block">
              Enter Password
            </label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Type your password here..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-12 glass border-border/50 focus:border-cyan/50 text-lg font-mono"
                autoComplete="off"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <AnimatePresence mode="wait">
                  {showPassword ? (
                    <motion.div
                      key="eye-off"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                    >
                      <EyeOff className="w-5 h-5" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="eye"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                    >
                      <Eye className="w-5 h-5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </motion.div>

          {/* Strength Meter */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                Strength
              </span>
              <div className="flex items-center gap-2">
                {analysis.strengthLabel === 'Weak' && <ShieldAlert className="w-4 h-4" style={{ color: strengthColor }} />}
                {analysis.strengthLabel === 'Fair' && <ShieldQuestion className="w-4 h-4" style={{ color: strengthColor }} />}
                {analysis.strengthLabel === 'Good' && <Shield className="w-4 h-4" style={{ color: strengthColor }} />}
                {analysis.strengthLabel === 'Strong' && <ShieldCheck className="w-4 h-4" style={{ color: strengthColor }} />}
                {analysis.strengthLabel === 'Very Strong' && <ShieldCheck className="w-4 h-4" style={{ color: strengthColor }} />}
                <span className="text-sm font-bold" style={{ color: strengthColor }}>
                  {analysis.strengthLabel}
                </span>
              </div>
            </div>
            <div className="h-3 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${strengthColor}80, ${strengthColor})`,
                  boxShadow: password ? `0 0 12px ${strengthColor}60` : 'none',
                }}
                initial={{ width: 0 }}
                animate={{ width: `${strengthPercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-2 gap-4"
          >
            {/* Entropy Score */}
            <div className="glass rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Zap className="w-4 h-4 text-cyber-purple" />
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  Entropy
                </span>
              </div>
              <motion.span
                className="text-2xl font-bold text-foreground"
                key={Math.round(analysis.entropy)}
                initial={{ scale: 1.1, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {password ? `${Math.round(analysis.entropy)} bits` : '—'}
              </motion.span>
            </div>

            {/* Crack Time */}
            <div className="glass rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Clock className="w-4 h-4 text-cyber-amber" />
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  Crack Time
                </span>
              </div>
              <motion.span
                className="text-lg font-bold text-foreground"
                key={analysis.crackTime}
                initial={{ scale: 1.1, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {password ? analysis.crackTime : '—'}
              </motion.span>
            </div>
          </motion.div>

          {/* Divider */}
          <div className="neon-line" />

          {/* Rules Checklist */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
              Requirements
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
              {rules.map((rule) => (
                <RuleRow key={rule.label} label={rule.label} passed={rule.passed} />
              ))}
            </div>
          </motion.div>

          {/* Divider */}
          <div className="neon-line" />

          {/* Suggestions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-cyber-amber" />
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                Suggestions
              </h3>
            </div>
            <ul className="space-y-2">
              {analysis.suggestions.map((suggestion, i) => (
                <motion.li
                  key={suggestion}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span className="text-cyan mt-0.5">›</span>
                  {suggestion}
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Pool size info */}
          {password && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-lg p-3 text-center"
            >
              <p className="text-xs text-muted-foreground">
                Character pool: <span className="text-foreground font-mono">{analysis.poolSize}</span> characters
                {' • '}
                Password length: <span className="text-foreground font-mono">{password.length}</span>
              </p>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
