'use client'

import { useEffect } from 'react'
import { useProgressStore } from '@/store/progress-store'

/**
 * Watches the progress store and unlocks achievements as soon as
 * the user meets the criteria. Mount this hook once at the app root
 * (e.g. in the Home component of app/page.tsx).
 */
export function useAchievements() {
  const unlockAchievement = useProgressStore((s) => s.unlockAchievement)
  const isAchievementUnlocked = useProgressStore((s) => s.isAchievementUnlocked)
  const quizResults = useProgressStore((s) => s.quizResults)
  const checklistCompleted = useProgressStore((s) => s.checklistCompleted)
  const toolUsage = useProgressStore((s) => s.toolUsage)

  useEffect(() => {
    // ── Quiz achievements ────────────────────────────────────
    if (quizResults.length >= 1 && !isAchievementUnlocked('first-quiz')) {
      unlockAchievement('first-quiz')
    }
    if (quizResults.some((r) => r.score === 100) && !isAchievementUnlocked('quiz-perfect')) {
      unlockAchievement('quiz-perfect')
    }
    if (quizResults.length >= 5 && !isAchievementUnlocked('quiz-master')) {
      unlockAchievement('quiz-master')
    }
    if (quizResults.some((r) => r.score >= 80) && !isAchievementUnlocked('quiz-expert')) {
      unlockAchievement('quiz-expert')
    }

    // ── Tool achievements ────────────────────────────────────
    const toolCount = Object.values(toolUsage).filter((c) => c > 0).length
    if (toolCount >= 1 && !isAchievementUnlocked('first-tool')) {
      unlockAchievement('first-tool')
    }
    if (toolCount >= 4 && !isAchievementUnlocked('tool-master')) {
      unlockAchievement('tool-master')
    }

    // ── Checklist achievements ───────────────────────────────
    const completedCount = Object.values(checklistCompleted).filter(Boolean).length
    if (completedCount >= 2 && !isAchievementUnlocked('checklist-starter')) {
      unlockAchievement('checklist-starter')
    }
    if (completedCount >= 5 && !isAchievementUnlocked('checklist-pro')) {
      unlockAchievement('checklist-pro')
    }
    if (completedCount >= 8 && !isAchievementUnlocked('checklist-complete')) {
      unlockAchievement('checklist-complete')
    }
  }, [quizResults, toolUsage, checklistCompleted, unlockAchievement, isAchievementUnlocked])
}
