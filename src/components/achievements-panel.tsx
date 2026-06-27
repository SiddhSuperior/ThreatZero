'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Lock, Sparkles, RotateCcw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { achievements, getTotalPoints } from '@/data/achievements'
import { useUserProgress } from '@/hooks/use-user-progress'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface AchievementsPanelProps {
  variant?: 'full' | 'compact'
}

export function AchievementsPanel({ variant = 'full' }: AchievementsPanelProps) {
  const { progress, hydrated, resetProgress } = useUserProgress()

  if (!hydrated) {
    return (
      <Card className="glass border-cyan/10">
        <CardContent className="p-6">
          <div className="h-32 animate-pulse rounded-md bg-slate-800/50" />
        </CardContent>
      </Card>
    )
  }

  const unlockedSet = new Set(progress.unlockedAchievements)
  const unlockedCount = progress.unlockedAchievements.length
  const totalCount = achievements.length
  const totalPossible = getTotalPoints()
  const percent = totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0
  const level = Math.floor(progress.totalPoints / 50) + 1

  return (
    <Card className="glass border-cyan/10 card-accent overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5 text-cyan" />
            Achievements
          </CardTitle>
          <Badge variant="secondary" className="bg-cyan/10 text-cyan border border-cyan/20">
            Level {level}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Score */}
        <div className="flex items-end justify-between">
          <div>
            <div className="text-3xl font-bold gradient-text">{progress.totalPoints}</div>
            <div className="text-xs text-muted-foreground">/{totalPossible} points earned</div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-foreground">{unlockedCount}</div>
            <div className="text-xs text-muted-foreground">/{totalCount} unlocked</div>
          </div>
        </div>

        <Progress value={percent} className="h-2 bg-slate-800" />

        {variant === 'full' && (
          <TooltipProvider delayDuration={150}>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {achievements.map((ach, idx) => {
                const isUnlocked = unlockedSet.has(ach.id)
                const Icon = ach.icon
                return (
                  <Tooltip key={ach.id}>
                    <TooltipTrigger asChild>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.04, duration: 0.3 }}
                        className={cn(
                          'relative aspect-square flex flex-col items-center justify-center gap-1 rounded-lg border p-2 transition-all duration-300 cursor-default',
                          isUnlocked
                            ? cn('bg-slate-900/60 border-cyan/30', ach.glow)
                            : 'bg-slate-900/30 border-slate-700/50 opacity-50 grayscale',
                        )}
                      >
                        {isUnlocked ? (
                          <Icon className={cn('h-6 w-6', ach.color)} />
                        ) : (
                          <Lock className="h-5 w-5 text-muted-foreground" />
                        )}
                        <span className="text-[10px] font-medium text-center leading-tight line-clamp-2">
                          {ach.title}
                        </span>
                        {isUnlocked && (
                          <span className="absolute -top-1 -right-1 text-[9px] font-bold bg-cyan text-slate-950 rounded-full px-1 py-0.5">
                            +{ach.points}
                          </span>
                        )}
                      </motion.div>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="glass-strong border-cyan/20 max-w-[200px]"
                    >
                      <div className="space-y-1">
                        <div className={cn('font-semibold flex items-center gap-1', isUnlocked ? ach.color : 'text-muted-foreground')}>
                          {ach.title}
                        </div>
                        <div className="text-xs text-muted-foreground">{ach.description}</div>
                        <div className="text-[10px] uppercase tracking-wide text-cyan">
                          {ach.category} • {ach.points} pts
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </div>
          </TooltipProvider>
        )}

        {variant === 'compact' && (
          <div className="flex flex-wrap gap-2">
            {achievements
              .filter((a) => unlockedSet.has(a.id))
              .slice(0, 6)
              .map((ach) => {
                const Icon = ach.icon
                return (
                  <Badge
                    key={ach.id}
                    variant="secondary"
                    className={cn('gap-1 bg-slate-800/60 border border-cyan/20', ach.color)}
                  >
                    <Icon className="h-3 w-3" />
                    {ach.title}
                  </Badge>
                )
              })}
            {unlockedCount === 0 && (
              <p className="text-xs text-muted-foreground italic">
                No achievements yet. Start exploring to unlock them!
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-cyan/10">
          <span>
            Quiz attempts: <span className="text-cyan font-semibold">{progress.quizAttempts}</span>
          </span>
          <span>
            Best score: <span className="text-cyan font-semibold">{progress.quizHighScore}</span>
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetProgress}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-cyber-red"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
