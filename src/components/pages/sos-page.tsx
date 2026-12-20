'use client'

import { useState, useCallback, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Siren,
  KeyRound,
  Landmark,
  MousePointerClick,
  Smartphone,
  UserX,
  Bug,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Circle,
  ArrowLeft,
  RotateCcw,
  Clock,
  ExternalLink,
  Phone,
  ShieldAlert,
  Info,
  Database,
  HardDrive,
  Loader2,
  ListChecks,
  PartyPopper,
  CloudOff,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useSupabaseAuth } from '@/hooks/use-supabase-auth'
import { useSosStore } from '@/store/sos-store'
import { SOS_SCENARIOS, getSosScenario } from '@/data/sos-scenarios'
import type { SosScenario, SosSeverity, SosProgressRecord } from '@/lib/sos/types'
import { cn } from '@/lib/utils'

// ─── Display helpers ────────────────────────────────────────────────────────

const SEVERITY_META: Record<SosSeverity, { color: string; label: string; icon: React.ElementType }> = {
  critical: { color: '#EF4444', label: 'Critical', icon: AlertOctagon },
  high: { color: '#F97316', label: 'High urgency', icon: AlertTriangle },
  elevated: { color: '#F59E0B', label: 'Stay alert', icon: ShieldAlert },
}

const SCENARIO_ICONS: Record<string, React.ElementType> = {
  'otp-shared': KeyRound,
  'financial-fraud': Landmark,
  'link-clicked': MousePointerClick,
  'apk-installed': Smartphone,
  'social-hacked': UserX,
  'malware-infection': Bug,
}

/** Format an ISO timestamp as a compact local date-time. */
function fmtWhen(iso?: string | null): string {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

// ─── Scenario card (selection grid) ────────────────────────────────────────

function ScenarioCard({
  scenario,
  record,
  synced,
  onOpen,
}: {
  scenario: SosScenario
  record: SosProgressRecord | undefined
  synced: boolean
  onOpen: () => void
}) {
  const Icon = SCENARIO_ICONS[scenario.id] ?? Siren
  const sev = SEVERITY_META[scenario.severity]
  const total = scenario.steps.length
  const done = record ? record.completedSteps.length : 0
  const pct = Math.round((done / total) * 100)
  const isCompleted = record?.status === 'completed'

  return (
    <motion.button
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onOpen}
      style={{ ['--scenario-accent' as string]: `${sev.color}55` }}
      className="scenario-card-glow text-left group rounded-xl border border-border/50 glass-strong p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan/60 transition-shadow hover:shadow-lg hover:shadow-cyan/5 w-full"
      aria-label={`Open recovery steps for ${scenario.title}`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div
          className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0 border"
          style={{
            color: sev.color,
            borderColor: `${sev.color}45`,
            backgroundColor: `${sev.color}14`,
          }}
        >
          <Icon className="w-5.5 h-5.5" style={{ color: sev.color }} />
        </div>
        <Badge
          variant="outline"
          className="text-[10px] px-1.5 py-0 shrink-0"
          style={{ color: sev.color, borderColor: `${sev.color}50`, backgroundColor: `${sev.color}12` }}
        >
          {sev.label}
        </Badge>
      </div>

      <h3 className="text-base font-semibold text-foreground mb-1 group-hover:text-cyan transition-colors">
        {scenario.title}
      </h3>
      <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">
        {scenario.tagline}
      </p>

      {/* Progress footer */}
      {record ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className={cn('flex items-center gap-1', isCompleted ? 'text-cyber-green' : 'text-cyan')}>
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-3 h-3" /> Completed
                </>
              ) : (
                <>
                  <ListChecks className="w-3 h-3" /> {done}/{total} steps
                </>
              )}
            </span>
            <span className="flex items-center gap-1 text-muted-foreground/60" title={synced ? 'Synced to your account' : 'Saved in this browser only'}>
              {synced ? <Database className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {synced ? 'Synced' : 'Local'}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${pct}%`,
                backgroundColor: isCompleted ? '#22C55E' : 'rgba(0,229,255,0.7)',
                boxShadow: `0 0 8px ${isCompleted ? '#22C55E' : 'rgba(0,229,255,0.5)'}`,
              }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground/50 flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            {isCompleted ? `Completed ${fmtWhen(record.completedAt ?? record.updatedAt)}` : `Updated ${fmtWhen(record.updatedAt)}`}
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/60">
          <Clock className="w-3 h-3" style={{ color: sev.color }} />
          {scenario.timeCritical} · {total} steps
        </div>
      )}
    </motion.button>
  )
}

// ─── Step row (checklist) ──────────────────────────────────────────────────

function StepRow({
  scenario,
  step,
  index,
  checked,
  onToggle,
}: {
  scenario: SosScenario
  step: SosScenario['steps'][number]
  index: number
  checked: boolean
  onToggle: () => void
}) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.4) }}
      className={cn(
        'rounded-lg border p-4 transition-colors',
        checked
          ? 'border-cyber-green/30 bg-cyber-green/5'
          : 'border-border/50 glass hover:border-cyan/25'
      )}
    >
      <button
        onClick={onToggle}
        className="flex items-start gap-3 w-full text-left"
        aria-pressed={checked}
        aria-label={`${checked ? 'Unmark' : 'Mark'} step ${index + 1}: ${step.title}`}
      >
        {/* Checkbox */}
        <span
          className={cn(
            'mt-0.5 w-5.5 h-5.5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all',
            checked ? 'border-cyber-green bg-cyber-green/20' : 'border-muted-foreground/40'
          )}
          aria-hidden
        >
          {checked && <CheckCircle2 className="w-4 h-4 text-cyber-green" />}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span
              className={cn(
                'text-[10px] font-mono px-1.5 py-0.5 rounded border',
                checked ? 'border-cyber-green/40 text-cyber-green' : 'border-cyan/30 text-cyan'
              )}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <span
              className={cn(
                'text-sm font-medium',
                checked ? 'text-muted-foreground line-through' : 'text-foreground'
              )}
            >
              {step.title}
            </span>
            {step.urgent && !checked && (
              <Badge className="text-[9px] px-1.5 py-0 bg-cyber-red/15 text-cyber-red border border-cyber-red/40 hover:bg-cyber-red/15">
                <AlertOctagon className="w-2.5 h-2.5 mr-1" />
                Urgent
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{step.detail}</p>
          {step.link && (
            <a
              href={step.link.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 mt-2 text-[11px] text-cyan hover:underline"
            >
              {step.link.label}
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </button>
    </motion.li>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────

export default function SosPage() {
  const { user, loading: authLoading } = useSupabaseAuth()
  const records = useSosStore((s) => s.records)
  const synced = useSosStore((s) => s.synced)
  const lastError = useSosStore((s) => s.lastError)
  const setRecords = useSosStore((s) => s.setRecords)
  const upsertRecord = useSosStore((s) => s.upsertRecord)
  const removeRecord = useSosStore((s) => s.removeRecord)
  const setSynced = useSosStore((s) => s.setSynced)
  const setLastError = useSosStore((s) => s.setLastError)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [serverLoading, setServerLoading] = useState(false)

  const selected = useMemo(
    () => (selectedId ? getSosScenario(selectedId) : undefined),
    [selectedId]
  )

  // ── Hydration: server records for signed-in users; localStorage (zustand
  // persist) is automatic for guests. Server data wins once loaded.
  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setSynced(false)
      return
    }
    let active = true
    setServerLoading(true)
    ;(async () => {
      try {
        const res = await fetch('/api/sos/progress', { cache: 'no-store' })
        const body = await res.json()
        if (!active) return
        if (res.ok && body?.ok && Array.isArray(body.records)) {
          const map: Record<string, SosProgressRecord> = {}
          for (const r of body.records as SosProgressRecord[]) {
            map[r.scenarioId] = { ...r, source: 'database' }
          }
          setRecords(map, true)
        } else {
          // Honest failure: keep whatever local state exists, but flag it.
          setLastError(body?.error ?? `HTTP ${res.status}`)
          setSynced(false)
        }
      } catch {
        if (!active) return
        setLastError('Could not reach the sync service.')
        setSynced(false)
      } finally {
        if (active) setServerLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [user, authLoading, setRecords, setLastError, setSynced])

  // ── Persist one record: optimistic local update, then server mirror. ─────
  const persistRecord = useCallback(
    (record: SosProgressRecord) => {
      upsertRecord({ ...record, source: user ? 'database' : 'local' })
      if (!user) return // guests: localStorage only (zustand persist)
      ;(async () => {
        try {
          const res = await fetch('/api/sos/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              scenarioId: record.scenarioId,
              completedSteps: record.completedSteps,
              currentStep: record.currentStep,
              status: record.status,
              completedAt: record.completedAt ?? null,
            }),
          })
          const body = await res.json()
          if (!res.ok || !body?.ok) {
            // Honest failure — keep optimistic value but surface the error.
            setLastError(body?.error ?? `Save failed (HTTP ${res.status})`)
            return
          }
          if (body.record) {
            upsertRecord({ ...(body.record as SosProgressRecord), source: 'database' })
            setLastError(null)
          }
        } catch {
          setLastError('Could not reach the sync service — progress kept in this browser.')
        }
      })()
    },
    [user, upsertRecord, setLastError]
  )

  const toggleStep = useCallback(
    (scenario: SosScenario, stepId: string) => {
      const prev = useSosStore.getState().records[scenario.id]
      const set = new Set(prev?.completedSteps ?? [])
      if (set.has(stepId)) set.delete(stepId)
      else set.add(stepId)

      // Keep completedSteps ordered per the scenario definition.
      const orderedList = scenario.steps
        .filter((s) => set.has(s.id))
        .map((s) => s.id)
      const allDone = orderedList.length === scenario.steps.length
      const firstIncomplete = scenario.steps.findIndex((s) => !set.has(s.id))
      const nowIso = new Date().toISOString()

      const record: SosProgressRecord = {
        scenarioId: scenario.id,
        completedSteps: orderedList,
        currentStep: firstIncomplete === -1 ? scenario.steps.length : firstIncomplete,
        status: allDone ? 'completed' : 'in_progress',
        startedAt: prev?.startedAt ?? nowIso,
        updatedAt: nowIso,
        completedAt: allDone ? (prev?.completedAt ?? nowIso) : null,
        source: user ? 'database' : 'local',
      }
      persistRecord(record)
    },
    [user, persistRecord]
  )

  const resetScenario = useCallback(
    (scenarioId: string) => {
      removeRecord(scenarioId)
      setLastError(null)
      if (!user) return
      ;(async () => {
        try {
          const res = await fetch(`/api/sos/progress/${encodeURIComponent(scenarioId)}`, {
            method: 'DELETE',
          })
          const body = await res.json()
          if (!res.ok || !body?.ok) {
            setLastError(body?.error ?? `Reset failed (HTTP ${res.status})`)
          } else {
            setLastError(null)
          }
        } catch {
          setLastError('Could not reach the sync service — reset kept in this browser.')
        }
      })()
    },
    [user, removeRecord, setLastError]
  )

  const recordFor = useCallback(
    (id: string) => records[id],
    [records]
  )

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pt-24">
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyber-red/40 bg-cyber-red/10 mb-4">
          <Siren className="w-3.5 h-3.5 text-cyber-red animate-pulse" />
          <span className="text-xs font-medium text-cyber-red">Emergency Response</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
          <span className="gradient-text">Cyber SOS</span>
        </h1>
        <div className="neon-line w-32 mx-auto mb-4" />
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Just experienced a cyber incident? Follow a step-by-step recovery
          checklist. Stay calm — ordered actions beat panic.
        </p>

        {/* Provenance + sync status strip */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-muted-foreground">
          {authLoading || (user && serverLoading) ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin" />
              {user ? 'Syncing your progress…' : 'Loading…'}
            </span>
          ) : user ? (
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full border border-cyber-green/30 bg-cyber-green/5">
              <Database className="w-3 h-3 text-cyber-green" />
              <span className="text-cyber-green">Progress syncs to your account</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full border border-cyber-amber/30 bg-cyber-amber/5">
              <HardDrive className="w-3 h-3 text-cyber-amber" />
              <span className="text-cyber-amber">
                Guest mode — progress is saved in this browser only
              </span>
            </span>
          )}
          {lastError && (
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full border border-cyber-red/40 bg-cyber-red/10 text-cyber-red">
              <CloudOff className="w-3 h-3" />
              {lastError}
            </span>
          )}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {!selected ? (
          /* ── Selection screen ─────────────────────────────────────────── */
          <motion.div
            key="selection"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3 }}
          >
            {/* Immediate-help banner */}
            <div className="rounded-xl border border-cyber-red/35 bg-cyber-red/8 p-4 sm:p-5 mb-8">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-cyber-red shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-foreground mb-0.5">
                    Money already lost or moving?
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Don&apos;t wait for a checklist — call{' '}
                    <span className="font-bold text-cyber-red">1930</span> right now
                    (24×7 national cyber fraud helpline) and file at{' '}
                    <a
                      href="https://www.cybercrime.gov.in/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan underline underline-offset-2 hover:text-cyan/80"
                    >
                      cybercrime.gov.in
                    </a>
                    . The first hour decides how much can be frozen.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
              <ListChecks className="w-4 h-4 text-cyan" />
              Choose what happened ({SOS_SCENARIOS.length} recovery workflows)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SOS_SCENARIOS.map((scenario) => (
                <ScenarioCard
                  key={scenario.id}
                  scenario={scenario}
                  record={recordFor(scenario.id)}
                  synced={synced}
                  onOpen={() => setSelectedId(scenario.id)}
                />
              ))}
            </div>

            {/* Never-ask disclaimer */}
            <div className="mt-10 flex items-start gap-3 p-4 rounded-lg border border-cyan/20 bg-cyan/5">
              <ShieldAlert className="w-5 h-5 text-cyan shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                <span className="text-foreground font-medium">Safety promise:</span> Cyber SOS
                will never ask you to enter or share passwords, OTPs, banking PINs, or any
                other secret. All links point to official resources only. Completing a
                checklist reduces risk but cannot guarantee an account or device is fully
                recovered — always keep monitoring.
              </p>
            </div>
          </motion.div>
        ) : (
          /* ── Checklist view ────────────────────────────────────────────── */
          <ChecklistView
            key={selected.id}
            scenario={selected}
            record={recordFor(selected.id)}
            synced={synced}
            onToggleStep={(stepId) => toggleStep(selected, stepId)}
            onReset={() => resetScenario(selected.id)}
            onBack={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

// ─── Checklist view (scenario detail) ──────────────────────────────────────

function ChecklistView({
  scenario,
  record,
  synced,
  onToggleStep,
  onReset,
  onBack,
}: {
  scenario: SosScenario
  record: SosProgressRecord | undefined
  synced: boolean
  onToggleStep: (stepId: string) => void
  onReset: () => void
  onBack: () => void
}) {
  const sev = SEVERITY_META[scenario.severity]
  const SevIcon = sev.icon
  const completedSet = useMemo(
    () => new Set(record?.completedSteps ?? []),
    [record]
  )
  const done = completedSet.size
  const total = scenario.steps.length
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  const isCompleted = record?.status === 'completed'
  const started = !!record

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Back + provenance */}
      <div className="flex items-center justify-between gap-3">
        <Button
          onClick={onBack}
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground hover:text-cyan"
        >
          <ArrowLeft className="w-4 h-4" />
          All scenarios
        </Button>
        <span
          className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"
          title={synced ? 'Synced to your account (database)' : 'Saved in this browser only (localStorage)'}
        >
          {synced ? <Database className="w-3 h-3 text-cyber-green" /> : <HardDrive className="w-3 h-3 text-cyber-amber" />}
          {synced ? 'Synced to your account' : 'Browser-local'}
        </span>
      </div>

      {/* Scenario header card */}
      <Card className="glass-strong border-border/50 overflow-hidden">
        <div
          className="h-1 w-full"
          style={{ background: `linear-gradient(90deg, ${sev.color}, transparent)` }}
        />
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border"
              style={{
                color: sev.color,
                borderColor: `${sev.color}45`,
                backgroundColor: `${sev.color}14`,
              }}
            >
              {(() => {
                const Icon = SCENARIO_ICONS[scenario.id] ?? Siren
                return <Icon className="w-7 h-7" style={{ color: sev.color }} />
              })()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className="text-xl font-bold text-foreground">{scenario.title}</h2>
                <Badge
                  variant="outline"
                  className="text-[10px] px-2 py-0"
                  style={{ color: sev.color, borderColor: `${sev.color}50`, backgroundColor: `${sev.color}12` }}
                >
                  <SevIcon className="w-2.5 h-2.5 mr-1" />
                  {sev.label}
                </Badge>
                <Badge variant="outline" className="text-[10px] px-2 py-0 border-cyan/30 text-cyan">
                  <Clock className="w-2.5 h-2.5 mr-1" />
                  {scenario.timeCritical}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{scenario.description}</p>
            </div>
          </div>

          {/* Progress indicator */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {done} of {total} steps completed
              </span>
              <span className="font-semibold" style={{ color: isCompleted ? '#22C55E' : 'rgba(0,229,255,0.9)' }}>
                {pct}%
              </span>
            </div>
            <Progress value={pct} className="h-2" />
            {started && record?.updatedAt && (
              <p className="text-[10px] text-muted-foreground/60 flex items-center gap-1">
                <Clock className="w-2.5 h-2.5" />
                {isCompleted
                  ? `Completed ${fmtWhen(record.completedAt ?? record.updatedAt)}`
                  : `Last updated ${fmtWhen(record.updatedAt)}`}
              </p>
            )}
          </div>

          {/* Reset / resume controls */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {started && !isCompleted && (
              <Badge variant="outline" className="text-[10px] border-cyan/30 text-cyan gap-1">
                <ListChecks className="w-3 h-3" />
                Resuming at step {String((record?.currentStep ?? 0) + 1).padStart(2, '0')}
              </Badge>
            )}
            {started && (
              <Button
                onClick={onReset}
                variant="ghost"
                size="sm"
                className="gap-1.5 text-muted-foreground hover:text-cyber-red text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset this checklist
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Completion summary */}
      <AnimatePresence>
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="rounded-xl border border-cyber-green/40 bg-cyber-green/8 p-5 sm:p-6"
          >
            <div className="flex items-start gap-3">
              <PartyPopper className="w-6 h-6 text-cyber-green shrink-0 mt-0.5" />
              <div className="space-y-2 min-w-0">
                <h3 className="text-base font-semibold text-foreground">
                  Checklist complete — {done}/{total} steps done
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {scenario.completionNote}
                </p>
                <div className="flex items-start gap-2 pt-1">
                  <AlertTriangle className="w-4 h-4 text-cyber-amber shrink-0 mt-0.5" />
                  <p className="text-xs text-cyber-amber/90 leading-relaxed">
                    Completing this checklist does <span className="font-semibold">not</span> mean
                    the incident is fully closed or that recovery is guaranteed. Keep monitoring
                    accounts, statements, and device behavior, and follow up with the official
                    resources below.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ordered steps */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <ListChecks className="w-4 h-4 text-cyan" />
          Recovery steps
        </h3>
        <ul className="space-y-2.5">
          {scenario.steps.map((step, i) => (
            <StepRow
              key={step.id}
              scenario={scenario}
              step={step}
              index={i}
              checked={completedSet.has(step.id)}
              onToggle={() => onToggleStep(step.id)}
            />
          ))}
        </ul>
      </div>

      {/* Warnings */}
      <div className="rounded-xl border border-cyber-amber/35 bg-cyber-amber/8 p-5">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-cyber-amber" />
          Important warnings
        </h3>
        <ul className="space-y-2">
          {scenario.warnings.map((w, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
              <span className="text-cyber-amber mt-0.5">▸</span>
              {w}
            </li>
          ))}
        </ul>
      </div>

      {/* Official resources */}
      <div className="rounded-xl border border-border/50 glass p-5">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-1">
          <Info className="w-4 h-4 text-cyan" />
          Official reporting resources
        </h3>
        <p className="text-[11px] text-muted-foreground/70 mb-4">
          India-focused official channels. Bookmark these — never search for them fresh during
          an incident (fake lookalike portals exist).
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {scenario.resources.map((r) => (
            <div key={r.label} className="rounded-lg border border-border/40 bg-background/30 p-3.5">
              <p className="text-xs font-medium text-foreground mb-0.5">{r.label}</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed mb-2">{r.description}</p>
              {r.url ? (
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-cyan hover:underline"
                >
                  {r.action}
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] text-cyber-green font-medium">
                  <Phone className="w-3 h-3" />
                  {r.action}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
