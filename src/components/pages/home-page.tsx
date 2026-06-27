'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import {
  Shield,
  Search,
  Lock,
  Brain,
  LayoutDashboard,
  MessageSquare,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Wrench,
  BarChart3,
  Star,
  Zap,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Terminal,
  ChevronRight,
  Lightbulb,
} from 'lucide-react'
import { useAppStore, type PageId } from '@/store/app-store'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { features, statistics, testimonials, securityTips } from '@/data/content'

// ─── Icon Mapping ───────────────────────────────────────────
const iconMap: Record<string, React.ElementType> = {
  Search,
  Lock,
  Brain,
  LayoutDashboard,
  MessageSquare,
  GraduationCap,
}

// ─── Animated Counter (Fixed: triggers immediately on mount) ───
function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (!isInView || hasAnimated.current) return
    hasAnimated.current = true

    const duration = 2000
    const startTime = Date.now()

    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(eased * value)

      setCount(current)

      if (progress >= 1) {
        clearInterval(timer)
        setCount(value)
      }
    }, 16)

    return () => clearInterval(timer)
  }, [isInView, value])

  return (
    <span ref={ref} className="tabular-nums">
      {count.toLocaleString()}{suffix}
    </span>
  )
}

// ─── Star Rating ────────────────────────────────────────────
function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < rating ? 'fill-cyber-amber text-cyber-amber' : 'text-muted-foreground/30'}`}
        />
      ))}
    </div>
  )
}

// ─── Typing Animation Text ──────────────────────────────────
function TypingText({ texts, interval = 3000 }: { texts: string[]; interval?: number }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [phase, setPhase] = useState<'typing' | 'waiting' | 'deleting'>('typing')

  useEffect(() => {
    const currentFullText = texts[currentIndex]
    let timeout: ReturnType<typeof setTimeout>

    if (phase === 'typing') {
      if (displayText.length < currentFullText.length) {
        timeout = setTimeout(() => {
          setDisplayText(currentFullText.slice(0, displayText.length + 1))
        }, 50)
      } else {
        timeout = setTimeout(() => setPhase('deleting'), interval)
      }
    } else if (phase === 'deleting') {
      if (displayText.length > 0) {
        timeout = setTimeout(() => {
          setDisplayText(displayText.slice(0, -1))
        }, 30)
      } else {
        timeout = setTimeout(() => {
          setCurrentIndex((prev) => (prev + 1) % texts.length)
          setPhase('typing')
        }, 0)
      }
    }

    return () => clearTimeout(timeout)
  }, [displayText, phase, currentIndex, texts, interval])

  return (
    <span className="text-cyan">
      {displayText}
      <span className="animate-pulse">|</span>
    </span>
  )
}

// ─── Threat Alert Banner ────────────────────────────────────
function ThreatAlertBanner() {
  const alerts = [
    { icon: AlertTriangle, text: 'ALERT: New phishing campaign targeting banking customers detected', color: '#EF4444' },
    { icon: Shield, text: 'UPDATE: Critical security patch released for Chrome browser — update now', color: '#F59E0B' },
    { icon: Eye, text: 'WARNING: Ransomware attacks on healthcare sector increased 94% this quarter', color: '#EF4444' },
  ]
  const [currentAlert, setCurrentAlert] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentAlert((prev) => (prev + 1) % alerts.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [alerts.length])

  const alert = alerts[currentAlert]
  const AlertIcon = alert.icon

  return (
    <motion.div
      className="relative overflow-hidden border-b"
      style={{ borderColor: `${alert.color}30` }}
    >
      <div
        className="flex items-center justify-center gap-2 py-2 px-4 text-xs sm:text-sm"
        style={{ backgroundColor: `${alert.color}08` }}
      >
        <AlertIcon className="h-3.5 w-3.5 shrink-0 animate-pulse" style={{ color: alert.color }} />
        <AnimatePresence mode="wait">
          <motion.span
            key={currentAlert}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-muted-foreground truncate"
          >
            {alert.text}
          </motion.span>
        </AnimatePresence>
        <Badge
          variant="outline"
          className="text-[10px] px-1.5 py-0 shrink-0"
          style={{ borderColor: `${alert.color}40`, color: alert.color }}
        >
          LIVE
        </Badge>
      </div>
    </motion.div>
  )
}

// ─── Security Tip Rotator ───────────────────────────────────
function SecurityTipBanner() {
  const [tipIndex, setTipIndex] = useState(0)
  const tip = securityTips[tipIndex]

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % securityTips.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="relative py-6 px-4 sm:px-6 lg:px-8 border-y border-cyan/5">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="flex items-center gap-3 glass rounded-xl px-5 py-3 border-cyan/10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="shrink-0 w-8 h-8 rounded-lg bg-cyber-amber/10 border border-cyber-amber/20 flex items-center justify-center">
            <Lightbulb className="h-4 w-4 text-cyber-amber" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-cyber-amber text-xs font-semibold uppercase tracking-wider">Security Tip</span>
            <AnimatePresence mode="wait">
              <motion.p
                key={tipIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="text-sm text-muted-foreground truncate"
              >
                {tip.tip}
              </motion.p>
            </AnimatePresence>
          </div>
          <Badge variant="outline" className="text-[10px] border-cyan/20 text-cyan shrink-0">
            {tip.category}
          </Badge>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Container Animation Variants ──────────────────────────
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
}

// ─── Hero Section ──────────────────────────────────────────
function HeroSection() {
  const { setCurrentPage } = useAppStore()

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      {/* Hero glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
        <div className="w-[800px] h-[600px] rounded-full bg-cyan/5 blur-[150px]" />
        <div className="absolute w-[400px] h-[400px] rounded-full bg-cyber-purple/5 blur-[120px] translate-x-32 translate-y-20" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-cyan/20 text-cyan text-sm font-medium mb-8"
          >
            <Shield className="h-4 w-4" />
            AI-Powered Cybersecurity Platform
          </motion.div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight mb-6"
        >
          <span>Stay One Step Ahead</span>
          <br className="hidden sm:block" />
          <span> of </span>
          <span className="gradient-text">Cyber Threats</span>
        </motion.h1>

        {/* Typing animation line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
          className="mb-6 font-mono text-sm sm:text-base"
        >
          <span className="text-muted-foreground mr-2">$</span>
          <TypingText texts={['Protect your digital identity', 'Detect phishing attacks instantly', 'Strengthen your passwords', 'Stay secure online']} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
          className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          ThreatZero is an AI-powered cybersecurity awareness platform that helps you identify threats,
          strengthen passwords, and build real-world security skills through interactive learning.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7, ease: 'easeOut' }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button
            onClick={() => setCurrentPage('learn')}
            size="lg"
            className="bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold px-8 py-6 text-base hover:shadow-lg hover:shadow-cyan/25 transition-all duration-300"
          >
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button
            onClick={() => setCurrentPage('about')}
            variant="outline"
            size="lg"
            className="border-cyan/30 text-cyan hover:bg-cyan/5 hover:border-cyan/50 px-8 py-6 text-base transition-all duration-300"
          >
            Learn More
          </Button>
        </motion.div>

        {/* Quick stats strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-sm"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
            <span className="text-muted-foreground"><span className="text-foreground font-semibold">50K+</span> Users Protected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyber-amber animate-pulse" />
            <span className="text-muted-foreground"><span className="text-foreground font-semibold">10</span> Learning Modules</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
            <span className="text-muted-foreground"><span className="text-foreground font-semibold">6</span> Security Tools</span>
          </div>
        </motion.div>

        {/* Floating Icons */}
        <div className="absolute inset-0 pointer-events-none hidden lg:block" aria-hidden="true">
          <motion.div
            className="absolute top-10 left-[10%] text-cyan/20"
            animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Shield className="h-12 w-12" />
          </motion.div>
          <motion.div
            className="absolute top-20 right-[12%] text-cyber-purple/20"
            animate={{ y: [0, 15, 0], rotate: [0, -5, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Lock className="h-10 w-10" />
          </motion.div>
          <motion.div
            className="absolute bottom-20 left-[15%] text-cyber-teal/20"
            animate={{ y: [0, -10, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Eye className="h-11 w-11" />
          </motion.div>
          <motion.div
            className="absolute bottom-10 right-[8%] text-cyber-green/20"
            animate={{ y: [0, 12, 0], rotate: [0, -8, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Zap className="h-9 w-9" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ─── Features Section ──────────────────────────────────────
function FeaturesSection() {
  const { setCurrentPage } = useAppStore()

  const featurePageMap: Record<string, PageId> = {
    'phishing-detector': 'phishing',
    'password-checker': 'password',
    'cyber-quiz': 'quiz',
    'security-dashboard': 'dashboard',
    'ai-assistant': 'assistant',
    'learn-hub': 'learn',
  }

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Powerful <span className="gradient-text">Security Tools</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-cyan to-cyber-purple mx-auto rounded-full mb-4" />
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Everything you need to understand, detect, and prevent cyber threats — all in one platform.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature) => {
            const IconComp = iconMap[feature.icon] || Shield
            return (
              <motion.div key={feature.id} variants={fadeUp}>
                <Card
                  onClick={() => setCurrentPage(featurePageMap[feature.id] || 'home')}
                  className="glass border-cyan/10 cursor-pointer group hover:border-cyan/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan/5 py-0 overflow-hidden"
                >
                  {/* Top gradient bar */}
                  <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${feature.color}, transparent)` }} />
                  <CardContent className="px-6 py-6">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg"
                      style={{ backgroundColor: `${feature.color}15`, border: `1px solid ${feature.color}30`, boxShadow: `0 0 0 0 ${feature.color}00`, }}
                    >
                      <IconComp className="h-6 w-6" style={{ color: feature.color }} />
                    </div>
                    <h3 className="text-foreground font-semibold text-lg mb-2 group-hover:text-cyan transition-colors duration-200">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {feature.description}
                    </p>
                    <div className="mt-4 flex items-center gap-1 text-sm font-medium transition-all duration-200 opacity-0 group-hover:opacity-100" style={{ color: feature.color }}>
                      Try it now <ArrowRight className="h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Statistics Section ─────────────────────────────────────
function StatisticsSection() {
  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8">
      {/* Background accent */}
      <div className="absolute inset-0 bg-gradient-to-b from-cyan/[0.02] via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            The Threat <span className="gradient-text">Landscape</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-cyan to-cyber-purple mx-auto rounded-full mb-4" />
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Understanding the scale of cybersecurity threats is the first step to protecting yourself.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {statistics.map((stat, index) => (
            <motion.div key={index} variants={fadeUp}>
              <Card className="glass border-cyan/10 text-center glow-cyan py-0 overflow-hidden hover:border-cyan/25 transition-all duration-300">
                {/* Top gradient line */}
                <div className="h-0.5 w-full bg-gradient-to-r from-cyan via-cyber-teal to-cyber-purple" />
                <CardContent className="px-6 py-6">
                  <div className="text-3xl sm:text-4xl font-bold text-cyan mb-2">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <h3 className="text-foreground font-semibold text-sm sm:text-base mb-1">
                    {stat.label}
                  </h3>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Why ThreatZero Section ─────────────────────────────────
function WhyThreatZeroSection() {
  const reasons = [
    {
      icon: GraduationCap,
      title: 'Interactive Learning',
      description: 'Engage with hands-on modules that make cybersecurity concepts stick. Our interactive approach ensures you remember and apply what you learn.',
      color: '#00E5FF',
    },
    {
      icon: Cpu,
      title: 'AI-Powered Analysis',
      description: 'Leverage cutting-edge AI to detect phishing attempts, analyze passwords, and get personalized security recommendations in real time.',
      color: '#8B5CF6',
    },
    {
      icon: Wrench,
      title: 'Real-World Tools',
      description: 'Access practical security tools used by professionals. From phishing detectors to password checkers, build skills that matter.',
      color: '#22C55E',
    },
    {
      icon: BarChart3,
      title: 'Progress Tracking',
      description: 'Monitor your learning journey with a comprehensive dashboard. Track quiz scores, completed modules, and security improvements over time.',
      color: '#F59E0B',
    },
  ]

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Why <span className="gradient-text">ThreatZero</span>?
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-cyan to-cyber-purple mx-auto rounded-full mb-4" />
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            We combine AI technology with interactive education to deliver a cybersecurity experience that actually works.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {reasons.map((reason, index) => (
            <motion.div key={index} variants={fadeUp}>
              <Card className="glass border-cyan/10 h-full group hover:border-cyan/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg py-0 overflow-hidden">
                <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${reason.color}, transparent)` }} />
                <CardContent className="px-6 py-6">
                  <div className="flex items-start gap-4">
                    <div
                      className="shrink-0 w-12 h-12 rounded-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                      style={{ backgroundColor: `${reason.color}15`, border: `1px solid ${reason.color}30` }}
                    >
                      <reason.icon className="h-6 w-6" style={{ color: reason.color }} />
                    </div>
                    <div>
                      <h3 className="text-foreground font-semibold text-lg mb-2 group-hover:text-cyan transition-colors duration-200">
                        {reason.title}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {reason.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Security Checklist Section ─────────────────────────────
function SecurityChecklistSection() {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({})
  const checklistItems = [
    { id: '2fa', label: 'Enable two-factor authentication on all accounts', category: 'Auth' },
    { id: 'password-mgr', label: 'Use a password manager for unique passwords', category: 'Password' },
    { id: 'updates', label: 'Keep OS and software updated', category: 'Software' },
    { id: 'vpn', label: 'Use a VPN on public WiFi', category: 'Network' },
    { id: 'backup', label: 'Set up regular data backups', category: 'Backup' },
    { id: 'phishing', label: 'Learn to identify phishing emails', category: 'Phishing' },
    { id: 'privacy', label: 'Review social media privacy settings', category: 'Privacy' },
    { id: 'antivirus', label: 'Install reputable antivirus software', category: 'Malware' },
  ]

  const toggleItem = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const completedCount = Object.values(checkedItems).filter(Boolean).length
  const percentage = Math.round((completedCount / checklistItems.length) * 100)

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Your Security <span className="gradient-text">Checklist</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-cyan to-cyber-purple mx-auto rounded-full mb-4" />
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Track your essential security habits. Check off the items you&apos;ve completed.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Card className="glass border-cyan/10 overflow-hidden">
            {/* Progress bar */}
            <div className="px-6 pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">Security Readiness</span>
                <span className="text-sm font-bold text-cyan">{percentage}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan to-cyber-teal"
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {completedCount} of {checklistItems.length} completed
                {percentage === 100 && ' — Excellent! 🎉'}
              </p>
            </div>

            {/* Checklist items */}
            <div className="p-6 space-y-2">
              {checklistItems.map((item) => (
                <motion.button
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                    checkedItems[item.id]
                      ? 'bg-cyber-green/5 border border-cyber-green/20'
                      : 'bg-slate-800/30 border border-transparent hover:border-cyan/10 hover:bg-slate-800/50'
                  }`}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-all duration-200 ${
                    checkedItems[item.id]
                      ? 'bg-cyber-green text-white'
                      : 'border border-muted-foreground/30'
                  }`}>
                    {checkedItems[item.id] && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </div>
                  <span className={`text-sm flex-1 transition-colors duration-200 ${
                    checkedItems[item.id] ? 'text-cyber-green line-through' : 'text-foreground'
                  }`}>
                    {item.label}
                  </span>
                  <Badge variant="outline" className="text-[10px] border-cyan/20 text-cyan shrink-0">
                    {item.category}
                  </Badge>
                </motion.button>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Testimonials Section ──────────────────────────────────
function TestimonialsSection() {
  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            What Our <span className="gradient-text">Users Say</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-cyan to-cyber-purple mx-auto rounded-full mb-4" />
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Join thousands of users who have strengthened their cybersecurity knowledge with ThreatZero.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {testimonials.map((testimonial) => (
            <motion.div key={testimonial.id} variants={fadeUp}>
              <Card className="glass border-cyan/10 h-full hover:border-cyan/20 transition-all duration-300 hover:-translate-y-0.5 py-0 overflow-hidden">
                <div className="h-0.5 w-full bg-gradient-to-r from-cyber-purple/50 via-cyan/50 to-transparent" />
                <CardContent className="px-6 py-6">
                  <StarRating rating={testimonial.rating} />
                  <p className="text-muted-foreground text-sm leading-relaxed my-4">
                    &ldquo;{testimonial.content}&rdquo;
                  </p>
                  <div className="flex items-center gap-3 mt-auto">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan/20 to-cyber-purple/20 border border-cyan/20 flex items-center justify-center text-cyan text-sm font-semibold">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <p className="text-foreground text-sm font-medium">{testimonial.name}</p>
                      <p className="text-muted-foreground text-xs">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── CTA Section ────────────────────────────────────────────
function CTASection() {
  const { setCurrentPage } = useAppStore()

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-2xl overflow-hidden"
        >
          {/* Background glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan/10 via-cyber-purple/5 to-transparent" />
          <div className="absolute inset-0 glass border border-cyan/20 rounded-2xl" />

          <div className="relative z-10 text-center py-16 px-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan/10 border border-cyan/20 text-cyan text-sm font-medium mb-6"
            >
              <ShieldCheck className="h-4 w-4" />
              Start Your Security Journey
            </motion.div>

            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Ready to Strengthen Your{' '}
              <span className="gradient-text">Cybersecurity</span>?
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-8">
              Join thousands of users who have taken control of their digital security.
              Start learning today — it&apos;s free.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                onClick={() => setCurrentPage('learn')}
                size="lg"
                className="bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold px-8 py-6 text-base hover:shadow-lg hover:shadow-cyan/25 transition-all duration-300"
              >
                Start Learning
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                onClick={() => setCurrentPage('phishing')}
                variant="outline"
                size="lg"
                className="border-cyan/30 text-cyan hover:bg-cyan/5 hover:border-cyan/50 px-8 py-6 text-base transition-all duration-300"
              >
                Try Phishing Detector
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Interactive Demo Preview ───────────────────────────────
function DemoPreviewSection() {
  const { setCurrentPage } = useAppStore()

  const demos = [
    {
      page: 'phishing' as PageId,
      icon: Search,
      title: 'Phishing Detector',
      description: 'Paste a suspicious email or URL to check if it\'s a phishing attempt',
      color: '#EF4444',
      preview: 'Analyze suspicious emails & URLs...',
    },
    {
      page: 'password' as PageId,
      icon: Lock,
      title: 'Password Checker',
      description: 'Test your password strength and get improvement suggestions',
      color: '#00E5FF',
      preview: 'Check password strength...',
    },
    {
      page: 'quiz' as PageId,
      icon: Brain,
      title: 'Cyber Quiz',
      description: 'Test your cybersecurity knowledge with interactive quizzes',
      color: '#8B5CF6',
      preview: 'Start your security quiz...',
    },
  ]

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Try Our <span className="gradient-text">Security Tools</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-cyan to-cyber-purple mx-auto rounded-full mb-4" />
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Get hands-on experience with our AI-powered security tools. Click any card to start.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {demos.map((demo) => (
            <motion.div key={demo.page} variants={fadeUp}>
              <Card
                onClick={() => setCurrentPage(demo.page)}
                className="glass border-cyan/10 cursor-pointer group hover:border-cyan/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan/5 py-0 overflow-hidden"
              >
                {/* Top accent bar */}
                <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${demo.color}, transparent)` }} />
                <CardContent className="px-6 py-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${demo.color}15`, border: `1px solid ${demo.color}30` }}
                    >
                      <demo.icon className="h-5 w-5" style={{ color: demo.color }} />
                    </div>
                    <h3 className="text-foreground font-semibold group-hover:text-cyan transition-colors duration-200">
                      {demo.title}
                    </h3>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                    {demo.description}
                  </p>
                  {/* Mini preview terminal */}
                  <div className="bg-slate-950/50 rounded-lg p-3 border border-cyan/5 font-mono text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="w-2 h-2 rounded-full bg-cyber-red/60" />
                      <div className="w-2 h-2 rounded-full bg-cyber-amber/60" />
                      <div className="w-2 h-2 rounded-full bg-cyber-green/60" />
                    </div>
                    <span className="text-cyan/60">$</span>{' '}
                    <span className="group-hover:text-cyan/80 transition-colors duration-300">
                      {demo.preview}
                    </span>
                    <span className="animate-pulse-glow text-cyan ml-0.5">▌</span>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-sm font-medium transition-all duration-200 opacity-0 group-hover:opacity-100" style={{ color: demo.color }}>
                    Launch tool <ArrowRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Home Page (Main Export) ────────────────────────────────
export function HomePage() {
  return (
    <main className="relative z-10">
      <ThreatAlertBanner />
      <HeroSection />
      <SecurityTipBanner />
      <FeaturesSection />
      <StatisticsSection />
      <SecurityChecklistSection />
      <WhyThreatZeroSection />
      <TestimonialsSection />
      <DemoPreviewSection />
      <CTASection />
    </main>
  )
}
