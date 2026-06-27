'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Radar,
  Globe,
  Activity,
  ShieldAlert,
  AlertTriangle,
  XCircle,
  AlertOctagon,
  Info,
  Trophy,
  Crosshair,
  Lock,
  ArrowRight,
  ChevronRight,
  Clock,
  Network,
  Gauge,
  Skull,
  Bug,
  Database,
  Wifi,
  Mail,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from '@/components/ui/tooltip'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
} from 'recharts'
import { useAppStore } from '@/store/app-store'
import { cn } from '@/lib/utils'

// ============================================================================
// Types
// ============================================================================

type Severity = 'low' | 'medium' | 'high' | 'critical'
type AttackTypeName = 'Phishing' | 'Malware' | 'Ransomware' | 'DDoS' | 'SQL Injection'
type TargetSector = 'Finance' | 'Healthcare' | 'Government' | 'Tech' | 'Retail' | 'Energy'

interface Country {
  name: string
  code: string
  flag: string
}

interface Attack {
  id: string
  originCountry: Country
  targetCountry: Country
  attackType: AttackTypeName
  severity: Severity
  targetSector: TargetSector
  timestamp: Date
  description: string
}

interface AttackTypeStat {
  name: AttackTypeName
  value: number // percentage
  count: number
  color: string
}

interface CountryStat {
  country: Country
  count: number
}

// ============================================================================
// Constants & Mock Data
// ============================================================================

const COUNTRIES: Country[] = [
  { name: 'United States', code: 'US', flag: '🇺🇸' },
  { name: 'China', code: 'CN', flag: '🇨🇳' },
  { name: 'Russia', code: 'RU', flag: '🇷🇺' },
  { name: 'Brazil', code: 'BR', flag: '🇧🇷' },
  { name: 'India', code: 'IN', flag: '🇮🇳' },
  { name: 'Germany', code: 'DE', flag: '🇩🇪' },
  { name: 'United Kingdom', code: 'GB', flag: '🇬🇧' },
  { name: 'Japan', code: 'JP', flag: '🇯🇵' },
]

const ATTACK_TYPES: AttackTypeStat[] = [
  { name: 'Phishing', value: 45, count: 561326, color: '#00E5FF' },
  { name: 'Malware', value: 22, count: 274426, color: '#8B5CF6' },
  { name: 'Ransomware', value: 15, count: 187109, color: '#22C55E' },
  { name: 'DDoS', value: 10, count: 124739, color: '#F59E0B' },
  { name: 'SQL Injection', value: 8, count: 99791, color: '#EF4444' },
]

const COUNTRY_STATS: CountryStat[] = [
  { country: COUNTRIES[0], count: 384721 },
  { country: COUNTRIES[2], count: 298534 },
  { country: COUNTRIES[1], count: 267892 },
  { country: COUNTRIES[3], count: 184521 },
  { country: COUNTRIES[4], count: 156847 },
  { country: COUNTRIES[6], count: 98234 },
  { country: COUNTRIES[5], count: 84621 },
  { country: COUNTRIES[7], count: 62158 },
]

const TOTAL_ATTACKS_TODAY = 1247392

const SEVERITY_CONFIG: Record<
  Severity,
  { color: string; glow: string; label: string; ringClass: string; icon: typeof Info }
> = {
  low: {
    color: '#00E5FF',
    glow: 'rgba(0, 229, 255, 0.6)',
    label: 'Low',
    ringClass: 'glow-cyan',
    icon: Info,
  },
  medium: {
    color: '#F59E0B',
    glow: 'rgba(245, 158, 11, 0.6)',
    label: 'Medium',
    ringClass: 'glow-cyan',
    icon: AlertTriangle,
  },
  high: {
    color: '#EF4444',
    glow: 'rgba(239, 68, 68, 0.6)',
    label: 'High',
    ringClass: 'glow-red',
    icon: XCircle,
  },
  critical: {
    color: '#EF4444',
    glow: 'rgba(239, 68, 68, 0.85)',
    label: 'Critical',
    ringClass: 'glow-red',
    icon: AlertOctagon,
  },
}

const ATTACK_TYPE_ICONS: Record<AttackTypeName, typeof Bug> = {
  Phishing: Mail,
  Malware: Bug,
  Ransomware: Skull,
  DDoS: Wifi,
  'SQL Injection': Database,
}

// Pre-computed descriptions per attack type — keeps mock copy concise & realistic
const ATTACK_DESCRIPTIONS: Record<AttackTypeName, string[]> = {
  Phishing: [
    'Credential harvesting campaign masquerading as a banking portal.',
    'Spear-phishing email targeting finance department executives.',
    'Fake invoice attachment with embedded credential stealer.',
  ],
  Malware: [
    'Trojan dropper payload delivered via drive-by download.',
    'Information-stealing malware beaconing to C2 server.',
    'Rootkit persistence mechanism detected on endpoint.',
  ],
  Ransomware: [
    'File-encrypting ransomware demanding cryptocurrency payment.',
    'Locker variant disabling critical infrastructure access.',
    'Double-extortion ransomware exfiltrating data before encryption.',
  ],
  DDoS: [
    'Volumetric amplification attack saturating upstream bandwidth.',
    'Application-layer L7 flood targeting authentication endpoints.',
    'SYN flood overwhelming server connection state tables.',
  ],
  'SQL Injection': [
    'Boolean-based blind SQLi probing authentication logic.',
    'Union-based injection extracting user credential tables.',
    'Time-based blind SQLi bypassing WAF signature filters.',
  ],
}

// ============================================================================
// Utility functions
// ============================================================================

function djb2Hash(str: string): number {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = (((hash << 5) + hash) + str.charCodeAt(i)) >>> 0
  }
  return hash
}

function makeLcg(seed: number): () => number {
  let state = seed >>> 0
  if (state === 0) state = 0x1deadbeef
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state
  }
}

function relativeTime(date: Date, now: number): string {
  const diff = now - date.getTime()
  const seconds = Math.max(0, Math.floor(diff / 1000))
  if (seconds < 5) return 'just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function formatNumber(n: number): string {
  return n.toLocaleString('en-US')
}

let attackCounter = 0
function nextAttackId(): string {
  attackCounter += 1
  return `atk-${Date.now().toString(36)}-${attackCounter}`
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() % arr.length)]
}

function generateAttack(seed: number, ageSeconds: number): Attack {
  const rand = makeLcg(seed)
  const originIdx = rand() % COUNTRIES.length
  let targetIdx = rand() % COUNTRIES.length
  while (targetIdx === originIdx) targetIdx = rand() % COUNTRIES.length

  const attackType = pick(ATTACK_TYPES, rand).name
  const sectorRoll = rand() % 6
  const sectors: TargetSector[] = ['Finance', 'Healthcare', 'Government', 'Tech', 'Retail', 'Energy']
  const targetSector = sectors[sectorRoll]

  const sevRoll = rand() % 100
  let severity: Severity = 'low'
  if (sevRoll < 50) severity = 'medium'
  if (sevRoll < 25) severity = 'high'
  if (sevRoll < 8) severity = 'critical'
  if (sevRoll >= 50) severity = 'low'

  const descPool = ATTACK_DESCRIPTIONS[attackType]
  const description = descPool[rand() % descPool.length]

  const timestamp = new Date(Date.now() - ageSeconds * 1000)

  return {
    id: nextAttackId(),
    originCountry: COUNTRIES[originIdx],
    targetCountry: COUNTRIES[targetIdx],
    attackType,
    severity,
    targetSector,
    timestamp,
    description,
  }
}

function buildInitialAttacks(): Attack[] {
  // 20 attacks with staggered timestamps from "just now" to ~5 minutes ago
  const out: Attack[] = []
  for (let i = 0; i < 20; i++) {
    const seed = djb2Hash(`initial-attack-${i}`) + 1
    const ageSeconds = i * 14 + (i % 3) * 3
    out.push(generateAttack(seed, ageSeconds))
  }
  return out
}

function generateRandomAttack(): Attack {
  // Random seed based on time + counter so each call yields a new attack
  const seed = (Date.now() ^ (attackCounter * 2654435761)) >>> 0
  return generateAttack(seed, 0)
}

// Deterministic radar blip position by index (golden angle distribution)
function blipPosition(index: number, total: number, radius: number): { x: number; y: number } {
  const goldenAngle = 137.508
  const angleDeg = (index * goldenAngle) % 360
  const angleRad = (angleDeg * Math.PI) / 180
  // Distance: spread between 25% and 95% of radius, deterministic by index
  const distFrac = 0.25 + ((index * 7919) % 1000) / 1000 * 0.7
  const dist = radius * distFrac
  return {
    x: Math.cos(angleRad) * dist,
    y: Math.sin(angleRad) * dist,
  }
}

// ============================================================================
// Animated Counter
// ============================================================================

interface AnimatedCounterProps {
  value: number
  duration?: number
  format?: (n: number) => string
  className?: string
}

function AnimatedCounter({ value, duration = 1800, format = formatNumber, className }: AnimatedCounterProps) {
  const [display, setDisplay] = useState(0)
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    const start = Date.now()
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * value))
      if (progress >= 1) {
        window.clearInterval(timer)
        setDisplay(value)
      }
    }, 16)

    return () => window.clearInterval(timer)
  }, [value, duration])

  return <span className={className}>{format(display)}</span>
}

// ============================================================================
// Scanning Dots Indicator
// ============================================================================

function ScanningDots() {
  const [dots, setDots] = useState('')
  useEffect(() => {
    const cycle = ['.', '..', '...']
    let i = 0
    const timer = window.setInterval(() => {
      i = (i + 1) % cycle.length
      setDots(cycle[i])
    }, 450)
    return () => window.clearInterval(timer)
  }, [])
  return <span className="inline-block w-6 text-left">{dots}</span>
}

// ============================================================================
// Threat Radar — SVG-based circular radar with sweep + blips
// ============================================================================

interface ThreatRadarProps {
  blips: Attack[]
}

const RADAR_SIZE = 480
const RADAR_RADIUS = 200

function ThreatRadar({ blips }: ThreatRadarProps) {
  const center = RADAR_SIZE / 2

  const ringRadii = [RADAR_RADIUS * 0.25, RADAR_RADIUS * 0.5, RADAR_RADIUS * 0.75, RADAR_RADIUS]

  return (
    <div className="relative w-full aspect-square max-w-[520px] mx-auto select-none">
      <svg
        viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
        className="w-full h-full"
        role="img"
        aria-label="Live attack radar showing global cyber threat activity"
      >
        <defs>
          <radialGradient id="radarBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(0, 229, 255, 0.08)" />
            <stop offset="60%" stopColor="rgba(0, 229, 255, 0.03)" />
            <stop offset="100%" stopColor="rgba(2, 6, 23, 0)" />
          </radialGradient>
          <linearGradient id="sweepGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(0, 229, 255, 0.0)" />
            <stop offset="70%" stopColor="rgba(0, 229, 255, 0.18)" />
            <stop offset="100%" stopColor="rgba(0, 229, 255, 0.55)" />
          </linearGradient>
        </defs>

        {/* Background fill */}
        <circle cx={center} cy={center} r={RADAR_RADIUS} fill="url(#radarBg)" />

        {/* Concentric range rings */}
        {ringRadii.map((r, i) => (
          <circle
            key={`ring-${i}`}
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke="rgba(0, 229, 255, 0.18)"
            strokeWidth={1}
            strokeDasharray={i === ringRadii.length - 1 ? '0' : '4 4'}
          />
        ))}

        {/* Crosshair lines */}
        <line x1={center - RADAR_RADIUS} y1={center} x2={center + RADAR_RADIUS} y2={center} stroke="rgba(0, 229, 255, 0.15)" strokeWidth={1} />
        <line x1={center} y1={center - RADAR_RADIUS} x2={center} y2={center + RADAR_RADIUS} stroke="rgba(0, 229, 255, 0.15)" strokeWidth={1} />

        {/* Compass labels */}
        <text x={center} y={center - RADAR_RADIUS - 10} fill="rgba(0, 229, 255, 0.5)" fontSize="11" textAnchor="middle" fontFamily="monospace">N</text>
        <text x={center + RADAR_RADIUS + 14} y={center + 4} fill="rgba(0, 229, 255, 0.5)" fontSize="11" textAnchor="middle" fontFamily="monospace">E</text>
        <text x={center} y={center + RADAR_RADIUS + 18} fill="rgba(0, 229, 255, 0.5)" fontSize="11" textAnchor="middle" fontFamily="monospace">S</text>
        <text x={center - RADAR_RADIUS - 14} y={center + 4} fill="rgba(0, 229, 255, 0.5)" fontSize="11" textAnchor="middle" fontFamily="monospace">W</text>

        {/* Range ring labels */}
        <text x={center + 4} y={center - ringRadii[0] + 12} fill="rgba(0, 229, 255, 0.35)" fontSize="9" fontFamily="monospace">2k km</text>
        <text x={center + 4} y={center - ringRadii[1] + 12} fill="rgba(0, 229, 255, 0.35)" fontSize="9" fontFamily="monospace">5k km</text>
        <text x={center + 4} y={center - ringRadii[2] + 12} fill="rgba(0, 229, 255, 0.35)" fontSize="9" fontFamily="monospace">10k km</text>

        {/* Sweep wedge — rotating */}
        <g
          className="animate-cyber-spin"
          style={{
            transformBox: 'view-box',
            transformOrigin: 'center',
            animationDuration: '4s',
          }}
        >
          <path
            d={`M ${center} ${center} L ${center + RADAR_RADIUS} ${center} A ${RADAR_RADIUS} ${RADAR_RADIUS} 0 0 0 ${center + RADAR_RADIUS * Math.cos(-Math.PI / 6)} ${center + RADAR_RADIUS * Math.sin(-Math.PI / 6)} Z`}
            fill="url(#sweepGradient)"
          />
        </g>

        {/* Center dot */}
        <circle cx={center} cy={center} r={4} fill="#00E5FF" />
        <circle cx={center} cy={center} r={8} fill="none" stroke="rgba(0, 229, 255, 0.4)" strokeWidth={1} />

        {/* Attack blips — rendered as SVG circles with HTML tooltips overlay */}
        {blips.map((attack, idx) => {
          const pos = blipPosition(idx, blips.length, RADAR_RADIUS)
          const cfg = SEVERITY_CONFIG[attack.severity]
          const isCritical = attack.severity === 'critical'
          const blipRadius = isCritical ? 6 : attack.severity === 'high' ? 5 : 4
          return (
            <g key={attack.id}>
              {/* Outer pulsing ring */}
              <circle
                cx={center + pos.x}
                cy={center + pos.y}
                r={blipRadius + 4}
                fill="none"
                stroke={cfg.color}
                strokeWidth={1}
                opacity={0.45}
                style={{
                  transformOrigin: `${center + pos.x}px ${center + pos.y}px`,
                  animation: 'pulse-glow 1.6s ease-in-out infinite',
                  animationDelay: `${(idx % 5) * 0.25}s`,
                }}
              />
              {/* Solid blip */}
              <circle
                cx={center + pos.x}
                cy={center + pos.y}
                r={blipRadius}
                fill={cfg.color}
                opacity={0.95}
                style={{ filter: `drop-shadow(0 0 6px ${cfg.glow})` }}
              />
            </g>
          )
        })}
      </svg>

      {/* HTML overlay for hover tooltips (HTML positioned over each blip) */}
      <TooltipProvider delayDuration={120}>
        <div className="absolute inset-0">
          {blips.map((attack, idx) => {
            const pos = blipPosition(idx, blips.length, RADAR_RADIUS)
            // Convert SVG coords (0..480) to % of container
            const leftPct = ((RADAR_SIZE / 2 + pos.x) / RADAR_SIZE) * 100
            const topPct = ((RADAR_SIZE / 2 + pos.y) / RADAR_SIZE) * 100
            const cfg = SEVERITY_CONFIG[attack.severity]
            const isCritical = attack.severity === 'critical'
            const sizePx = isCritical ? 18 : attack.severity === 'high' ? 16 : 14
            return (
              <Tooltip key={`tip-${attack.id}`}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Attack details: ${attack.attackType} from ${attack.originCountry.name}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan/60"
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${sizePx}px`,
                      height: `${sizePx}px`,
                    }}
                  >
                    <span
                      className="block w-full h-full rounded-full animate-pulse-glow"
                      style={{
                        backgroundColor: cfg.color,
                        boxShadow: `0 0 8px ${cfg.glow}, 0 0 16px ${cfg.glow}`,
                        animationDelay: `${(idx % 5) * 0.2}s`,
                      }}
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="tooltip-cyber max-w-[260px] text-foreground"
                  style={{ whiteSpace: 'normal' }}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: cfg.color, boxShadow: `0 0 6px ${cfg.glow}` }}
                      />
                      <span className="font-semibold text-sm" style={{ color: cfg.color }}>
                        {attack.attackType}
                      </span>
                      <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0" style={{ color: cfg.color, borderColor: cfg.color }}>
                        {cfg.label}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <span>{attack.originCountry.flag}</span>
                      <span>{attack.originCountry.name}</span>
                      <ArrowRight className="h-3 w-3 text-cyan" />
                      <span>{attack.targetCountry.flag}</span>
                      <span>{attack.targetCountry.name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Target sector: <span className="text-foreground">{attack.targetSector}</span>
                    </div>
                    <p className="text-xs text-muted-foreground italic">{attack.description}</p>
                    <div className="text-[10px] text-cyan/70 font-mono pt-1 border-t border-cyan/10">
                      {attack.timestamp.toLocaleTimeString('en-US', { hour12: false })} UTC
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      </TooltipProvider>
    </div>
  )
}

// ============================================================================
// Severity icon helper for feed items
// ============================================================================

function SeverityFeedIcon({ severity }: { severity: Severity }) {
  const cfg = SEVERITY_CONFIG[severity]
  const Icon = cfg.icon
  return (
    <span
      className={cn('inline-flex h-7 w-7 items-center justify-center rounded-md shrink-0')}
      style={{
        backgroundColor: `${cfg.color}1a`,
        border: `1px solid ${cfg.color}33`,
      }}
    >
      <Icon className="h-4 w-4" style={{ color: cfg.color }} />
    </span>
  )
}

// ============================================================================
// Live Attack Feed
// ============================================================================

interface LiveAttackFeedProps {
  attacks: Attack[]
  now: number
}

function LiveAttackFeed({ attacks, now }: LiveAttackFeedProps) {
  return (
    <Card className="glass-strong card-accent flex flex-col h-full">
      <CardHeader className="border-b border-cyan/10">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-4 w-4 text-cyan" />
          Live Attack Feed
          <Badge variant="outline" className="ml-auto border-cyber-red/30 text-cyber-red bg-cyber-red/5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-cyber-red mr-1 animate-pulse-glow" />
            LIVE
          </Badge>
        </CardTitle>
        <CardDescription className="text-xs">
          Real-time stream of detected intrusions worldwide.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 flex-1 min-h-0">
        <div
          className="max-h-[28rem] overflow-y-auto pr-2 py-2"
          role="feed"
          aria-label="Live cyber attack feed"
        >
          {attacks.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">No attacks detected.</p>
          ) : (
            <ul className="flex flex-col gap-1.5 px-2">
              {attacks.map((attack) => {
                const cfg = SEVERITY_CONFIG[attack.severity]
                const TypeIcon = ATTACK_TYPE_ICONS[attack.attackType]
                return (
                  <li
                    key={attack.id}
                    className="animate-slide-in-right rounded-lg border border-cyan/10 bg-slate-950/40 p-2.5 hover:border-cyan/30 transition-colors"
                  >
                    <div className="flex items-start gap-2.5">
                      <SeverityFeedIcon severity={attack.severity} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <TypeIcon className="h-3.5 w-3.5 text-cyan shrink-0" />
                          <span className="text-sm font-semibold text-foreground truncate">
                            {attack.attackType}
                          </span>
                          <span
                            className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0"
                            style={{
                              color: cfg.color,
                              backgroundColor: `${cfg.color}1a`,
                            }}
                          >
                            {cfg.label}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <span className="text-base leading-none">{attack.originCountry.flag}</span>
                          <span className="truncate">{attack.originCountry.name}</span>
                          <ArrowRight className="h-3 w-3 text-cyan shrink-0" />
                          <span className="truncate">{attack.targetSector}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                          <Clock className="h-2.5 w-2.5" />
                          {relativeTime(attack.timestamp, now)}
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Stats Strip — 4 KPI cards
// ============================================================================

interface StatCardProps {
  icon: typeof Activity
  label: string
  value: number
  display?: string
  suffix?: string
  accent: 'cyan' | 'red' | 'purple' | 'amber'
  indicator?: 'pulse-red' | 'none'
  sublabel?: string
}

function StatCard({ icon: Icon, label, value, display, suffix, accent, indicator = 'none', sublabel }: StatCardProps) {
  const colorMap: Record<StatCardProps['accent'], string> = {
    cyan: '#00E5FF',
    red: '#EF4444',
    purple: '#8B5CF6',
    amber: '#F59E0B',
  }
  const color = colorMap[accent]
  return (
    <Card className="glass card-accent card-lift">
      <CardContent className="flex items-start gap-3 py-4">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg shrink-0"
          style={{ backgroundColor: `${color}1a`, border: `1px solid ${color}33` }}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wider truncate">{label}</p>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            {display !== undefined ? (
              <span className="text-2xl font-bold text-foreground tabular-nums">{display}</span>
            ) : (
              <AnimatedCounter
                value={value}
                className="text-2xl font-bold text-foreground tabular-nums"
              />
            )}
            {suffix && <span className="text-sm text-muted-foreground font-medium">{suffix}</span>}
            {indicator === 'pulse-red' && (
              <span
                className="inline-block h-2 w-2 rounded-full bg-cyber-red ml-1 animate-pulse-glow"
                style={{ boxShadow: '0 0 6px rgba(239, 68, 68, 0.7)' }}
                aria-hidden
              />
            )}
          </div>
          {sublabel && <p className="text-[10px] text-muted-foreground mt-0.5">{sublabel}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

function StatsStrip() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <StatCard
        icon={Crosshair}
        label="Attacks Today"
        value={TOTAL_ATTACKS_TODAY}
        accent="cyan"
        sublabel="Last 24 hours"
      />
      <StatCard
        icon={ShieldAlert}
        label="Active Threats"
        value={47}
        display="47"
        accent="red"
        indicator="pulse-red"
        sublabel="In progress now"
      />
      <StatCard
        icon={Globe}
        label="Countries Hit"
        value={89}
        display="89"
        accent="purple"
        sublabel="Global reach"
      />
      <StatCard
        icon={Gauge}
        label="Avg Response"
        value={234}
        display="234"
        suffix="ms"
        accent="amber"
        sublabel="Detection → mitigation"
      />
    </div>
  )
}

// ============================================================================
// Top Attacked Countries Leaderboard
// ============================================================================

function CountryLeaderboard() {
  const maxCount = COUNTRY_STATS[0]?.count ?? 1
  const medalColors = ['#FFD700', '#C0C0C0', '#CD7F32']
  const totalShown = COUNTRY_STATS.reduce((s, c) => s + c.count, 0)

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, x: -16 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
  }

  return (
    <Card className="glass-strong card-accent card-lift h-full">
      <CardHeader className="border-b border-cyan/10">
        <CardTitle className="flex items-center gap-2 text-base">
          <Trophy className="h-4 w-4 text-cyber-amber" />
          Top Attacked Countries
        </CardTitle>
        <CardDescription className="text-xs">
          Ranked by attack volume in the last 24 hours.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <motion.ol
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-2"
        >
          {COUNTRY_STATS.map((stat, idx) => {
            const pct = (stat.count / maxCount) * 100
            const sharePct = ((stat.count / totalShown) * 100).toFixed(1)
            const isTop3 = idx < 3
            return (
              <motion.li
                key={stat.country.code}
                variants={itemVariants}
                className="flex items-center gap-3 rounded-lg border border-cyan/10 bg-slate-950/40 p-2.5 hover:border-cyan/30 transition-colors"
              >
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-md font-bold text-xs shrink-0"
                  style={{
                    backgroundColor: isTop3 ? `${medalColors[idx]}1a` : 'rgba(148, 163, 184, 0.08)',
                    color: isTop3 ? medalColors[idx] : '#94a3b8',
                    border: isTop3 ? `1px solid ${medalColors[idx]}55` : '1px solid rgba(148, 163, 184, 0.15)',
                  }}
                >
                  {idx + 1}
                </div>
                <span className="text-xl shrink-0" aria-hidden>
                  {stat.country.flag}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-foreground truncate">
                      {stat.country.name}
                    </span>
                    <span className="text-xs font-mono text-cyan tabular-nums">
                      {formatNumber(stat.count)}
                    </span>
                  </div>
                  <div className="mt-1.5 relative h-1.5 w-full rounded-full bg-slate-800/80 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.9, delay: 0.15 + idx * 0.08, ease: 'easeOut' }}
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, #00E5FF, #8B5CF6)',
                        boxShadow: '0 0 8px rgba(0, 229, 255, 0.5)',
                      }}
                    />
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground font-mono shrink-0 w-10 text-right">
                  {sharePct}%
                </span>
              </motion.li>
            )
          })}
        </motion.ol>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Attack Type Breakdown (Recharts Pie)
// ============================================================================

interface AttackTypeDatum {
  name: AttackTypeName
  value: number
  count: number
  color: string
}

function AttackTypeBreakdown() {
  const data: AttackTypeDatum[] = ATTACK_TYPES
  const totalCount = ATTACK_TYPES.reduce((s, a) => s + a.count, 0)

  const renderTooltipContent = (props: { active?: boolean; payload?: ReadonlyArray<{ payload?: AttackTypeDatum }> }) => {
    if (!props.active || !props.payload || props.payload.length === 0) return null
    const datum = props.payload[0].payload
    if (!datum) return null
    return (
      <div className="glass-strong rounded-lg p-3 text-sm border border-cyan/20">
        <p className="font-semibold" style={{ color: datum.color }}>
          {datum.name}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatNumber(datum.count)} attacks · {datum.value}%
        </p>
      </div>
    )
  }

  return (
    <Card className="glass-strong card-accent card-lift h-full">
      <CardHeader className="border-b border-cyan/10">
        <CardTitle className="flex items-center gap-2 text-base">
          <Network className="h-4 w-4 text-cyber-purple" />
          Attack Type Breakdown
        </CardTitle>
        <CardDescription className="text-xs">
          Distribution of detected intrusion vectors.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative h-56 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={64}
                outerRadius={92}
                paddingAngle={3}
                dataKey="value"
                nameKey="name"
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip content={renderTooltipContent} />
            </PieChart>
          </ResponsiveContainer>

          {/* Center label overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Total</span>
            <span className="text-xl font-bold gradient-text tabular-nums">
              {formatNumber(totalCount)}
            </span>
            <span className="text-[10px] text-muted-foreground">attacks</span>
          </div>
        </div>

        {/* Legend */}
        <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
          {data.map((entry) => {
            const Icon = ATTACK_TYPE_ICONS[entry.name]
            return (
              <li
                key={entry.name}
                className="flex items-center gap-2 rounded-md border border-cyan/10 bg-slate-950/40 px-2.5 py-1.5"
              >
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color, boxShadow: `0 0 6px ${entry.color}80` }}
                />
                <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="text-xs text-foreground font-medium truncate flex-1">{entry.name}</span>
                <span className="text-xs font-mono tabular-nums" style={{ color: entry.color }}>
                  {entry.value}%
                </span>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Footer CTA
// ============================================================================

function FooterCTA() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  return (
    <Card className="glass card-accent">
      <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyber-purple/15 border border-cyber-purple/20">
            <Lock className="h-5 w-5 text-cyber-purple" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Want to learn how to defend yourself?</h3>
            <p className="text-sm text-muted-foreground">
              Explore ThreatZero&apos;s learning modules and security quizzes to build resilience.
            </p>
          </div>
        </div>
        <Button
          onClick={() => setCurrentPage('learn')}
          className="gap-2 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20 shrink-0"
        >
          Start Learning
          <ChevronRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Page
// ============================================================================

export default function ThreatMapPage() {
  const initialAttacks = useMemo(() => buildInitialAttacks(), [])
  const radarBlips = useMemo(() => initialAttacks.slice(0, 12), [initialAttacks])

  const [feedAttacks, setFeedAttacks] = useState<Attack[]>(initialAttacks.slice(0, 15))
  const [now, setNow] = useState<number>(() => Date.now())

  // Tick every second to keep "Xs ago" labels fresh
  useEffect(() => {
    const tickTimer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(tickTimer)
  }, [])

  // Auto-add a new mock attack every 4-5 seconds; cap list at 20 items
  useEffect(() => {
    const addAttack = () => {
      setFeedAttacks((prev) => {
        const next = generateRandomAttack()
        return [next, ...prev].slice(0, 20)
      })
    }
    const addTimer = window.setInterval(addAttack, 4500)
    return () => window.clearInterval(addTimer)
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
  }

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-8"
        >
          {/* ─── Hero / Header ─── */}
          <motion.section variants={itemVariants} className="text-center sm:text-left">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyber-red/10 border border-cyber-red/20 glow-red">
                <Radar className="h-6 w-6 text-cyber-red" />
              </div>
              <Badge variant="outline" className="border-cyber-red/40 text-cyber-red bg-cyber-red/5 px-3 py-1">
                <span className="inline-block h-2 w-2 rounded-full bg-cyber-red mr-2 animate-pulse-glow" />
                LIVE THREAT INTELLIGENCE
              </Badge>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              <span className="gradient-text">Global Threat Map</span>
            </h1>
            <p className="mt-3 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto sm:mx-0">
              Real-time visualization of cyber attacks happening worldwide. Data is simulated for
              demonstration purposes.
            </p>
          </motion.section>

          {/* ─── Stats Strip ─── */}
          <motion.section variants={itemVariants} aria-label="Threat statistics">
            <StatsStrip />
          </motion.section>

          {/* ─── Radar + Live Feed ─── */}
          <motion.section variants={itemVariants} aria-label="Live threat radar and attack feed">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="glass-strong card-accent card-lift border-glow-cyan h-full">
                  <CardHeader className="border-b border-cyan/10">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <Crosshair className="h-4 w-4 text-cyan" />
                          Attack Radar
                        </CardTitle>
                        <CardDescription className="text-xs mt-1">
                          Hover any blip for attack details. Each ring represents an approximate distance band.
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-mono text-cyan">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-cyan animate-pulse-glow" />
                        SCANNING<ScanningDots />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ThreatRadar blips={radarBlips} />

                    {/* Severity legend */}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs">
                      {(Object.keys(SEVERITY_CONFIG) as Severity[]).map((sev) => {
                        const cfg = SEVERITY_CONFIG[sev]
                        return (
                          <span key={sev} className="flex items-center gap-1.5">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full"
                              style={{
                                backgroundColor: cfg.color,
                                boxShadow: `0 0 6px ${cfg.glow}`,
                              }}
                            />
                            <span className="text-muted-foreground">{cfg.label}</span>
                          </span>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="lg:col-span-1">
                <LiveAttackFeed attacks={feedAttacks} now={now} />
              </div>
            </div>
          </motion.section>

          {/* ─── Leaderboard + Pie Breakdown ─── */}
          <motion.section variants={itemVariants} aria-label="Country leaderboard and attack type breakdown">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CountryLeaderboard />
              <AttackTypeBreakdown />
            </div>
          </motion.section>

          {/* ─── Footer CTA ─── */}
          <motion.section variants={itemVariants}>
            <FooterCTA />
          </motion.section>
        </motion.div>
      </div>
    </div>
  )
}
