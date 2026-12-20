import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Award,
  Brain,
  Lock,
  Eye,
  Trophy,
  Star,
  Target,
  Flame,
  Zap,
  BookOpen,
  type LucideIcon,
} from 'lucide-react'

export interface Achievement {
  id: string
  title: string
  description: string
  icon: LucideIcon
  color: string // tailwind text color e.g. 'text-cyan'
  glow: string // box-shadow color class
  category: 'learning' | 'security' | 'engagement' | 'mastery'
  points: number
}

export const achievements: Achievement[] = [
  {
    id: 'first-steps',
    title: 'First Steps',
    description: 'Visit the platform for the first time',
    icon: Shield,
    color: 'text-cyan',
    glow: 'glow-cyan',
    category: 'engagement',
    points: 10,
  },
  {
    id: 'quiz-novice',
    title: 'Quiz Novice',
    description: 'Complete your first cybersecurity quiz',
    icon: Brain,
    color: 'text-cyber-purple',
    glow: 'glow-purple',
    category: 'learning',
    points: 20,
  },
  {
    id: 'quiz-master',
    title: 'Quiz Master',
    description: 'Score 80% or higher on the cybersecurity quiz',
    icon: Trophy,
    color: 'text-amber-400',
    glow: 'glow-cyan',
    category: 'mastery',
    points: 50,
  },
  {
    id: 'perfect-score',
    title: 'Perfect Score',
    description: 'Answer all quiz questions correctly',
    icon: Star,
    color: 'text-amber-400',
    glow: 'glow-cyan',
    category: 'mastery',
    points: 100,
  },
  {
    id: 'password-pro',
    title: 'Password Pro',
    description: 'Generate a strong password using the Password Checker',
    icon: Lock,
    color: 'text-cyber-green',
    glow: 'glow-green',
    category: 'security',
    points: 25,
  },
  {
    id: 'phishing-detective',
    title: 'Phishing Detective',
    description: 'Analyze a suspicious email with the Phishing Detector',
    icon: Eye,
    color: 'text-cyan',
    glow: 'glow-cyan',
    category: 'security',
    points: 25,
  },
  {
    id: 'security-scholar',
    title: 'Security Scholar',
    description: 'Read 3 cybersecurity learning topics',
    icon: BookOpen,
    color: 'text-cyber-purple',
    glow: 'glow-purple',
    category: 'learning',
    points: 30,
  },
  {
    id: 'checklist-champion',
    title: 'Checklist Champion',
    description: 'Complete 5 items on the Security Checklist',
    icon: ShieldCheck,
    color: 'text-cyber-green',
    glow: 'glow-green',
    category: 'security',
    points: 40,
  },
  {
    id: 'checklist-master',
    title: 'Checklist Master',
    description: 'Complete all 8 items on the Security Checklist',
    icon: Target,
    color: 'text-amber-400',
    glow: 'glow-cyan',
    category: 'security',
    points: 80,
  },
  {
    id: 'tools-explorer',
    title: 'Tools Explorer',
    description: 'Use the Security Toolkit page',
    icon: Zap,
    color: 'text-cyan',
    glow: 'glow-cyan',
    category: 'engagement',
    points: 15,
  },
  {
    id: 'threat-analyst',
    title: 'Threat Analyst',
    description: 'Try the Breach Checker tool',
    icon: ShieldAlert,
    color: 'text-cyber-red',
    glow: 'glow-red',
    category: 'security',
    points: 20,
  },
  {
    id: 'ai-explorer',
    title: 'AI Explorer',
    description: 'Ask the AI Security Assistant a question',
    icon: Flame,
    color: 'text-cyan',
    glow: 'glow-cyan',
    category: 'engagement',
    points: 15,
  },
]

export function getAchievementById(id: string): Achievement | undefined {
  return achievements.find((a) => a.id === id)
}

export function getTotalPoints(): number {
  return achievements.reduce((sum, a) => sum + a.points, 0)
}
