'use client'

import * as React from 'react'
import { achievements as allAchievements } from '@/data/achievements'

const STORAGE_KEY = 'threatzero:progress'

export interface UserProgress {
  unlockedAchievements: string[]
  quizHighScore: number
  quizAttempts: number
  quizPerfectCount: number
  topicsRead: string[]
  checklistCompleted: string[]
  toolsUsed: string[]
  totalPoints: number
  lastVisit: string | null
  visitCount: number
}

const defaultProgress: UserProgress = {
  unlockedAchievements: [],
  quizHighScore: 0,
  quizAttempts: 0,
  quizPerfectCount: 0,
  topicsRead: [],
  checklistCompleted: [],
  toolsUsed: [],
  totalPoints: 0,
  lastVisit: null,
  visitCount: 0,
}

function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return defaultProgress
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProgress
    const parsed = JSON.parse(raw) as Partial<UserProgress>
    return { ...defaultProgress, ...parsed }
  } catch {
    return defaultProgress
  }
}

function saveProgress(progress: UserProgress) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // ignore quota errors
  }
}

export function useUserProgress() {
  const [progress, setProgress] = React.useState<UserProgress>(defaultProgress)
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    const loaded = loadProgress()
    // First-visit achievement + visit tracking
    const isFirstVisit = loaded.visitCount === 0
    const next: UserProgress = {
      ...loaded,
      visitCount: loaded.visitCount + 1,
      lastVisit: new Date().toISOString(),
      unlockedAchievements: isFirstVisit
        ? Array.from(new Set([...loaded.unlockedAchievements, 'first-steps']))
        : loaded.unlockedAchievements,
    }
    next.totalPoints = next.unlockedAchievements.reduce((sum, id) => {
      const a = allAchievements.find((x) => x.id === id)
      return sum + (a?.points || 0)
    }, 0)
    setProgress(next)
    saveProgress(next)
    setHydrated(true)
  }, [])

  const unlockAchievement = React.useCallback((id: string) => {
    setProgress((prev) => {
      if (prev.unlockedAchievements.includes(id)) return prev
      const ach = allAchievements.find((a) => a.id === id)
      if (!ach) return prev
      const next: UserProgress = {
        ...prev,
        unlockedAchievements: [...prev.unlockedAchievements, id],
        totalPoints: prev.totalPoints + ach.points,
      }
      saveProgress(next)
      return next
    })
  }, [])

  const recordQuizResult = React.useCallback(
    (score: number, total: number) => {
      setProgress((prev) => {
        const pct = total > 0 ? (score / total) * 100 : 0
        const next: UserProgress = {
          ...prev,
          quizAttempts: prev.quizAttempts + 1,
          quizHighScore: Math.max(prev.quizHighScore, score),
          quizPerfectCount:
            score === total ? prev.quizPerfectCount + 1 : prev.quizPerfectCount,
        }
        // Unlock achievements
        const unlocks = new Set(prev.unlockedAchievements)
        unlocks.add('quiz-novice')
        if (pct >= 80) unlocks.add('quiz-master')
        if (score === total) unlocks.add('perfect-score')
        next.unlockedAchievements = Array.from(unlocks)
        next.totalPoints = next.unlockedAchievements.reduce((sum, id) => {
          const a = allAchievements.find((x) => x.id === id)
          return sum + (a?.points || 0)
        }, 0)
        saveProgress(next)
        return next
      })
    },
    [],
  )

  const recordTopicRead = React.useCallback((topicId: string) => {
    setProgress((prev) => {
      if (prev.topicsRead.includes(topicId)) return prev
      const topicsRead = [...prev.topicsRead, topicId]
      const unlocks = new Set(prev.unlockedAchievements)
      if (topicsRead.length >= 3) unlocks.add('security-scholar')
      const next: UserProgress = {
        ...prev,
        topicsRead,
        unlockedAchievements: Array.from(unlocks),
      }
      next.totalPoints = next.unlockedAchievements.reduce((sum, id) => {
        const a = allAchievements.find((x) => x.id === id)
        return sum + (a?.points || 0)
      }, 0)
      saveProgress(next)
      return next
    })
  }, [])

  const toggleChecklistItem = React.useCallback((itemId: string) => {
    setProgress((prev) => {
      const isCompleted = prev.checklistCompleted.includes(itemId)
      const checklistCompleted = isCompleted
        ? prev.checklistCompleted.filter((x) => x !== itemId)
        : [...prev.checklistCompleted, itemId]
      const unlocks = new Set(prev.unlockedAchievements)
      if (checklistCompleted.length >= 5) unlocks.add('checklist-champion')
      if (checklistCompleted.length >= 8) unlocks.add('checklist-master')
      const next: UserProgress = {
        ...prev,
        checklistCompleted,
        unlockedAchievements: Array.from(unlocks),
      }
      next.totalPoints = next.unlockedAchievements.reduce((sum, id) => {
        const a = allAchievements.find((x) => x.id === id)
        return sum + (a?.points || 0)
      }, 0)
      saveProgress(next)
      return next
    })
  }, [])

  const recordToolUsed = React.useCallback((toolId: string) => {
    setProgress((prev) => {
      const unlocks = new Set(prev.unlockedAchievements)
      unlocks.add('tools-explorer')
      if (toolId === 'breach-checker') unlocks.add('threat-analyst')
      if (toolId === 'password-generator') unlocks.add('password-pro')
      if (toolId === 'phishing-detector') unlocks.add('phishing-detective')
      if (toolId === 'ai-assistant') unlocks.add('ai-explorer')
      const toolsUsed = prev.toolsUsed.includes(toolId)
        ? prev.toolsUsed
        : [...prev.toolsUsed, toolId]
      const next: UserProgress = {
        ...prev,
        toolsUsed,
        unlockedAchievements: Array.from(unlocks),
      }
      next.totalPoints = next.unlockedAchievements.reduce((sum, id) => {
        const a = allAchievements.find((x) => x.id === id)
        return sum + (a?.points || 0)
      }, 0)
      saveProgress(next)
      return next
    })
  }, [])

  const resetProgress = React.useCallback(() => {
    const next = { ...defaultProgress, visitCount: 1, lastVisit: new Date().toISOString(), unlockedAchievements: ['first-steps'], totalPoints: allAchievements.find(a => a.id === 'first-steps')?.points || 10 }
    setProgress(next)
    saveProgress(next)
  }, [])

  return {
    progress,
    hydrated,
    unlockAchievement,
    recordQuizResult,
    recordTopicRead,
    toggleChecklistItem,
    recordToolUsed,
    resetProgress,
  }
}
