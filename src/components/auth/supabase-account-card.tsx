'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ShieldCheck,
  Loader2,
  LogOut,
  Mail,
  LogIn,
  UserPlus,
  KeyRound,
  CheckCircle2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useSupabaseAuth } from '@/hooks/use-supabase-auth'
import { AuthDialog } from '@/components/auth/auth-dialog'

/**
 * Settings-page account card showing Supabase auth state.
 *
 * - Logged out: shows "Sign In" / "Sign Up" buttons (open AuthDialog).
 * - Logged in: shows email, user id (truncated), session status, "Sign Out".
 *
 * This is separate from the existing guest `UserProfileCard` (which stores
 * display preferences in localStorage). The two coexist — guest profile data
 * is not migrated or overwritten by authentication.
 */
export function SupabaseAccountCard() {
  const { user, loading, signOut } = useSupabaseAuth()
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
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

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      aria-label="Supabase account"
    >
      <Card className="glass-strong card-accent border-cyan/10">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-cyan" />
              <CardTitle className="text-lg">Account</CardTitle>
            </div>
            {loading ? (
              <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                Checking…
              </Badge>
            ) : user ? (
              <Badge variant="outline" className="border-cyber-green/40 text-cyber-green bg-cyber-green/10">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Signed in
              </Badge>
            ) : (
              <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">
                Guest mode
              </Badge>
            )}
          </div>
          <CardDescription>
            Authenticate to sync your scan history and Cyber SOS recovery progress securely.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : user ? (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg glass border border-cyan/10">
                  <Mail className="h-4 w-4 text-cyan shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Email</p>
                    <p className="text-sm font-medium text-foreground truncate">{user.email ?? '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg glass border border-cyan/10">
                  <KeyRound className="h-4 w-4 text-cyan shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">User ID</p>
                    <p className="text-sm font-mono text-foreground truncate">
                      {user.id.slice(0, 8)}…{user.id.slice(-4)}
                    </p>
                  </div>
                </div>
              </div>
              <Separator className="bg-cyan/10" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your account is secured by Supabase Auth. Scan history and recovery
                progress saved under this account are isolated by Row Level Security —
                only you can access them.
              </p>
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  onClick={handleSignOut}
                  disabled={signingOut}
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
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground leading-relaxed">
                You&apos;re using ThreatZero as a guest. All existing tools work,
                but signing in lets you sync your progress securely across devices.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={() => openAuth('signin')}
                  className="flex-1 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
                <Button
                  variant="outline"
                  onClick={() => openAuth('signup')}
                  className="flex-1 border-cyan/30 text-cyan hover:bg-cyan/10"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Create Account
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} initialMode={authMode} />
    </motion.section>
  )
}
