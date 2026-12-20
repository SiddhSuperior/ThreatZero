'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Shield,
  BookOpen,
  Brain,
  Search,
  Lightbulb,
  TrendingUp,
  Lock,
  Target,
  Clock,
  ArrowRight,
  GraduationCap,
  Award,
  Crown,
  Star,
  Wrench,
  Settings,
  CheckCircle,
  ShieldCheck,
  Trophy,
  Flame,
  Zap,
  Heart,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { dashboardData } from '@/data/dashboard'
import { useAppStore } from '@/store/app-store'
import { useProgressStore, type Achievement, type AchievementTier } from '@/store/progress-store'
import { AchievementsPanel } from '@/components/achievements-panel'

// ─── Circular Gauge ──────────────────────────────────────────
function CircularGauge({ value, size = 160, strokeWidth = 10 }: { value: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const [animatedValue, setAnimatedValue] = useState(0)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (hasAnimated.current) return
    hasAnimated.current = true
    const duration = 1500
    const startTime = Date.now()
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setAnimatedValue(Math.round(eased * value))
      if (progress >= 1) {
        clearInterval(timer)
        setAnimatedValue(value)
      }
    }, 16)
    return () => clearInterval(timer)
  }, [value])

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(0, 229, 255, 0.1)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (animatedValue / 100) * circumference}
          strokeLinecap="round"
          className="transition-all duration-100"
        />
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00E5FF" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold gradient-text stat-number">{animatedValue}</span>
        <span className="text-xs text-muted-foreground">/ 100</span>
      </div>
    </div>
  )
}

// ─── Custom Tooltip for Bar Chart ────────────────────────────
function CustomBarTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload) return null
  return (
    <div className="glass-strong rounded-lg p-3 text-sm">
      <p className="mb-1 font-medium text-foreground">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} style={{ color: entry.color }} className="text-xs">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  )
}

// ─── Activity Icon ───────────────────────────────────────────
function ActivityIcon({ type }: { type: 'learn' | 'quiz' | 'tool' }) {
  const iconProps = 'h-4 w-4'
  switch (type) {
    case 'learn':
      return <BookOpen className={`${iconProps} text-cyan`} />
    case 'quiz':
      return <Brain className={`${iconProps} text-cyber-purple`} />
    case 'tool':
      return <Search className={`${iconProps} text-cyber-green`} />
  }
}

// ─── Animation Variants ──────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

// ─── R3-D: Achievement system helpers ───────────────────────
const ACHIEVEMENT_ICON_MAP: Record<string, LucideIcon> = {
  GraduationCap,
  Award,
  Crown,
  Star,
  Wrench,
  Settings,
  CheckCircle,
  ShieldCheck,
  Trophy,
  Flame,
  Zap,
  Heart,
}

const TIER_COLOR_HEX: Record<AchievementTier, string> = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD700',
  platinum: '#E5E4E2',
}

const TIER_GLOW_CLASS: Record<AchievementTier, string> = {
  bronze: 'glow-cyan',
  silver: 'glow-purple',
  gold: 'glow-cyan glow-purple',
  platinum: 'glow-cyan-strong',
}

function formatEarnedAgo(earnedAt: number): string {
  const diffMs = Date.now() - earnedAt
  const sec = Math.floor(diffMs / 1000)
  if (sec < 60) return 'Earned just now'
  const min = Math.floor(sec / 60)
  if (min < 60) return `Earned ${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `Earned ${hr}h ago`
  const day = Math.floor(hr / 24)
  if (day < 30) return `Earned ${day}d ago`
  const mo = Math.floor(day / 30)
  return `Earned ${mo}mo ago`
}

const achievementsGridContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

const achievementsGridItem = {
  hidden: { opacity: 0, y: 16, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: 'easeOut' as const },
  },
}

function AchievementCard({ ach }: { ach: Achievement }) {
  const earned = ach.earnedAt !== null
  const Icon = ACHIEVEMENT_ICON_MAP[ach.icon] ?? Trophy
  const tierColor = TIER_COLOR_HEX[ach.tier]
  const glowClass = TIER_GLOW_CLASS[ach.tier]

  return (
    <motion.div variants={achievementsGridItem}>
      <Card
        className={`glass card-accent h-full p-4 flex flex-col items-center text-center transition-all duration-300 ${
          earned ? `${glowClass} hover:-translate-y-1` : 'opacity-60'
        }`}
        style={earned ? { borderColor: `${tierColor}55` } : undefined}
      >
        {/* Icon */}
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl mb-3"
          style={{
            background: earned ? `${tierColor}1a` : 'rgba(255,255,255,0.04)',
            border: `1px solid ${earned ? `${tierColor}55` : 'rgba(255,255,255,0.08)'}`,
          }}
        >
          <Icon
            className={`h-6 w-6 ${earned ? '' : 'text-muted-foreground/30 grayscale'}`}
            style={earned ? { color: tierColor } : undefined}
          />
        </div>

        {/* Title */}
        <p className="text-sm font-semibold text-foreground leading-tight mb-1">{ach.title}</p>

        {/* Description */}
        <p className="text-xs text-muted-foreground leading-snug line-clamp-2 mb-3">
          {ach.description}
        </p>

        {/* Tier badge */}
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide mb-2 ${
            earned ? `badge-tier-${ach.tier}` : ''
          }`}
          style={
            earned
              ? undefined
              : {
                  background: 'rgba(255,255,255,0.04)',
                  color: '#64748b',
                  border: '1px solid rgba(255,255,255,0.08)',
                }
          }
        >
          {ach.tier}
        </span>

        {/* Status footer */}
        <p className="text-[10px] text-muted-foreground/70 mt-auto pt-2 border-t border-white/5 w-full">
          {earned ? formatEarnedAgo(ach.earnedAt as number) : 'Locked'}
        </p>
      </Card>
    </motion.div>
  )
}

function AchievementsSection() {
  const achievements = useProgressStore((s) => s.achievements)
  const totalQuizzesTaken = useProgressStore((s) => s.totalQuizzesTaken)
  const bestQuizScore = useProgressStore((s) => s.bestQuizScore)
  const currentStreak = useProgressStore((s) => s.currentStreak)

  const earnedCount = achievements.filter((a) => a.earnedAt !== null).length
  const totalCount = achievements.length

  const stats = [
    {
      label: 'Total Earned',
      value: `${earnedCount}/${totalCount}`,
      Icon: Trophy,
      color: '#FFD700',
    },
    {
      label: 'Quizzes Taken',
      value: String(totalQuizzesTaken),
      Icon: GraduationCap,
      color: '#00E5FF',
    },
    {
      label: 'Best Quiz Score',
      value: `${bestQuizScore}%`,
      Icon: Star,
      color: '#8B5CF6',
    },
    {
      label: 'Current Streak',
      value: `${currentStreak} day${currentStreak === 1 ? '' : 's'}`,
      Icon: Flame,
      color: '#F59E0B',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyber-amber/10 border border-cyber-amber/20">
          <Sparkles className="h-5 w-5 text-cyber-amber" />
        </div>
        <div>
          <h2 className="text-xl font-bold">
            <span className="gradient-text">Achievements</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            Unlock badges by exploring ThreatZero and improving your security posture.
          </p>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.Icon
          return (
            <Card key={s.label} className="glass card-accent">
              <CardContent className="p-4 flex items-center gap-3">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: `${s.color}1a`, border: `1px solid ${s.color}33` }}
                >
                  <Icon className="h-4 w-4" style={{ color: s.color }} />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-bold text-foreground leading-tight truncate">
                    {s.value}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Achievements Grid */}
      <motion.div
        variants={achievementsGridContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
      >
        {achievements.map((ach) => (
          <AchievementCard key={ach.id} ach={ach} />
        ))}
      </motion.div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────
export default function DashboardPage() {
  const { setCurrentPage } = useAppStore()
  const {
    securityScore,
    learningProgress,
    completedLessons,
    totalLessons,
    passwordHealth,
    quizScore,
    todayTip,
    weeklyProgress,
    threatCategories,
    recentActivity,
    recommendedArticles,
  } = dashboardData

  const categoryColors = {
    Phishing: '#EF4444',
    Network: '#3B82F6',
    Ransomware: '#00E5FF',
    Mobile: '#F59E0B',
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto max-w-7xl space-y-8 p-4 md:p-6 pt-24"
    >
      {/* ─── Dashboard Header ──────────────────────────────── */}
      <motion.div variants={itemVariants} className="flex flex-col items-center gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border-cyan/20 text-cyan text-xs font-medium mb-3">
            <Shield className="h-3.5 w-3.5" />
            Security Posture Overview
          </div>
          <h1 className="text-3xl font-bold md:text-4xl tracking-tight">
            <span className="gradient-text">Security Dashboard</span>
          </h1>
          <p className="mt-2 text-muted-foreground max-w-xl">Monitor your cybersecurity posture and track your learning journey</p>
        </div>
        <div className="card-glow-cyan flex flex-col items-center gap-2 rounded-xl border border-cyan/10 p-4">
          <CircularGauge value={securityScore} />
          <span className="text-sm font-medium text-muted-foreground">Overall Security Score</span>
        </div>
      </motion.div>

      {/* ─── Stat Cards ────────────────────────────────────── */}
      <motion.div variants={itemVariants} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Learning Progress */}
        <Card className="card-shine card-lift glass border-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan/10">
                  <TrendingUp className="h-5 w-5 text-cyan" />
                </div>
                <span className="badge-cyber">Learning</span>
              </div>
              <span className="text-lg font-bold text-cyan">{learningProgress}%</span>
            </div>
            <Progress value={learningProgress} className="mt-3 h-2" />
            <p className="mt-2 text-xs text-muted-foreground">Keep up the great work!</p>
          </CardContent>
        </Card>

        {/* Completed Lessons */}
        <Card className="card-shine card-lift glass border-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyber-purple/10">
                  <BookOpen className="h-5 w-5 text-cyber-purple" />
                </div>
                <span className="badge-cyber">Lessons</span>
              </div>
              <span className="text-lg font-bold text-cyber-purple">
                {completedLessons}/{totalLessons}
              </span>
            </div>
            <Progress value={(completedLessons / totalLessons) * 100} className="mt-3 h-2" />
            <p className="mt-2 text-xs text-muted-foreground">{totalLessons - completedLessons} lessons remaining</p>
          </CardContent>
        </Card>

        {/* Password Health */}
        <Card className="card-shine card-lift glass border-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyber-green/10">
                  <Lock className="h-5 w-5 text-cyber-green" />
                </div>
                <span className="badge-cyber">Password</span>
              </div>
              <span className={`text-lg font-bold ${passwordHealth >= 80 ? 'text-cyber-green' : passwordHealth >= 50 ? 'text-cyber-amber' : 'text-cyber-red'}`}>
                {passwordHealth}%
              </span>
            </div>
            <Progress value={passwordHealth} className="mt-3 h-2" />
            <p className="mt-2 text-xs text-muted-foreground">
              {passwordHealth >= 80 ? 'Strong password practices' : passwordHealth >= 50 ? 'Room for improvement' : 'Needs attention'}
            </p>
          </CardContent>
        </Card>

        {/* Quiz Score */}
        <Card className="card-shine card-lift glass border-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyber-amber/10">
                  <Target className="h-5 w-5 text-cyber-amber" />
                </div>
                <span className="badge-cyber">Quiz</span>
              </div>
              <span className={`text-lg font-bold ${quizScore >= 80 ? 'text-cyber-green' : quizScore >= 50 ? 'text-cyber-amber' : 'text-cyber-red'}`}>
                {quizScore}%
              </span>
            </div>
            <Progress value={quizScore} className="mt-3 h-2" />
            <p className="mt-2 text-xs text-muted-foreground">
              {quizScore >= 80 ? 'Excellent performance!' : quizScore >= 50 ? 'Good, keep practicing' : 'More study needed'}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── Today's Tip ───────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card className="glass border-0 glow-cyan">
          <CardContent className="flex items-start gap-4 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyber-amber/20">
              <Lightbulb className="h-5 w-5 text-cyber-amber" />
            </div>
            <div>
              <h3 className="mb-1 text-sm font-semibold text-cyber-amber">Today&apos;s Security Tip</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{todayTip}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── Achievements ──────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <AchievementsPanel />
      </motion.div>

      {/* ─── Charts Row ────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weekly Learning Chart */}
        <motion.div variants={itemVariants}>
          <Card className="glass border-0">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="h-5 w-5 text-cyan" />
                Weekly Learning Activity
              </CardTitle>
              <p className="text-xs text-muted-foreground">Lessons and quizzes completed over the past week</p>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyProgress} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 229, 255, 0.08)" />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(0, 229, 255, 0.05)' }} />
                    <Bar dataKey="lessons" name="Lessons" fill="#00E5FF" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="quizzes" name="Quizzes" fill="#8B5CF6" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex items-center justify-center gap-6 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-cyan" />
                  Lessons
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-cyber-purple" />
                  Quizzes
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Threat Categories Chart */}
        <motion.div variants={itemVariants}>
          <Card className="glass border-0">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="h-5 w-5 text-cyber-red" />
                Threat Categories
              </CardTitle>
              <p className="text-xs text-muted-foreground">Distribution of tracked threat types</p>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={threatCategories}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      nameKey="name"
                      stroke="none"
                    >
                      {threatCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.[0]) return null
                        const data = payload[0].payload
                        return (
                          <div className="glass-strong rounded-lg p-3 text-sm">
                            <p className="font-medium" style={{ color: data.color }}>
                              {data.name}: {data.value}%
                            </p>
                          </div>
                        )
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
                {threatCategories.map((cat) => (
                  <div key={cat.name} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="text-muted-foreground">{cat.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ─── Bottom Row ────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <motion.div variants={itemVariants}>
          <Card className="glass border-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5 text-cyan" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-80 space-y-1 overflow-y-auto pr-1 scrollbar-cyber">
                {recentActivity.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <Clock className="h-8 w-8 text-muted-foreground/40 mb-2" />
                    <p className="text-sm text-muted-foreground">No recent activity yet.</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">Start a lesson or scan a URL to see it here.</p>
                  </div>
                ) : (
                  recentActivity.map((activity, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-white/5"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800">
                      <ActivityIcon type={activity.type} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </motion.div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recommended Articles */}
        <motion.div variants={itemVariants}>
          <Card className="glass border-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="h-5 w-5 text-cyber-purple" />
                Recommended Reading
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recommendedArticles.map((article, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="group flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-white/5"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyber-purple/10 text-cyber-purple">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug">{article.title}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className="text-[10px]"
                          style={{
                            backgroundColor: `${categoryColors[article.category as keyof typeof categoryColors] || '#8B5CF6'}20`,
                            color: categoryColors[article.category as keyof typeof categoryColors] || '#8B5CF6',
                            borderColor: 'transparent',
                          }}
                        >
                          {article.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{article.readTime} read</span>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-cyan" />
                  </motion.div>
                ))}
              </div>
              <Button
                variant="ghost"
                className="mt-4 w-full text-cyan hover:bg-cyan/10 hover:text-cyan"
                onClick={() => setCurrentPage('learn')}
              >
                Browse All Articles
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ─── R3-D: Achievements Section ───────────────────── */}
      <motion.div variants={itemVariants}>
        <AchievementsSection />
      </motion.div>
    </motion.div>
  )
}
