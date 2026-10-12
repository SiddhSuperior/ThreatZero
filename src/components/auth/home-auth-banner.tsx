'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ShieldCheck,
  UserPlus,
  LogIn,
  LogOut,
  Loader2,
  Lock,
  History,
  Sparkles,
  ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useSupabaseAuth } from '@/hooks/use-supabase-auth'
import { useAppStore } from '@/store/app-store'
import { AuthDialog } from '@/components/auth/auth-dialog'

/**
 * Prominent authentication banner shown on the Home page, directly below the
 * hero section.
 *
 * - Guest users: see two clear CTAs (Create Account / Sign In) and a short
 *   explanation of what account enables (saved scan history, Cyber SOS
 *   progress) — but only where the backend supports it.
 * - Authenticated users: see a personalized welcome with their email and a
 *   Sign Out action. No guest CTAs are shown.
 *
 * Reuses the existing AuthDialog — does not duplicate auth logic. Guest
 * access to all other tools is preserved; this banner is never blocking.
 */
export function HomeAuthBanner() {
  const { user, loading, signOut } = useSupabaseAuth()
  const { setCurrentPage } = useAppStore()
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup')
  const [signingOut, setSigningOut] = useState(false)

  const openAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode)
    setAuthOpen(true)
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
    setSigningOut(false)
  }

  // Derived display values
  const displayName = user?.email ? user.email.split('@')[0] : 'there'
  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : 'TZ'

  // ── Loading state (skeleton) ──────────────────────────────────────────────
  if (loading) {
    return (
      <section className="relative px-4 sm:px-6 lg:px-8 -mt-8 pb-4" aria-busy="true">
        <div className="max-w-5xl mx-auto">
          <div className="glass-strong rounded-2xl border border-cyan/10 p-6 sm:p-8 flex items-center justify-center min-h-[120px]">
            <Loader2 className="h-5 w-5 animate-spin text-cyan" />
            <span className="ml-3 text-sm text-muted-foreground">Loading account…</span>
          </div>
        </div>
      </section>
    )
  }

  // ── Authenticated state ───────────────────────────────────────────────────
  if (user) {
    return (
      <section className="relative px-4 sm:px-6 lg:px-8 -mt-8 pb-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative overflow-hidden glass-strong rounded-2xl border border-cyan/20 p-6 sm:p-8"
          >
            {/* Decorative accent line */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan/50 to-transparent" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan/30 to-cyber-purple/30 border border-cyan/30 flex items-center justify-center text-cyan text-lg font-bold">
                  {initials}
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-cyber-green border-2 border-background flex items-center justify-center">
                  <ShieldCheck className="h-3 w-3 text-white" />
                </div>
              </div>

              {/* Welcome text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="h-4 w-4 text-cyan" />
                  <Badge variant="outline" className="border-cyber-green/40 text-cyber-green bg-cyber-green/10 text-xs">
                    Signed in
                  </Badge>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
                  Welcome back, <span className="gradient-text">{displayName}</span>
                </h2>
                <p className="text-sm text-muted-foreground truncate">
                  {user.email}
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <Button
                  onClick={() => setCurrentPage('dashboard')}
                  variant="outline"
                  className="border-cyan/30 text-cyan hover:bg-cyan/5"
                >
                  My Dashboard
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
                <Button
                  onClick={handleSignOut}
                  disabled={signingOut}
                  variant="outline"
                  className="border-cyber-red/30 text-cyber-red hover:bg-cyber-red/10 hover:text-cyber-red"
                >
                  {signingOut ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <LogOut className="h-4 w-4 mr-2" />
                  )}
                  {signingOut ? 'Signing out…' : 'Sign Out'}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    )
  }

  // ── Guest state (default) ─────────────────────────────────────────────────
  return (
    <section className="relative px-4 sm:px-6 lg:px-8 -mt-8 pb-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative overflow-hidden glass-strong rounded-2xl border border-cyan/20 p-6 sm:p-8"
        >
          {/* Decorative accent line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan/50 to-transparent" />
          {/* Subtle glow */}
          <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-cyan/10 blur-3xl pointer-events-none" aria-hidden="true" />

          <div className="relative flex flex-col lg:flex-row items-start lg:items-center gap-6">
            {/* Left: icon + heading */}
            <div className="flex items-start gap-4 flex-1">
              <div className="shrink-0 w-12 h-12 rounded-xl bg-cyan/10 border border-cyan/20 flex items-center justify-center">
                <Lock className="h-6 w-6 text-cyan" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-foreground mb-1">
                  Create your <span className="gradient-text">ThreatZero</span> account
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Sign up to save your scan history and Cyber SOS recovery progress —
                  accessible securely from any device.
                </p>
              </div>
            </div>

            {/* Right: benefits + CTAs */}
            <div className="flex flex-col gap-3 w-full lg:w-auto lg:min-w-[320px]">
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground px-2.5 py-1 rounded-full bg-white/5 border border-cyan/10">
                  <History className="h-3 w-3 text-cyan" />
                  Scan history
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground px-2.5 py-1 rounded-full bg-white/5 border border-cyan/10">
                  <ShieldCheck className="h-3 w-3 text-cyan" />
                  Recovery progress
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  onClick={() => openAuth('signup')}
                  className="flex-1 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/25"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Create Account
                </Button>
                <Button
                  onClick={() => openAuth('signin')}
                  variant="outline"
                  className="flex-1 border-cyan/30 text-cyan hover:bg-cyan/5 hover:border-cyan/50"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
              </div>
            </div>
          </div>

          {/* Privacy note */}
          <p className="relative mt-4 pt-4 border-t border-cyan/10 text-xs text-muted-foreground text-center sm:text-left">
            Your account is secured by Supabase Auth with Row Level Security. Guest access to all tools remains available without an account.
          </p>
        </motion.div>
      </div>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} initialMode={authMode} />
    </section>
  )
}
