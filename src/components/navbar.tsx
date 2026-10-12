'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import { useAppStore, type PageId } from '@/store/app-store'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CommandPalette } from '@/components/command-palette'
import { ThemeToggle } from '@/components/theme-toggle'
import { AccountMenu } from '@/components/auth/account-menu'

interface NavLink {
  id: PageId
  label: string
}

const navLinks: NavLink[] = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'phishing', label: 'Phishing Detector' },
  { id: 'password', label: 'Password Checker' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'tools', label: 'Security Tools' },
  { id: 'threatmap', label: 'Threat Map' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'sos', label: 'Cyber SOS' },
  { id: 'news', label: 'News' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'assistant', label: 'AI Assistant' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'settings', label: 'Settings' },
]

export function Navbar() {
  const { currentPage, setCurrentPage, mobileMenuOpen, setMobileMenuOpen } = useAppStore()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleNavClick = (page: PageId) => {
    setCurrentPage(page)
    setMobileMenuOpen(false)
  }

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'glass-strong shadow-lg shadow-black/20 bg-radial-cyan border-b border-glow-cyan'
          : 'bg-transparent'
      )}
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <motion.button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 group hover-scale-105"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="relative">
              <Image
                src="/logo.png"
                alt="ThreatZero Logo"
                width={36}
                height={36}
                className="transition-transform duration-300 group-hover:rotate-12"
                priority
              />
              <div className="absolute inset-0 bg-cyan/20 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <span className="gradient-text text-xl font-bold tracking-tight hover-glow-text-cyan">
              ThreatZero
            </span>
          </motion.button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <motion.button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={cn(
                  'relative px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200',
                  currentPage === link.id
                    ? 'text-cyan'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {link.label}
                {currentPage === link.id && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-0.5 bg-cyan rounded-full"
                    style={{
                      boxShadow: '0 0 8px rgba(0, 229, 255, 0.6)',
                    }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* Command Palette (Desktop) */}
          <CommandPalette />

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Account (Sign In / Avatar) */}
          <AccountMenu />

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-foreground hover:text-cyan">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="glass-strong w-80 border-cyan/10">
                <SheetHeader className="border-b border-cyan/10 pb-4">
                  <SheetTitle className="flex items-center gap-2">
                    <Image
                      src="/logo.png"
                      alt="ThreatZero Logo"
                      width={28}
                      height={28}
                    />
                    <span className="gradient-text text-lg font-bold">ThreatZero</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-1 mt-4 px-2">
                  {navLinks.map((link, index) => (
                    <motion.button
                      key={link.id}
                      initial={{ x: 50, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                      onClick={() => handleNavClick(link.id)}
                      className={cn(
                        'flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200',
                        currentPage === link.id
                          ? 'bg-cyan/10 text-cyan glow-cyan'
                          : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                      )}
                    >
                      <span>{link.label}</span>
                      {currentPage === link.id && (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </motion.button>
                  ))}
                </div>
                <div className="mt-auto px-4 pb-4">
                  <div className="neon-line w-full mb-4" />
                  <div className="flex items-center justify-between mb-3 px-2">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">Theme</span>
                    <div className="flex items-center gap-2">
                      <ThemeToggle />
                      <AccountMenu />
                    </div>
                  </div>
                  <Button
                    onClick={() => handleNavClick('phishing')}
                    className="w-full bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20"
                  >
                    Try Phishing Detector
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </motion.header>
  )
}
