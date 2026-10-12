'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LogIn, LogOut, User as UserIcon, Loader2, ChevronDown, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAppStore } from '@/store/app-store'
import { useSupabaseAuth } from '@/hooks/use-supabase-auth'
import { AuthDialog } from '@/components/auth/auth-dialog'
import { cn } from '@/lib/utils'

/**
 * Account button for the navbar.
 *
 * States:
 *   - loading        → spinner
 *   - logged out     → "Sign In" pill (opens AuthDialog)
 *   - logged in      → avatar + email dropdown (Settings, Sign Out)
 *
 * The dialog mode (sign-in vs sign-up) is controlled by which button the user
 * clicks in the dropdown's logged-out state.
 */
export function AccountMenu() {
  const { user, loading, signOut } = useSupabaseAuth()
  const { setCurrentPage } = useAppStore()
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

  if (loading) {
    return (
      <div className="flex items-center justify-center w-9 h-9">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!user) {
    return (
      <>
        <div className="hidden lg:flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openAuth('signin')}
            className="text-muted-foreground hover:text-foreground"
          >
            Sign In
          </Button>
          <Button
            size="sm"
            onClick={() => openAuth('signup')}
            className="bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20"
          >
            Sign Up
          </Button>
        </div>
        {/* Mobile: compact icon button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => openAuth('signin')}
          className="lg:hidden text-foreground hover:text-cyan"
          aria-label="Sign in"
        >
          <LogIn className="h-5 w-5" />
        </Button>
        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} initialMode={authMode} />
      </>
    )
  }

  // Logged in
  const email = user.email ?? '—'
  const displayName = email.split('@')[0]
  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-white/5 transition-colors group"
            aria-label="Account menu"
          >
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan/30 to-cyber-purple/30 border border-cyan/30 flex items-center justify-center text-cyan text-xs font-semibold">
                {initials}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-cyber-green border-2 border-background" />
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors hidden sm:block" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="glass-strong border-cyan/20 w-64">
          <DropdownMenuLabel className="flex items-center gap-3 py-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan/30 to-cyber-purple/30 border border-cyan/30 flex items-center justify-center text-cyan text-sm font-semibold">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">{email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-cyan/10" />
          <DropdownMenuItem
            onClick={() => setCurrentPage('settings')}
            className="cursor-pointer focus:bg-cyan/5"
          >
            <UserIcon className="h-4 w-4 mr-2 text-cyan" />
            Account Settings
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setCurrentPage('dashboard')}
            className="cursor-pointer focus:bg-cyan/5"
          >
            <Mail className="h-4 w-4 mr-2 text-cyan" />
            My Dashboard
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-cyan/10" />
          <DropdownMenuItem
            onClick={handleSignOut}
            disabled={signingOut}
            className="cursor-pointer focus:bg-cyber-red/5 text-cyber-red"
          >
            {signingOut ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4 mr-2" />
            )}
            {signingOut ? 'Signing out…' : 'Sign Out'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
