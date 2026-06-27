'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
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
  X,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { useProgressStore, type Achievement, type AchievementTier } from '@/store/progress-store'

// ─── Icon Map ───────────────────────────────────────────────
const ICON_MAP: Record<string, LucideIcon> = {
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

// ─── Tier styles ────────────────────────────────────────────
const TIER_COLORS: Record<AchievementTier, string> = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD700',
  platinum: '#E5E4E2',
}

const TIER_GLOW: Record<AchievementTier, string> = {
  bronze: '0 0 20px rgba(205, 127, 50, 0.4), 0 0 40px rgba(205, 127, 50, 0.15)',
  silver: '0 0 20px rgba(192, 192, 192, 0.4), 0 0 40px rgba(192, 192, 192, 0.15)',
  gold: '0 0 20px rgba(255, 215, 0, 0.5), 0 0 40px rgba(255, 215, 0, 0.2)',
  platinum: '0 0 24px rgba(229, 228, 226, 0.5), 0 0 48px rgba(229, 228, 226, 0.2)',
}

const TOAST_DURATION_MS = 4500

export function AchievementToast() {
  const achievements = useProgressStore((s) => s.achievements)
  const [toasts, setToasts] = useState<Achievement[]>([])
  // Track which achievement IDs have already been surfaced as toasts.
  const shownIdsRef = useRef<Set<string>>(new Set())
  // On first mount, mark every currently-earned achievement as already-shown
  // so we don't spam the user with toasts for previously-earned badges.
  const hydratedRef = useRef(false)

  useEffect(() => {
    if (!hydratedRef.current) {
      // First sync — seed shownIds with everything that's already earned
      achievements.forEach((a) => {
        if (a.earnedAt !== null) shownIdsRef.current.add(a.id)
      })
      hydratedRef.current = true
      return
    }

    // Subsequent syncs — surface any newly-earned achievements
    const newlyEarned = achievements.filter(
      (a) => a.earnedAt !== null && !shownIdsRef.current.has(a.id)
    )
    if (newlyEarned.length === 0) return

    newlyEarned.forEach((a) => shownIdsRef.current.add(a.id))

    setToasts((prev) => [...prev, ...newlyEarned])
  }, [achievements])

  // Auto-dismiss timer per active toast
  useEffect(() => {
    if (toasts.length === 0) return

    const timers = toasts.map((t) =>
      window.setTimeout(() => {
        const id = t.id
        setToasts((prev) => prev.filter((item) => item.id !== id))
      }, TOAST_DURATION_MS)
    )

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [toasts])

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <div
      className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const tier = t.tier
          const color = TIER_COLORS[tier]
          const glow = TIER_GLOW[tier]
          const Icon = ICON_MAP[t.icon] ?? Sparkles

          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 60, scale: 0.9 }}
              animate={{
                opacity: 1,
                x: 0,
                scale: 1,
                transition: {
                  type: 'spring',
                  stiffness: 320,
                  damping: 22,
                  mass: 0.8,
                },
              }}
              exit={{
                opacity: 0,
                x: 80,
                scale: 0.9,
                transition: { duration: 0.3, ease: 'easeIn' },
              }}
              className="glass-strong rounded-xl overflow-hidden pointer-events-auto min-w-[300px] max-w-[360px] card-lift"
              style={{
                borderLeft: `4px solid ${color}`,
                boxShadow: glow,
                border: `1px solid ${color}55`,
                borderLeftWidth: '4px',
                borderLeftColor: color,
              }}
            >
              <div className="flex items-start gap-3 p-4">
                {/* Icon */}
                <div
                  className="shrink-0 flex h-11 w-11 items-center justify-center rounded-lg"
                  style={{
                    background: `${color}1a`,
                    border: `1px solid ${color}55`,
                  }}
                >
                  <Icon className="h-5 w-5" style={{ color }} />
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Sparkles className="h-3 w-3 text-cyan" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-cyan/90">
                      Achievement Unlocked
                    </span>
                  </div>
                  <p className="text-sm font-bold text-foreground leading-tight mb-1.5 truncate">
                    {t.title}
                  </p>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                    style={{
                      background: `${color}1a`,
                      color,
                      border: `1px solid ${color}55`,
                    }}
                  >
                    {tier}
                  </span>
                </div>

                {/* Close button */}
                <button
                  onClick={() => dismissToast(t.id)}
                  aria-label="Dismiss achievement notification"
                  className="shrink-0 rounded-md p-1 text-muted-foreground/70 hover:text-foreground hover:bg-white/5 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
