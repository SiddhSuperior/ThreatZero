import { create } from 'zustand'

export type PageId = 'home' | 'learn' | 'glossary' | 'phishing' | 'password' | 'quiz' | 'dashboard' | 'assistant' | 'about' | 'contact' | 'tools' | 'threatmap' | 'news' | 'simulator' | 'sos' | 'settings'

interface AppState {
  currentPage: PageId
  setCurrentPage: (page: PageId) => void
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  currentPage: 'home',
  setCurrentPage: (page) => set({ currentPage: page, mobileMenuOpen: false }),
  mobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
}))
