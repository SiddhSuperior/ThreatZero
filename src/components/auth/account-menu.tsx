'use client'

import { useState } from 'react'
import { LogIn, LogOut, User as UserIcon, UserPlus, Loader2, ChevronDown, Mail } from 'lucide-react'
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
      <div className="flex items-center justify-center w-9 h-9" aria-live="polite" aria-busy="true">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!user) {
    return (
      <>
        <div className="hidden lg:flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => openAuth('signin')}
            className="border-cyan/25 text-muted-foreground hover:text-cyan hover:border-cyan/50 hover:bg-cyan/5 transition-colors"
          >
            <LogIn className="h-4 w-4 mr-1.5" />
            Sign In
          </Button>
          <Button
            size="sm"
            onClick={() => openAuth('signup')}
            className="bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold transition-all duration-200 hover:shadow-[0_0_18px_rgba(0,229,255,0.4),0_0_36px_rgba(0,229,255,0.15)] hover:brightness-110"
          >
            <UserPlus className="h-4 w-4 mr-1.5" />
            Sign Up
          </Button>
        </div>
        {/* Mobile: compact icon button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => openAuth('signin')}
          className="lg:hidden text-foreground hover:text-cyan hover:bg-cyan/5 transition-colors"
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
            className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-white/5 transition-colors group outline-none focus-visible:ring-2 focus-visible:ring-cyan/60"
            aria-label="Account menu"
            aria-haspopup="menu"
          >
            <div className="relative">
              <div className="avatar-gradient w-8 h-8 rounded-full flex items-center justify-center text-cyan text-xs font-semibold">
                {initials}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-cyber-green border-2 border-background" aria-hidden="true" />
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors hidden sm:block" aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="glass-strong border-cyan/20 w-64">
          <DropdownMenuLabel className="flex items-center gap-3 py-3">
            <div className="avatar-gradient w-9 h-9 rounded-full flex items-center justify-center text-cyan text-sm font-semibold">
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
            className="cursor-pointer focus:bg-cyan/10 focus:text-cyan hover:bg-cyan/10 hover:text-cyan transition-colors outline-none"
          >
            <UserIcon className="h-4 w-4 mr-2 text-cyan" />
            Account Settings
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setCurrentPage('dashboard')}
            className="cursor-pointer focus:bg-cyan/10 focus:text-cyan hover:bg-cyan/10 hover:text-cyan transition-colors outline-none"
          >
            <Mail className="h-4 w-4 mr-2 text-cyan" />
            My Dashboard
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-cyan/10" />
          <DropdownMenuItem
            onClick={handleSignOut}
            disabled={signingOut}
            className="cursor-pointer focus:bg-cyber-red/10 focus:text-cyber-red hover:bg-cyber-red/10 hover:text-cyber-red text-cyber-red transition-colors outline-none"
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
