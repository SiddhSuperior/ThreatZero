'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, type Variants } from 'framer-motion'
import { useTheme } from 'next-themes'
import {
  Settings as SettingsIcon,
  User,
  Palette,
  Bell,
  GraduationCap,
  Database,
  Trash2,
  Download,
  Shield,
  Moon,
  Sun,
  Monitor,
  Check,
  X,
  Mail,
  Calendar,
  Flame,
  Trophy,
  Brain,
  Wrench,
  Activity,
  Target,
  Award,
  Info,
  AlertTriangle,
  Heart,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog'
import { useProgressStore } from '@/store/progress-store'
import { useAppStore } from '@/store/app-store'
import { SupabaseAccountCard } from '@/components/auth/supabase-account-card'
import { cn } from '@/lib/utils'

// ─── Types ──────────────────────────────────────────────────
type ThemeOption = 'dark' | 'light' | 'system'
type AccentColor = 'cyan' | 'purple' | 'green' | 'amber' | 'red'
type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'mixed'

interface UserProfile {
  displayName: string
  email: string
}

interface NotificationPrefs {
  securityAlerts: boolean
  achievements: boolean
  weeklyDigest: boolean
  threatIntelUpdates: boolean
  newsletter: boolean
}

interface LearningPrefs {
  difficulty: Difficulty
  dailyGoal: number
  showExplanations: boolean
  autoAdvance: boolean
}

interface ToastState {
  message: string
  variant: 'success' | 'info' | 'danger'
  key: number
}

// ─── localStorage helpers (client-only) ─────────────────────
const PROFILE_KEY = 'threatzero-settings-profile'
const NOTIFICATIONS_KEY = 'threatzero-settings-notifications'
const LEARNING_KEY = 'threatzero-settings-learning'
const ACCENT_KEY = 'threatzero-settings-accent'

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Security Learner',
  email: 'user@threatzero.io',
}

const DEFAULT_NOTIFICATIONS: NotificationPrefs = {
  securityAlerts: true,
  achievements: true,
  weeklyDigest: false,
  threatIntelUpdates: true,
  newsletter: false,
}

const DEFAULT_LEARNING: LearningPrefs = {
  difficulty: 'mixed',
  dailyGoal: 5,
  showExplanations: true,
  autoAdvance: false,
}

const DEFAULT_ACCENT: AccentColor = 'cyan'

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) }
  } catch {
    return fallback
  }
}

function loadAccentFromStorage(): AccentColor {
  if (typeof window === 'undefined') return DEFAULT_ACCENT
  try {
    const raw = window.localStorage.getItem(ACCENT_KEY)
    if (!raw) return DEFAULT_ACCENT
    const parsed = JSON.parse(raw) as { accent?: AccentColor }
    return parsed.accent ?? DEFAULT_ACCENT
  } catch {
    return DEFAULT_ACCENT
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota errors */
  }
}

// ─── Constants ──────────────────────────────────────────────
const MEMBER_SINCE = 'June 2026'
const APP_VERSION = 'v2.5.0'
const TOTAL_ACHIEVEMENTS = 12

const THEME_OPTIONS: ReadonlyArray<{
  id: ThemeOption
  label: string
  description: string
  icon: LucideIcon
  preview: { bg: string; fg: string; accent: string }
}> = [
  {
    id: 'dark',
    label: 'Dark',
    description: 'Cyber night mode',
    icon: Moon,
    preview: { bg: '#020617', fg: '#e2e8f0', accent: '#00E5FF' },
  },
  {
    id: 'light',
    label: 'Light',
    description: 'Bright daytime view',
    icon: Sun,
    preview: { bg: '#f8fafc', fg: '#0f172a', accent: '#0891b2' },
  },
  {
    id: 'system',
    label: 'System',
    description: 'Match OS preference',
    icon: Monitor,
    preview: { bg: 'linear-gradient(135deg, #020617 50%, #f8fafc 50%)', fg: '#94a3b8', accent: '#8B5CF6' },
  },
]

const ACCENT_SWATCHES: ReadonlyArray<{ id: AccentColor; hex: string; label: string }> = [
  { id: 'cyan', hex: '#00E5FF', label: 'Cyan' },
  { id: 'purple', hex: '#8B5CF6', label: 'Purple' },
  { id: 'green', hex: '#22C55E', label: 'Green' },
  { id: 'amber', hex: '#F59E0B', label: 'Amber' },
  { id: 'red', hex: '#EF4444', label: 'Red' },
]

const DIFFICULTY_OPTIONS: ReadonlyArray<{ id: Difficulty; label: string; description: string }> = [
  { id: 'beginner', label: 'Beginner', description: 'Foundational concepts' },
  { id: 'intermediate', label: 'Intermediate', description: 'Practical scenarios' },
  { id: 'advanced', label: 'Advanced', description: 'Expert-level material' },
  { id: 'mixed', label: 'Mixed', description: 'A balanced blend of all levels' },
]

const NOTIFICATION_ROWS: ReadonlyArray<{
  key: keyof NotificationPrefs
  label: string
  description: string
}> = [
  {
    key: 'securityAlerts',
    label: 'Security alerts',
    description: 'Critical vulnerability and breach notifications.',
  },
  {
    key: 'achievements',
    label: 'Achievement notifications',
    description: 'Celebrate when you unlock new badges.',
  },
  {
    key: 'weeklyDigest',
    label: 'Weekly progress digest',
    description: 'A summary of your learning activity every Monday.',
  },
  {
    key: 'threatIntelUpdates',
    label: 'Threat intelligence updates',
    description: 'New advisories, CVEs, and trending threats.',
  },
  {
    key: 'newsletter',
    label: 'Newsletter',
    description: 'Monthly roundup of cybersecurity best practices.',
  },
]

// ─── Animation Variants ─────────────────────────────────────
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
}

// ─── Sub-components ─────────────────────────────────────────

/** Lightweight inline toast that fades in/out. */
function InlineToast({ toast }: { toast: ToastState | null }) {
  if (!toast) return null
  const palette =
    toast.variant === 'success'
      ? 'border-cyber-green/40 bg-cyber-green/10 text-cyber-green'
      : toast.variant === 'danger'
        ? 'border-cyber-red/40 bg-cyber-red/10 text-cyber-red'
        : 'border-cyan/40 bg-cyan/10 text-cyan'
  return (
    <motion.div
      key={toast.key}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium border',
        palette
      )}
      role="status"
      aria-live="polite"
    >
      <Check className="h-3.5 w-3.5" />
      {toast.message}
    </motion.div>
  )
}

/** Mini stat card used in the Statistics Summary section. */
function MiniStat({
  icon: Icon,
  label,
  value,
  accentClass,
}: {
  icon: LucideIcon
  label: string
  value: string | number
  accentClass: string
}) {
  return (
    <div className="glass rounded-xl p-4 border border-cyan/10 card-glow-cyan">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={cn('h-4 w-4', accentClass)} />
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold stat-number text-foreground">{value}</p>
    </div>
  )
}

// ─── Page Sections ──────────────────────────────────────────

function SettingsHeader() {
  return (
    <motion.section
      variants={itemVariants}
      className="pt-24 px-4 sm:px-6 lg:px-8"
      aria-label="Settings header"
    >
      <div className="max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center justify-center mb-6 relative">
          <div className="absolute inset-0 bg-cyan/20 blur-2xl rounded-full" aria-hidden="true" />
          <div className="relative h-16 w-16 rounded-2xl glass-strong border-cyan/20 flex items-center justify-center glow-cyan">
            <SettingsIcon className="h-8 w-8 text-cyan" />
          </div>
        </div>
        <Badge
          variant="outline"
          className="mb-4 border-cyan/40 text-cyan bg-cyan/5"
        >
          <Sparkles className="h-3 w-3" />
          ACCOUNT &amp; PREFERENCES
        </Badge>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4 text-balance">
          <span className="gradient-text">Settings</span>
        </h1>
        <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto text-balance">
          Customize your ThreatZero experience. Manage your profile, appearance, data, and preferences.
        </p>
      </div>
    </motion.section>
  )
}

function UserProfileCard({ onToast }: { onToast: (t: Omit<ToastState, 'key'>) => void }) {
  const currentStreak = useProgressStore((s) => s.currentStreak)
  const achievements = useProgressStore((s) => s.achievements)
  const earnedCount = useMemo(() => achievements.filter((a) => a.earnedAt !== null).length, [achievements])

  // Lazy initializer — page is client-only (mounted via PageRenderer),
  // so reading from localStorage on first render is safe and avoids
  // the setState-in-effect anti-pattern.
  const [profile, setProfile] = useState<UserProfile>(() =>
    loadFromStorage<UserProfile>(PROFILE_KEY, DEFAULT_PROFILE)
  )

  // Persist on change — keeps localStorage in sync with React state.
  useEffect(() => {
    saveToStorage(PROFILE_KEY, profile)
  }, [profile])

  const handleSave = () => {
    saveToStorage(PROFILE_KEY, profile)
    onToast({ message: 'Profile saved successfully', variant: 'success' })
  }

  const initials = profile.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('')
    .padEnd(2, 'T')
    .slice(0, 2) || 'TZ'

  return (
    <motion.section variants={itemVariants} aria-label="User profile">
      <Card className="glass-strong card-accent border-cyan/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-cyan" />
            <CardTitle className="text-lg">User Profile</CardTitle>
          </div>
          <CardDescription>
            Manage how you appear across the ThreatZero platform.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="avatar-gradient flex items-center justify-center h-20 w-20 rounded-full shrink-0">
              <span className="gradient-text text-2xl font-bold">{initials}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 w-full">
              <div className="space-y-1.5">
                <Label htmlFor="displayName" className="text-xs uppercase tracking-wider text-muted-foreground">
                  Display Name
                </Label>
                <Input
                  id="displayName"
                  value={profile.displayName}
                  onChange={(e) => setProfile((p) => ({ ...p, displayName: e.target.value }))}
                  className="input-cyber"
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                  className="input-cyber"
                  placeholder="you@example.com"
                />
              </div>
            </div>
          </div>

          <Separator className="bg-cyan/10" />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass rounded-lg p-3 border border-cyan/10">
              <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mb-1">
                <Calendar className="h-3.5 w-3.5" />
                Member since
              </div>
              <p className="text-sm font-medium text-foreground">{MEMBER_SINCE}</p>
            </div>
            <div className="glass rounded-lg p-3 border border-cyan/10">
              <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mb-1">
                <Flame className="h-3.5 w-3.5 text-cyber-amber" />
                Current streak
              </div>
              <p className="text-sm font-medium text-foreground">{currentStreak} day{currentStreak === 1 ? '' : 's'}</p>
            </div>
            <div className="glass rounded-lg p-3 border border-cyan/10">
              <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mb-1">
                <Trophy className="h-3.5 w-3.5 text-cyber-amber" />
                Achievements earned
              </div>
              <p className="text-sm font-medium text-foreground">{earnedCount} / {TOTAL_ACHIEVEMENTS}</p>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleSave}
              className="bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/25"
            >
              <Check className="h-4 w-4" />
              Save Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  )
}

function AppearanceSection() {
  const { theme, setTheme } = useTheme()
  // Lazy initializer reads localStorage on first render (client-only page).
  const [accent, setAccent] = useState<AccentColor>(() => loadAccentFromStorage())

  const handleAccentChange = (next: AccentColor) => {
    setAccent(next)
    saveToStorage(ACCENT_KEY, { accent: next })
  }

  // `theme` is undefined on first client render (next-themes reads
  // localStorage after mount); default to 'dark' to avoid hydration mismatch
  // without needing a setMounted(true)-in-effect.
  const currentTheme: ThemeOption = (theme as ThemeOption | undefined) ?? 'dark'

  return (
    <motion.section variants={itemVariants} aria-label="Appearance settings">
      <Card className="glass-strong card-accent border-cyan/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-cyan" />
            <CardTitle className="text-lg">Appearance</CardTitle>
          </div>
          <CardDescription>
            Choose how ThreatZero looks on your device.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Theme selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-foreground">Theme</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {THEME_OPTIONS.map((option) => {
                const isActive = currentTheme === option.id
                const Icon = option.icon
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setTheme(option.id)}
                    aria-pressed={isActive}
                    className={cn(
                      'card-hover-tilt relative text-left rounded-xl p-4 border transition-all duration-300 overflow-hidden',
                      'glass border-cyan/10 hover:border-cyan/30',
                      isActive && 'border-cyan/60 glow-cyan'
                    )}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="h-10 w-10 rounded-lg flex items-center justify-center bg-cyan/10 border border-cyan/20">
                        <Icon className="h-5 w-5 text-cyan" />
                      </div>
                      {isActive && (
                        <div className="h-6 w-6 rounded-full bg-cyan/20 border border-cyan/40 flex items-center justify-center success-pulse">
                          <Check className="h-3.5 w-3.5 text-cyan" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-foreground">{option.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                    {/* Preview swatch */}
                    <div className="mt-3 h-8 rounded-md border border-white/5 overflow-hidden flex items-center px-2 gap-1.5"
                         style={{ background: option.preview.bg }}>
                      <span className="h-2 w-2 rounded-full" style={{ background: option.preview.accent }} />
                      <span className="h-1.5 w-8 rounded-full" style={{ background: option.preview.fg, opacity: 0.6 }} />
                      <span className="h-1.5 w-5 rounded-full" style={{ background: option.preview.fg, opacity: 0.3 }} />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <Separator className="bg-cyan/10" />

          {/* Accent color picker (cosmetic) */}
          <div className="space-y-3">
            <div>
              <Label className="text-sm font-medium text-foreground">Accent Color</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Pick a highlight color. (Cosmetic preview — your selected swatch is saved locally.)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {ACCENT_SWATCHES.map((swatch) => {
                const isActive = accent === swatch.id
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => handleAccentChange(swatch.id)}
                    aria-pressed={isActive}
                    aria-label={`${swatch.label} accent`}
                    className={cn(
                      'relative h-10 w-10 rounded-full transition-all duration-200',
                      isActive ? 'scale-110 ring-2 ring-offset-2 ring-offset-background' : 'hover:scale-105'
                    )}
                    style={{
                      background: swatch.hex,
                      boxShadow: isActive ? `0 0 16px ${swatch.hex}66` : undefined,
                      // CSS variable ring color via inline style fallback for the ring
                      ...(isActive ? { ['--tw-ring-color' as string]: swatch.hex } : {}),
                    }}
                  >
                    {isActive && <Check className="absolute inset-0 m-auto h-4 w-4 text-white" />}
                  </button>
                )
              })}
              <span className="text-xs text-muted-foreground ml-2">
                Selected: <span className="text-foreground font-medium capitalize">{accent}</span>
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  )
}

function NotificationsSection({ onToast }: { onToast: (t: Omit<ToastState, 'key'>) => void }) {
  // Lazy initializer — client-only page, so safe to read localStorage on first render.
  const [prefs, setPrefs] = useState<NotificationPrefs>(() =>
    loadFromStorage<NotificationPrefs>(NOTIFICATIONS_KEY, DEFAULT_NOTIFICATIONS)
  )

  // Persist on change.
  useEffect(() => {
    saveToStorage(NOTIFICATIONS_KEY, prefs)
  }, [prefs])

  const toggle = (key: keyof NotificationPrefs, value: boolean) => {
    setPrefs((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = () => {
    saveToStorage(NOTIFICATIONS_KEY, prefs)
    onToast({ message: 'Notification preferences saved', variant: 'success' })
  }

  return (
    <motion.section variants={itemVariants} aria-label="Notification preferences">
      <Card className="glass-strong card-accent border-cyan/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-cyan" />
            <CardTitle className="text-lg">Notification Preferences</CardTitle>
          </div>
          <CardDescription>
            Control which alerts and updates you receive.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {NOTIFICATION_ROWS.map((row, idx) => (
            <div key={row.key}>
              {idx > 0 && <Separator className="bg-cyan/5 my-3" />}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-0.5 flex-1">
                  <Label htmlFor={`notif-${row.key}`} className="text-sm font-medium text-foreground cursor-pointer">
                    {row.label}
                  </Label>
                  <p className="text-xs text-muted-foreground">{row.description}</p>
                </div>
                <Switch
                  id={`notif-${row.key}`}
                  checked={prefs[row.key]}
                  onCheckedChange={(v) => toggle(row.key, v)}
                  className="switch-cyber"
                  aria-label={row.label}
                />
              </div>
            </div>
          ))}

          <div className="flex justify-end pt-2">
            <Button
              onClick={handleSave}
              className="bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/25"
            >
              <Check className="h-4 w-4" />
              Save Preferences
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  )
}

function LearningPreferencesSection({ onToast }: { onToast: (t: Omit<ToastState, 'key'>) => void }) {
  // Lazy initializer — client-only page, safe to read localStorage on first render.
  const [prefs, setPrefs] = useState<LearningPrefs>(() =>
    loadFromStorage<LearningPrefs>(LEARNING_KEY, DEFAULT_LEARNING)
  )

  // Persist on change.
  useEffect(() => {
    saveToStorage(LEARNING_KEY, prefs)
  }, [prefs])

  const handleSave = () => {
    saveToStorage(LEARNING_KEY, prefs)
    onToast({ message: 'Learning preferences saved', variant: 'success' })
  }

  return (
    <motion.section variants={itemVariants} aria-label="Learning preferences">
      <Card className="glass-strong card-accent border-cyan/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-cyan" />
            <CardTitle className="text-lg">Learning Preferences</CardTitle>
          </div>
          <CardDescription>
            Tailor your learning pace and quiz behavior.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Difficulty */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-foreground">Difficulty Preference</Label>
            <RadioGroup
              value={prefs.difficulty}
              onValueChange={(v) => setPrefs((p) => ({ ...p, difficulty: v as Difficulty }))}
              className="grid grid-cols-1 sm:grid-cols-2 gap-2"
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <Label
                  key={opt.id}
                  htmlFor={`diff-${opt.id}`}
                  className={cn(
                    'flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-all',
                    'glass border-cyan/10 hover:border-cyan/30',
                    prefs.difficulty === opt.id && 'border-cyan/50 bg-cyan/5'
                  )}
                >
                  <RadioGroupItem
                    id={`diff-${opt.id}`}
                    value={opt.id}
                    className="radio-cyber mt-0.5"
                  />
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">{opt.label}</p>
                    <p className="text-xs text-muted-foreground">{opt.description}</p>
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </div>

          <Separator className="bg-cyan/10" />

          {/* Daily goal slider */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-foreground">Daily Goal</Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Number of learning items to target per day.
                </p>
              </div>
              <span className="text-2xl font-bold stat-number text-cyan">
                {prefs.dailyGoal}
              </span>
            </div>
            <Slider
              value={[prefs.dailyGoal]}
              min={1}
              max={10}
              step={1}
              onValueChange={(vals) => {
                const v = vals[0]
                if (typeof v === 'number') setPrefs((p) => ({ ...p, dailyGoal: v }))
              }}
              aria-label="Daily learning goal"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1 / day</span>
              <span>10 / day</span>
            </div>
          </div>

          <Separator className="bg-cyan/10" />

          {/* Toggles */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="learn-explain" className="text-sm font-medium text-foreground cursor-pointer">
                  Show explanations after quiz
                </Label>
                <p className="text-xs text-muted-foreground">
                  Display the rationale for each answer once you finish.
                </p>
              </div>
              <Switch
                id="learn-explain"
                checked={prefs.showExplanations}
                onCheckedChange={(v) => setPrefs((p) => ({ ...p, showExplanations: v }))}
                className="switch-cyber"
              />
            </div>
            <Separator className="bg-cyan/5" />
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="learn-advance" className="text-sm font-medium text-foreground cursor-pointer">
                  Auto-advance to next question
                </Label>
                <p className="text-xs text-muted-foreground">
                  Automatically move forward after answering.
                </p>
              </div>
              <Switch
                id="learn-advance"
                checked={prefs.autoAdvance}
                onCheckedChange={(v) => setPrefs((p) => ({ ...p, autoAdvance: v }))}
                className="switch-cyber"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              onClick={handleSave}
              className="bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/25"
            >
              <Check className="h-4 w-4" />
              Save Preferences
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  )
}

function DataAndPrivacySection({ onToast }: { onToast: (t: Omit<ToastState, 'key'>) => void }) {
  const resetAllProgress = useProgressStore((s) => s.resetAllProgress)
  const progressState = useProgressStore()
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [clearDialogOpen, setClearDialogOpen] = useState(false)

  // Lazy initializer computes storage size on first render (client-only page).
  const [storageBytes, setStorageBytes] = useState<number>(() => {
    if (typeof window === 'undefined') return 0
    let total = 0
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i)
        if (!key) continue
        const value = window.localStorage.getItem(key) ?? ''
        total += key.length + value.length
      }
    } catch {
      total = 0
    }
    return total
  })

  const refreshStorageSize = () => {
    if (typeof window === 'undefined') return
    let total = 0
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i)
        if (!key) continue
        const value = window.localStorage.getItem(key) ?? ''
        total += key.length + value.length
      }
    } catch {
      total = 0
    }
    setStorageBytes(total)
  }

  const storageKb = (storageBytes / 1024).toFixed(2)

  const handleExport = () => {
    if (typeof window === 'undefined') return
    const payload = {
      exportedAt: new Date().toISOString(),
      appVersion: APP_VERSION,
      progress: {
        quizResults: progressState.quizResults,
        checklistCompleted: progressState.checklistCompleted,
        toolUsage: progressState.toolUsage,
        achievements: progressState.achievements,
        streak: {
          lastVisitDate: progressState.lastVisitDate,
          currentStreak: progressState.currentStreak,
          longestStreak: progressState.longestStreak,
          totalVisits: progressState.totalVisits,
        },
        stats: {
          totalQuizzesTaken: progressState.totalQuizzesTaken,
          bestQuizScore: progressState.bestQuizScore,
          totalToolsUsed: progressState.totalToolsUsed,
        },
      },
      settings: {
        profile: loadFromStorage<UserProfile>(PROFILE_KEY, DEFAULT_PROFILE),
        notifications: loadFromStorage<NotificationPrefs>(NOTIFICATIONS_KEY, DEFAULT_NOTIFICATIONS),
        learning: loadFromStorage<LearningPrefs>(LEARNING_KEY, DEFAULT_LEARNING),
        accent: loadAccentFromStorage(),
      },
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `threatzero-data-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    onToast({ message: 'Your data has been exported', variant: 'success' })
  }

  const handleConfirmReset = () => {
    resetAllProgress()
    setResetDialogOpen(false)
    refreshStorageSize()
    onToast({ message: 'All progress has been reset', variant: 'danger' })
  }

  const handleConfirmClear = () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.clear()
      } catch {
        /* ignore */
      }
    }
    setClearDialogOpen(false)
    refreshStorageSize()
    onToast({ message: 'Local storage cleared', variant: 'danger' })
  }

  return (
    <motion.section variants={itemVariants} aria-label="Data and privacy">
      <Card className="glass-strong card-accent border-cyber-red/20">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-cyber-red" />
            <CardTitle className="text-lg">Data &amp; Privacy</CardTitle>
          </div>
          <CardDescription>
            Export, reset, or clear your locally stored data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Storage usage */}
          <div className="glass rounded-lg p-3 border border-cyan/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-cyan" />
              <span className="text-sm text-muted-foreground">Storage used</span>
            </div>
            <span className="text-sm font-medium text-foreground">~{storageKb} KB</span>
          </div>

          {/* Export */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-lg glass border border-cyan/10">
            <div className="space-y-0.5 flex-1">
              <p className="text-sm font-medium text-foreground flex items-center gap-2">
                <Download className="h-4 w-4 text-cyan" />
                Export my data
              </p>
              <p className="text-xs text-muted-foreground">
                Download a JSON file with your quiz history, achievements, streak, stats, and preferences.
              </p>
            </div>
            <Button
              onClick={handleExport}
              variant="outline"
              className="border-cyan/30 text-cyan hover:bg-cyan/10 hover:text-cyan"
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>

          {/* Reset progress */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-lg glass border border-cyber-amber/20">
            <div className="space-y-0.5 flex-1">
              <p className="text-sm font-medium text-foreground flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-cyber-amber" />
                Reset progress
              </p>
              <p className="text-xs text-muted-foreground">
                Clears quiz results, checklist, tool usage, streak, stats, and re-locks all achievements. Your profile and preferences are kept.
              </p>
            </div>
            <Button
              onClick={() => setResetDialogOpen(true)}
              className="danger-button"
            >
              <Trash2 className="h-4 w-4" />
              Reset Progress
            </Button>
          </div>

          {/* Clear localStorage */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-lg glass border border-cyber-red/20">
            <div className="space-y-0.5 flex-1">
              <p className="text-sm font-medium text-foreground flex items-center gap-2">
                <Trash2 className="h-4 w-4 text-cyber-red" />
                Clear local storage
              </p>
              <p className="text-xs text-muted-foreground">
                Wipes everything ThreatZero has saved in your browser — including your profile, preferences, and progress. Cannot be undone.
              </p>
            </div>
            <Button
              onClick={() => setClearDialogOpen(true)}
              className="danger-button"
            >
              <X className="h-4 w-4" />
              Clear All
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reset confirmation */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="glass-strong border-cyber-amber/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <AlertTriangle className="h-5 w-5 text-cyber-amber" />
              Reset all progress?
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              This will permanently clear your quiz history, checklist, tool usage, streak, stats, and re-lock all 12 achievements. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline" className="border-cyan/20 text-foreground hover:bg-white/5">
                Cancel
              </Button>
            </DialogClose>
            <Button onClick={handleConfirmReset} className="danger-button">
              <Trash2 className="h-4 w-4" />
              Yes, reset everything
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clear storage confirmation */}
      <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <DialogContent className="glass-strong border-cyber-red/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <Trash2 className="h-5 w-5 text-cyber-red" />
              Clear local storage?
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              This removes every ThreatZero key from your browser&apos;s localStorage — including profile, preferences, theme, and progress. You will start fresh on next visit.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline" className="border-cyan/20 text-foreground hover:bg-white/5">
                Cancel
              </Button>
            </DialogClose>
            <Button onClick={handleConfirmClear} className="danger-button">
              <X className="h-4 w-4" />
              Clear everything
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.section>
  )
}

function StatisticsSummarySection() {
  const {
    quizResults,
    achievements,
    toolUsage,
    currentStreak,
    longestStreak,
    totalVisits,
    totalQuizzesTaken,
    bestQuizScore,
    totalToolsUsed,
  } = useProgressStore()

  const earnedCount = useMemo(() => achievements.filter((a) => a.earnedAt !== null).length, [achievements])
  const toolsUsed = useMemo(() => Object.keys(toolUsage).length, [toolUsage])

  // Best score from either stats counter or recompute from quizResults (max of recent)
  const bestScore = bestQuizScore || quizResults.reduce((max, q) => Math.max(max, q.score), 0)

  const stats: ReadonlyArray<{
    icon: LucideIcon
    label: string
    value: string | number
    accentClass: string
  }> = [
    { icon: Brain, label: 'Quizzes Taken', value: totalQuizzesTaken, accentClass: 'text-cyan' },
    { icon: Award, label: 'Best Score', value: bestScore > 0 ? `${bestScore}%` : '—', accentClass: 'text-cyber-purple' },
    { icon: Wrench, label: 'Tools Used', value: totalToolsUsed, accentClass: 'text-cyber-green' },
    { icon: Flame, label: 'Current Streak', value: `${currentStreak}d`, accentClass: 'text-cyber-amber' },
    { icon: Target, label: 'Longest Streak', value: `${longestStreak}d`, accentClass: 'text-cyber-red' },
    { icon: Activity, label: 'Total Visits', value: totalVisits, accentClass: 'text-cyan' },
    { icon: Trophy, label: 'Achievements', value: `${earnedCount}/${TOTAL_ACHIEVEMENTS}`, accentClass: 'text-cyber-amber' },
    { icon: Wrench, label: 'Unique Tools', value: toolsUsed, accentClass: 'text-cyber-green' },
  ]

  return (
    <motion.section variants={itemVariants} aria-label="Statistics summary">
      <Card className="glass-strong card-accent border-cyan/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-cyan" />
            <CardTitle className="text-lg">Statistics Summary</CardTitle>
          </div>
          <CardDescription>
            A snapshot of your ThreatZero activity.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {stats.map((s) => (
              <MiniStat
                key={s.label}
                icon={s.icon}
                label={s.label}
                value={s.value}
                accentClass={s.accentClass}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.section>
  )
}

function AboutSection() {
  const { setCurrentPage } = useAppStore()

  return (
    <motion.section variants={itemVariants} aria-label="About ThreatZero">
      <Card className="glass-strong card-accent border-cyan/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-cyan" />
            <CardTitle className="text-lg">About</CardTitle>
          </div>
          <CardDescription>
            Version, credits, and helpful links.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="glass rounded-lg p-3 border border-cyan/10">
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Version</p>
              <p className="text-sm font-medium text-foreground">ThreatZero {APP_VERSION}</p>
            </div>
            <div className="glass rounded-lg p-3 border border-cyan/10">
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Built With</p>
              <p className="text-sm font-medium text-foreground">Next.js 16 + TypeScript</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-cyan/20 text-muted-foreground hover:text-cyan hover:border-cyan/40"
              onClick={() => setCurrentPage('about')}
            >
              <Info className="h-3.5 w-3.5" />
              About ThreatZero
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-cyan/20 text-muted-foreground hover:text-cyan hover:border-cyan/40"
              onClick={() => setCurrentPage('contact')}
            >
              <Mail className="h-3.5 w-3.5" />
              Contact Support
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-cyan/20 text-muted-foreground hover:text-cyan hover:border-cyan/40"
              asChild
            >
              <a href="#" aria-label="Privacy Policy">
                <Shield className="h-3.5 w-3.5" />
                Privacy Policy
              </a>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-cyan/20 text-muted-foreground hover:text-cyan hover:border-cyan/40"
              asChild
            >
              <a href="#" aria-label="Terms of Service">
                <Shield className="h-3.5 w-3.5" />
                Terms of Service
              </a>
            </Button>
          </div>

          <Separator className="bg-cyan/10" />
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5 text-cyber-red" />
            Made with care for a safer internet.
          </p>
        </CardContent>
      </Card>
    </motion.section>
  )
}

// ─── Main Page Export ───────────────────────────────────────
export default function SettingsPage() {
  const [toast, setToast] = useState<ToastState | null>(null)

  const fireToast = (t: Omit<ToastState, 'key'>) => {
    setToast({ ...t, key: Date.now() })
    // Auto-dismiss after 3 seconds
    window.setTimeout(() => {
      setToast((curr) => (curr && curr.message === t.message ? null : curr))
    }, 3000)
  }

  return (
    <div className="relative min-h-screen pb-24">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-10"
      >
        <SettingsHeader />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Inline toast (sticky) */}
          <div className="flex justify-end h-8 sticky top-20 z-30">
            {toast && <InlineToast toast={toast} />}
          </div>

          <UserProfileCard onToast={fireToast} />
          <SupabaseAccountCard />
          <AppearanceSection />
          <NotificationsSection onToast={fireToast} />
          <LearningPreferencesSection onToast={fireToast} />
          <DataAndPrivacySection onToast={fireToast} />
          <StatisticsSummarySection />
          <AboutSection />
        </div>
      </motion.div>
    </div>
  )
}
