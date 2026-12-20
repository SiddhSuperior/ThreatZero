'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Mail, Lock, User, CheckCircle2, AlertCircle, X, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { useSupabaseAuth } from '@/hooks/use-supabase-auth'
import { useAuthErrorParam } from '@/hooks/use-auth-error-param'

interface AuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialMode?: 'signin' | 'signup'
}

/**
 * Sign-in / sign-up dialog.
 *
 * Uses Supabase Auth email/password. Handles:
 *   - Loading states during async calls
 *   - Error display (invalid credentials, existing email, network failures)
 *   - Email-confirmation success message (when Supabase requires confirmation)
 *   - Auto-close on successful sign-in (onAuthStateChange fires)
 *   - ?auth_error=... param (from /auth/callback failures)
 */
export function AuthDialog({ open, onOpenChange, initialMode = 'signin' }: AuthDialogProps) {
  const { signIn, signUp, loading } = useSupabaseAuth()
  const authError = useAuthErrorParam()

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Sync mode when dialog reopens with a different initial mode.
  useEffect(() => {
    if (open) setMode(initialMode)
  }, [open, initialMode])

  // Surface ?auth_error=... from /auth/callback
  useEffect(() => {
    if (authError) {
      setFormError(authError)
      setSuccessMessage(null)
    }
  }, [authError])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPending(true)
    setFormError(null)
    setSuccessMessage(null)

    // Basic client-side validation — the server is still the authority.
    if (!email || !password) {
      setFormError('Please enter both email and password.')
      setPending(false)
      return
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.')
      setPending(false)
      return
    }

    try {
      if (mode === 'signup') {
        const result = await signUp({ email, password })
        if (result.error) {
          setFormError(result.error)
        } else if (result.needsEmailConfirmation) {
          setSuccessMessage(
            'Account created! Check your email for a confirmation link to activate your account.'
          )
        } else {
          setSuccessMessage('Account created! You are now signed in.')
          setTimeout(() => onOpenChange(false), 1200)
        }
      } else {
        const result = await signIn({ email, password })
        if (result.error) {
          const msg = result.error.toLowerCase()
          if (msg.includes('invalid login credentials')) {
            setFormError('Invalid email or password. Please try again.')
          } else if (msg.includes('email not confirmed')) {
            setFormError(
              'Please confirm your email address before signing in. Check your inbox for the confirmation link.'
            )
          } else {
            setFormError(result.error)
          }
        } else if (result.needsEmailConfirmation) {
          setFormError(
            'Please confirm your email address before signing in. Check your inbox for the confirmation link.'
          )
        } else {
          onOpenChange(false)
        }
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setPending(false)
    }
  }

  const switchMode = (newMode: 'signin' | 'signup') => {
    setMode(newMode)
    setFormError(null)
    setSuccessMessage(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-strong border-cyan/20 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <span className="gradient-text">
              {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
            </span>
          </DialogTitle>
          <DialogDescription>
            {mode === 'signin'
              ? 'Sign in to sync your security progress across devices.'
              : 'Join ThreatZero to save your scan history and recovery progress.'}
          </DialogDescription>
        </DialogHeader>

        {/* Mode tabs */}
        <div className="flex gap-1 p-1 rounded-lg bg-white/5 border border-cyan/10" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => switchMode('signin')}
            className={cn(
              'flex-1 py-2 text-sm font-medium rounded-md transition-all duration-200 outline-none',
              'focus-visible:ring-2 focus-visible:ring-cyan/60 focus-visible:ring-offset-0',
              mode === 'signin'
                ? 'bg-cyan/15 text-cyan shadow-[0_0_14px_rgba(0,229,255,0.25)] ring-1 ring-cyan/40'
                : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => switchMode('signup')}
            className={cn(
              'flex-1 py-2 text-sm font-medium rounded-md transition-all duration-200 outline-none',
              'focus-visible:ring-2 focus-visible:ring-cyan/60 focus-visible:ring-offset-0',
              mode === 'signup'
                ? 'bg-cyan/15 text-cyan shadow-[0_0_14px_rgba(0,229,255,0.25)] ring-1 ring-cyan/40'
                : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
            )}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="auth-email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                id="auth-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={pending}
                autoComplete="email"
                className="input-cyber pl-9 h-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="auth-password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={pending}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                className="input-cyber pl-9 pr-10 h-10"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                disabled={pending}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-cyan hover:bg-cyan/10 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-cyan/60 disabled:pointer-events-none disabled:opacity-40"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {mode === 'signup' && (
              <p className="text-xs text-muted-foreground">
                Minimum 6 characters.
              </p>
            )}
          </div>

          {/* Error / success banners */}
          <AnimatePresence mode="wait">
            {formError && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-start gap-2 p-3 rounded-lg border border-cyber-red/40 bg-cyber-red/10 text-cyber-red text-sm"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{formError}</span>
                <button
                  type="button"
                  onClick={() => setFormError(null)}
                  className="ml-auto inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-cyber-red/70 hover:text-cyber-red hover:bg-cyber-red/10 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-cyber-red/60"
                  aria-label="Dismiss error"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-start gap-2 p-3 rounded-lg border border-cyber-green/40 bg-cyber-green/10 text-cyber-green text-sm"
              >
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{successMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            type="submit"
            disabled={pending || loading}
            className="w-full bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold h-10 transition-all duration-200 hover:shadow-[0_0_20px_rgba(0,229,255,0.45),0_0_40px_rgba(0,229,255,0.18)] hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:brightness-100"
          >
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {mode === 'signin' ? 'Signing in…' : 'Creating account…'}
              </>
            ) : (
              <>
                <User className="h-4 w-4 mr-2" />
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
              </>
            )}
          </Button>
        </form>

        <div className="text-center text-xs text-muted-foreground pt-2">
          {mode === 'signin' ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="text-cyan hover:underline font-medium outline-none focus-visible:ring-2 focus-visible:ring-cyan/60 rounded"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-cyan hover:underline font-medium outline-none focus-visible:ring-2 focus-visible:ring-cyan/60 rounded"
              >
                Sign in
              </button>
            </>
          )}
        </div>

        {/* Secure reassurance line — honest label of the existing tech */}
        <div className="flex items-center justify-center gap-1.5 pt-1 text-xs text-muted-foreground/80">
          <ShieldCheck className="h-3 w-3 text-cyan/70" aria-hidden="true" />
          <span>Secured by Supabase Auth · Row Level Security</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
