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
        <span className="text-4xl font-bold gradient-text">{animatedValue}</span>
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
      className="mx-auto max-w-7xl space-y-6 p-4 md:p-6 pt-24"
    >
      {/* ─── Dashboard Header ──────────────────────────────── */}
      <motion.div variants={itemVariants} className="flex flex-col items-center gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">
            <span className="gradient-text">Security Dashboard</span>
          </h1>
          <p className="mt-2 text-muted-foreground">Monitor your cybersecurity posture and track your learning journey</p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <CircularGauge value={securityScore} />
          <span className="text-sm font-medium text-muted-foreground">Overall Security Score</span>
        </div>
      </motion.div>

      {/* ─── Stat Cards ────────────────────────────────────── */}
      <motion.div variants={itemVariants} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Learning Progress */}
        <Card className="glass border-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan/10">
                  <TrendingUp className="h-5 w-5 text-cyan" />
                </div>
                <span className="text-sm text-muted-foreground">Learning</span>
              </div>
              <span className="text-lg font-bold text-cyan">{learningProgress}%</span>
            </div>
            <Progress value={learningProgress} className="mt-3 h-2" />
            <p className="mt-2 text-xs text-muted-foreground">Keep up the great work!</p>
          </CardContent>
        </Card>

        {/* Completed Lessons */}
        <Card className="glass border-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyber-purple/10">
                  <BookOpen className="h-5 w-5 text-cyber-purple" />
                </div>
                <span className="text-sm text-muted-foreground">Lessons</span>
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
        <Card className="glass border-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyber-green/10">
                  <Lock className="h-5 w-5 text-cyber-green" />
                </div>
                <span className="text-sm text-muted-foreground">Password Health</span>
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
        <Card className="glass border-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyber-amber/10">
                  <Target className="h-5 w-5 text-cyber-amber" />
                </div>
                <span className="text-sm text-muted-foreground">Quiz Score</span>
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
              <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
                {recentActivity.map((activity, index) => (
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
                ))}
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
    </motion.div>
  )
}
