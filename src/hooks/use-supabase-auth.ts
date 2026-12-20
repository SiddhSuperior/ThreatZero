'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import type { User, Session, SupabaseClient } from '@supabase/supabase-js'

/**
 * Client-side Supabase auth state.
 *
 * SSR-safe: the Supabase browser client is created inside `useEffect` (not
 * during render), so static prerendering of the page never crashes even if
 * env vars are temporarily missing during build. The hook starts with
 * `loading: true` and resolves the real session on the client.
 *
 * Never trust the session for authorization decisions on the server — API
 * routes must always call `supabase.auth.getUser()` server-side. This hook is
 * for UI state only.
 */
export interface AuthState {
  user: User | null
  session: Session | null
  loading: boolean
  error: string | null
}

export interface SignUpInput {
  email: string
  password: string
}

export interface SignInInput {
  email: string
  password: string
}

export interface AuthResult {
  error: string | null
  needsEmailConfirmation: boolean
}

export function useSupabaseAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    error: null,
  })
  const clientRef = useRef<SupabaseClient | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true

    // Lazy-create the browser client inside the effect so SSR/prerender never
    // evaluates createClient() (which would throw if env vars are missing).
    let unsubscribe: (() => void) | null = null
    let active = true

    ;(async () => {
      const mod = await import('@/lib/supabase/client')
      if (!active) return
      const supabase = mod.createClient()

      // Supabase not configured (missing env vars) — degrade gracefully to
      // a permanent guest state instead of crashing the render.
      if (!supabase) {
        if (!mountedRef.current) return
        setState({
          session: null,
          user: null,
          loading: false,
          error: 'Auth is not configured on this server. You can continue as a guest.',
        })
        return
      }

      clientRef.current = supabase

      // Initial session load.
      const { data } = await supabase.auth.getSession()
      if (!active || !mountedRef.current) return
      setState({
        session: data.session,
        user: data.session?.user ?? null,
        loading: false,
        error: null,
      })

      // Subscribe to all auth changes.
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!mountedRef.current) return
        setState({
          session,
          user: session?.user ?? null,
          loading: false,
          error: null,
        })
      })
      unsubscribe = () => sub.subscription.unsubscribe()
    })()

    return () => {
      active = false
      mountedRef.current = false
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const signUp = useCallback(
    async ({ email, password }: SignUpInput): Promise<AuthResult> => {
      const supabase = clientRef.current
      if (!supabase) return { error: 'Authentication is not available on this server. You can continue as a guest.', needsEmailConfirmation: false }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) return { error: error.message, needsEmailConfirmation: false }

      // If email confirmation is disabled, the user is immediately logged in.
      if (data.session) return { error: null, needsEmailConfirmation: false }

      return { error: null, needsEmailConfirmation: true }
    },
    []
  )

  const signIn = useCallback(
    async ({ email, password }: SignInInput): Promise<AuthResult> => {
      const supabase = clientRef.current
      if (!supabase) return { error: 'Authentication is not available on this server. You can continue as a guest.', needsEmailConfirmation: false }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) return { error: error.message, needsEmailConfirmation: false }
      if (!data.session) return { error: null, needsEmailConfirmation: true }

      return { error: null, needsEmailConfirmation: false }
    },
    []
  )

  const signOut = useCallback(async (): Promise<{ error: string | null }> => {
    const supabase = clientRef.current
    if (!supabase) return { error: 'Authentication is not available on this server.' }

    const { error } = await supabase.auth.signOut()
    if (error) {
      setState((s) => ({ ...s, error: error.message }))
      return { error: error.message }
    }
    return { error: null }
  }, [])

  return {
    ...state,
    signUp,
    signIn,
    signOut,
  }
}
