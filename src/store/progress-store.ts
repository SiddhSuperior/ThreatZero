import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// ─── Types ──────────────────────────────────────────────────
export type AchievementCategory = 'quiz' | 'tools' | 'learning' | 'security' | 'streak'
export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum'

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string // lucide icon name as string, e.g. 'GraduationCap'
  earnedAt: number | null // timestamp (ms), null if not earned
  category: AchievementCategory
  tier: AchievementTier
}

export interface QuizResult {
  id: string
  date: number
  score: number // percentage 0-100
  correctAnswers: number
  totalQuestions: number
  category: string
}

interface ProgressState {
  // Quiz history
  quizResults: QuizResult[]
  addQuizResult: (result: Omit<QuizResult, 'id' | 'date'>) => void

  // Security checklist (from home page)
  checklistCompleted: Record<string, boolean>
  setChecklistItem: (id: string, done: boolean) => void
  resetChecklist: () => void

  // Tool usage tracking
  toolUsage: Record<string, number> // toolId -> count
  incrementToolUsage: (toolId: string) => void

  // Achievements
  achievements: Achievement[]
  unlockAchievement: (id: string) => void
  isAchievementUnlocked: (id: string) => boolean

  // Streak
  lastVisitDate: string // YYYY-MM-DD
  currentStreak: number
  longestStreak: number
  totalVisits: number
  updateStreak: () => void

  // Stats (derived but stored)
  totalQuizzesTaken: number
  bestQuizScore: number
  totalToolsUsed: number

  // Bulk reset — wipes all progress data and re-locks achievements
  resetAllProgress: () => void
}

// ─── Initial Achievements ───────────────────────────────────
const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-quiz',
    title: 'First Steps',
    description: 'Complete your first quiz',
    icon: 'GraduationCap',
    earnedAt: null,
    category: 'quiz',
    tier: 'bronze',
  },
  {
    id: 'quiz-perfect',
    title: 'Perfect Score',
    description: 'Get 100% on a quiz',
    icon: 'Award',
    earnedAt: null,
    category: 'quiz',
    tier: 'gold',
  },
  {
    id: 'quiz-master',
    title: 'Quiz Master',
    description: 'Complete 5 quizzes',
    icon: 'Crown',
    earnedAt: null,
    category: 'quiz',
    tier: 'platinum',
  },
  {
    id: 'quiz-expert',
    title: 'Quiz Expert',
    description: 'Score 80%+ on a quiz',
    icon: 'Star',
    earnedAt: null,
    category: 'quiz',
    tier: 'silver',
  },
  {
    id: 'first-tool',
    title: 'Tool Explorer',
    description: 'Use any security tool',
    icon: 'Wrench',
    earnedAt: null,
    category: 'tools',
    tier: 'bronze',
  },
  {
    id: 'tool-master',
    title: 'Tool Master',
    description: 'Use all 4 security tools',
    icon: 'Settings',
    earnedAt: null,
    category: 'tools',
    tier: 'gold',
  },
  {
    id: 'checklist-starter',
    title: 'Security Starter',
    description: 'Complete 2 checklist items',
    icon: 'CheckCircle',
    earnedAt: null,
    category: 'security',
    tier: 'bronze',
  },
  {
    id: 'checklist-pro',
    title: 'Security Pro',
    description: 'Complete 5 checklist items',
    icon: 'ShieldCheck',
    earnedAt: null,
    category: 'security',
    tier: 'silver',
  },
  {
    id: 'checklist-complete',
    title: 'Security Champion',
    description: 'Complete all 8 checklist items',
    icon: 'Trophy',
    earnedAt: null,
    category: 'security',
    tier: 'platinum',
  },
  {
    id: 'streak-3',
    title: 'On Fire',
    description: '3-day streak',
    icon: 'Flame',
    earnedAt: null,
    category: 'streak',
    tier: 'silver',
  },
  {
    id: 'streak-7',
    title: 'Dedicated',
    description: '7-day streak',
    icon: 'Zap',
    earnedAt: null,
    category: 'streak',
    tier: 'gold',
  },
  {
    id: 'returning-user',
    title: 'Welcome Back',
    description: 'Visit 5 times',
    icon: 'Heart',
    earnedAt: null,
    category: 'streak',
    tier: 'bronze',
  },
]

// ─── Helpers ────────────────────────────────────────────────
function todayString(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function yesterdayString(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

// ─── Store ──────────────────────────────────────────────────
export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      // Quiz history
      quizResults: [],
      addQuizResult: (result) => {
        const entry: QuizResult = {
          id: generateId(),
          date: Date.now(),
          ...result,
        }
        set((state) => ({
          quizResults: [...state.quizResults, entry],
          totalQuizzesTaken: state.totalQuizzesTaken + 1,
          bestQuizScore: Math.max(state.bestQuizScore, result.score),
        }))
      },

      // Security checklist
      checklistCompleted: {},
      setChecklistItem: (id, done) => {
        set((state) => ({
          checklistCompleted: { ...state.checklistCompleted, [id]: done },
        }))
      },
      resetChecklist: () => set({ checklistCompleted: {} }),

      // Tool usage tracking
      toolUsage: {},
      incrementToolUsage: (toolId) => {
        set((state) => {
          const nextCount = (state.toolUsage[toolId] ?? 0) + 1
          return {
            toolUsage: { ...state.toolUsage, [toolId]: nextCount },
            totalToolsUsed: state.totalToolsUsed + 1,
          }
        })
      },

      // Achievements
      achievements: INITIAL_ACHIEVEMENTS,
      unlockAchievement: (id) => {
        const now = Date.now()
        set((state) => {
          const existing = state.achievements.find((a) => a.id === id)
          if (!existing || existing.earnedAt !== null) return state
          return {
            achievements: state.achievements.map((a) =>
              a.id === id ? { ...a, earnedAt: now } : a
            ),
          }
        })
      },
      isAchievementUnlocked: (id) => {
        const ach = get().achievements.find((a) => a.id === id)
        return !!ach && ach.earnedAt !== null
      },

      // Streak
      lastVisitDate: '',
      currentStreak: 0,
      longestStreak: 0,
      totalVisits: 0,
      updateStreak: () => {
        const state = get()
        const today = todayString()

        // Already counted today — no-op
        if (state.lastVisitDate === today) return

        const yesterday = yesterdayString()
        const nextStreak =
          state.lastVisitDate === yesterday ? state.currentStreak + 1 : 1
        const nextVisits = state.totalVisits + 1
        const nextLongest = Math.max(state.longestStreak, nextStreak)

        // Auto-unlock streak achievements
        const unlocks: string[] = []
        if (nextStreak >= 3) unlocks.push('streak-3')
        if (nextStreak >= 7) unlocks.push('streak-7')
        if (nextVisits >= 5) unlocks.push('returning-user')

        const now = Date.now()
        const nextAchievements = state.achievements.map((a) => {
          if (a.earnedAt !== null) return a
          if (unlocks.includes(a.id)) return { ...a, earnedAt: now }
          return a
        })

        set({
          lastVisitDate: today,
          currentStreak: nextStreak,
          longestStreak: nextLongest,
          totalVisits: nextVisits,
          achievements: nextAchievements,
        })
      },

      // Stats
      totalQuizzesTaken: 0,
      bestQuizScore: 0,
      totalToolsUsed: 0,

      // Bulk reset — wipes all progress data and re-locks achievements
      resetAllProgress: () => {
        set((state) => ({
          quizResults: [],
          checklistCompleted: {},
          toolUsage: {},
          achievements: state.achievements.map((a) => ({ ...a, earnedAt: null })),
          lastVisitDate: '',
          currentStreak: 0,
          longestStreak: 0,
          totalVisits: 0,
          totalQuizzesTaken: 0,
          bestQuizScore: 0,
          totalToolsUsed: 0,
        }))
      },
    }),
    {
      name: 'threatzero-progress',
      storage: createJSONStorage(() => localStorage),
      // Only persist data fields, not methods
      partialize: (state) => ({
        quizResults: state.quizResults,
        checklistCompleted: state.checklistCompleted,
        toolUsage: state.toolUsage,
        achievements: state.achievements,
        lastVisitDate: state.lastVisitDate,
        currentStreak: state.currentStreak,
        longestStreak: state.longestStreak,
        totalVisits: state.totalVisits,
        totalQuizzesTaken: state.totalQuizzesTaken,
        bestQuizScore: state.bestQuizScore,
        totalToolsUsed: state.totalToolsUsed,
      }),
    }
  )
)
