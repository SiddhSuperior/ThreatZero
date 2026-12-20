'use client'

import { useSyncExternalStore, useEffect } from 'react'

/**
 * Reads and clears the `?auth_error=...` query param that /auth/callback may
 * have appended when redirecting home after a failed email confirmation.
 *
 * Uses `useSyncExternalStore` for SSR safety:
 *   - Server snapshot returns `null` (no window on server)
 *   - Client snapshot reads `window.location.search`
 *   - No hydration mismatch because server and client initial render both
 *     return `null` (the URL param is only present on a fresh redirect, and
 *     `useSyncExternalStore` handles the client-only read correctly)
 *
 * The URL is cleaned in a separate `useEffect` so the error doesn't persist
 * on refresh.
 */

function subscribe(_callback: () => void): () => void {
  // No-op subscription — this is a one-time read, not a live subscription.
  return () => {}
}

function getSnapshot(): string | null {
  if (typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search).get('auth_error')
}

function getServerSnapshot(): string | null {
  return null
}

export function useAuthErrorParam(): string | null {
  const error = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  // Clean the URL after reading so the error doesn't persist on refresh.
  // This is a side-effect (URL mutation), not a state update — safe in effect.
  useEffect(() => {
    if (!error) return
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    url.searchParams.delete('auth_error')
    window.history.replaceState({}, '', url.toString())
  }, [error])

  return error
}
