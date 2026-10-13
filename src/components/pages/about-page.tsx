'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Shield,
  CheckCircle2,
  Eye,
  Lock,
  Brain,
  Search,
  LayoutDashboard,
  MessageSquare,
  GraduationCap,
  Zap,
  Globe,
  Users,
  AlertTriangle,
  Github,
  ArrowRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

// ─── Animated Counter ────────────────────────────────────────
function AnimatedCounter({ value, suffix = '', prefix = '' }: { value: number; suffix?: string; prefix?: string }) {
  const [count, setCount] = useState(0)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (hasAnimated.current) return
    hasAnimated.current = true
    const duration = 2000
    const startTime = Date.now()
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * value))
      if (progress >= 1) {
        clearInterval(timer)
        setCount(value)
      }
    }, 16)
    return () => clearInterval(timer)
  }, [value])

  return (
    <span className="gradient-text font-bold">
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  )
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

// ─── Data ────────────────────────────────────────────────────
const objectives = [
  'Educate users about cybersecurity threats',
  'Provide interactive security tools',
  'Build safer online habits',
  'Make security accessible to everyone',
  'Foster a security-first mindset',
  'Empower individuals to protect their digital lives',
]

const platformFeatures = [
  {
    icon: Search,
    title: 'Phishing Detector',
    description: 'AI-powered analysis of emails and URLs to identify potential phishing attempts with detailed risk assessment and actionable recommendations.',
    color: '#EF4444',
  },
  {
    icon: Lock,
    title: 'Password Strength Checker',
    description: 'Real-time password analysis with entropy calculation, crack time estimation, and personalized improvement suggestions.',
    color: '#00E5FF',
  },
  {
    icon: Brain,
    title: 'Cyber Quiz',
    description: 'Interactive cybersecurity quizzes with multiple difficulty levels, instant feedback, and comprehensive explanations for each answer.',
    color: '#8B5CF6',
  },
  {
    icon: LayoutDashboard,
    title: 'Security Dashboard',
    description: 'Comprehensive overview of your security posture with learning progress tracking, personalized recommendations, and threat insights.',
    color: '#22C55E',
  },
  {
    icon: MessageSquare,
    title: 'AI Security Assistant',
    description: 'Intelligent chatbot that answers your cybersecurity questions 24/7 with detailed explanations and practical guidance.',
    color: '#06B6D4',
  },
  {
    icon: GraduationCap,
    title: 'Learning Hub',
    description: 'Curated educational content covering 10 essential cybersecurity topics with practical tips, real-world examples, and strategies.',
    color: '#F59E0B',
  },
]

const cyberStats = [
  {
    value: 10,
    suffix: 'T',
    prefix: '$',
    label: 'Cybercrime will cost $10.5 trillion annually by 2025',
  },
  {
    value: 95,
    suffix: '%',
    label: 'Of cybersecurity breaches are caused by human error',
  },
  {
    value: 39,
    suffix: 's',
    label: 'A cyber attack occurs every 39 seconds',
  },
  {
    value: 43,
    suffix: '%',
    label: 'Of attacks target small businesses',
  },
]

const techBadges = [
  { name: 'Next.js', color: '#00E5FF' },
  { name: 'TypeScript', color: '#3B82F6' },
  { name: 'Tailwind CSS', color: '#06B6D4' },
  { name: 'Framer Motion', color: '#8B5CF6' },
  { name: 'Recharts', color: '#22C55E' },
  { name: 'shadcn/ui', color: '#F59E0B' },
]

// ─── Main Component ──────────────────────────────────────────
export default function AboutPage() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto max-w-6xl space-y-16 p-4 md:p-6 pt-24"
    >
      {/* ─── Hero Section ───────────────────────────────────── */}
      <motion.section variants={itemVariants} className="py-8 text-center md:py-16">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mb-6 inline-flex items-center justify-center"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-cyan/10 glow-cyan">
            <Shield className="h-10 w-10 text-cyan" />
          </div>
        </motion.div>
        <h1 className="text-4xl font-bold md:text-5xl lg:text-6xl tracking-tight">
          <span className="gradient-text">About ThreatZero</span>
        </h1>
        <p className="mt-4 text-xl text-muted-foreground md:text-2xl">
          Protect. Detect. <span className="text-cyan font-semibold">Stay Secure.</span>
        </p>
        <div className="neon-line mx-auto mt-8 max-w-xs" />
      </motion.section>

      {/* ─── Mission & Vision ───────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-2">
        <motion.section variants={itemVariants}>
          <Card className="glass h-full border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Eye className="h-6 w-6 text-cyan" />
                <span className="gradient-text">Our Mission</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed text-muted-foreground">
                At ThreatZero, our mission is to democratize cybersecurity education and make digital
                safety accessible to everyone. We believe that every individual — regardless of
                technical expertise — deserves the knowledge and tools to protect themselves in the
                digital world. Through interactive learning, AI-powered tools, and practical
                guidance, we empower users to recognize threats, build secure habits, and navigate
                the online world with confidence.
              </p>
            </CardContent>
          </Card>
        </motion.section>

        <motion.section variants={itemVariants}>
          <Card className="glass h-full border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Globe className="h-6 w-6 text-cyber-purple" />
                <span className="gradient-text">Our Vision</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed text-muted-foreground">
                We envision a safer digital world where cybersecurity awareness is universal — not a
                luxury reserved for experts. A world where every click is informed, every password
                is strong, and every individual can recognize and resist cyber threats before they
                cause harm. Through continuous innovation and accessible education, ThreatZero
                strives to bridge the cybersecurity knowledge gap and create a more resilient digital
                society for generations to come.
              </p>
            </CardContent>
          </Card>
        </motion.section>
      </div>

      {/* ─── Objectives ─────────────────────────────────────── */}
      <motion.section variants={itemVariants}>
        <Card className="glass border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Zap className="h-6 w-6 text-cyber-amber" />
              <span className="gradient-text">Our Objectives</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {objectives.map((objective, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 rounded-lg bg-cyan/5 p-3"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-cyber-green" />
                  <span className="text-sm">{objective}</span>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.section>

      {/* ─── Platform Features ──────────────────────────────── */}
      <motion.section variants={itemVariants}>
        <h2 className="mb-6 text-center text-2xl font-bold md:text-3xl">
          <span className="gradient-text">Platform Features</span>
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {platformFeatures.map((feature, index) => {
            const IconComponent = feature.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
              >
                <Card className="glass h-full border-0 transition-all duration-300 hover:scale-[1.02]">
                  <CardContent className="p-5">
                    <div
                      className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${feature.color}15` }}
                    >
                      <IconComponent className="h-5 w-5" style={{ color: feature.color }} />
                    </div>
                    <h3 className="mb-2 font-semibold">{feature.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </motion.section>

      {/* ─── Why Cybersecurity Matters ──────────────────────── */}
      <motion.section variants={itemVariants}>
        <Card className="glass border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <AlertTriangle className="h-6 w-6 text-cyber-red" />
              <span className="gradient-text">Why Cybersecurity Matters</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 sm:grid-cols-2">
              {cyberStats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.12 }}
                  className="rounded-xl bg-slate-800/50 p-5 text-center"
                >
                  <div className="mb-2 text-3xl font-bold md:text-4xl">
                    <AnimatedCounter
                      value={stat.value}
                      suffix={stat.suffix}
                      prefix={stat.prefix}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.section>

      {/* ─── Developer Information ──────────────────────────── */}
      <motion.section variants={itemVariants}>
        <Card className="glass border-0 glow-cyan">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Users className="h-6 w-6 text-cyan" />
              <span className="gradient-text">Developer Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-semibold">ThreatZero Team</h3>
                  <p className="text-sm text-muted-foreground">Cybersecurity Internship Project</p>
                </div>
                <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                  ThreatZero was developed as part of a cybersecurity internship initiative to
                  create an accessible, interactive platform that teaches essential security
                  concepts. Our team is passionate about making cybersecurity education available
                  to everyone, from students to professionals.
                </p>
                <div className="flex flex-wrap gap-2">
                  {techBadges.map((badge) => (
                    <Badge
                      key={badge.name}
                      variant="secondary"
                      className="border-0 text-xs"
                      style={{
                        backgroundColor: `${badge.color}15`,
                        color: badge.color,
                      }}
                    >
                      {badge.name}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="border-cyan/20 bg-cyan/5 text-cyan hover:bg-cyan/15 hover:text-cyan"
                  asChild
                >
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github className="mr-2 h-4 w-4" />
                    View on GitHub
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.section>
    </motion.div>
  )
}
