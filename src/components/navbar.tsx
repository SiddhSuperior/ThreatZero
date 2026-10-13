'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, ChevronRight, ChevronDown, MoreHorizontal, LayoutGrid } from 'lucide-react'
import Image from 'next/image'
import { useAppStore, type PageId } from '@/store/app-store'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CommandPalette } from '@/components/command-palette'
import { ThemeToggle } from '@/components/theme-toggle'
import { AccountMenu } from '@/components/auth/account-menu'

interface NavLink {
  id: PageId
  label: string
}

/**
 * Primary links render directly in the top bar.
 * Secondary links collapse into a "More" dropdown so the navbar never
 * overflows on standard desktop widths. Every link remains reachable —
 * the dropdown just groups the less-frequently-used destinations.
 */
const primaryLinks: NavLink[] = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'phishing', label: 'PhishTrace' },
  { id: 'password', label: 'Password' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'tools', label: 'Tools' },
  { id: 'sos', label: 'Cyber SOS' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'assistant', label: 'AI Assistant' },
]

const secondaryLinks: NavLink[] = [
  { id: 'glossary', label: 'Glossary' },
  { id: 'threatmap', label: 'Threat Map' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'news', label: 'News' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'settings', label: 'Settings' },
]

/** Full list used by the mobile sheet (everything visible there). */
const allLinks: NavLink[] = [...primaryLinks, ...secondaryLinks]

export function Navbar() {
  const { currentPage, setCurrentPage, mobileMenuOpen, setMobileMenuOpen } = useAppStore()
  const [scrolled, setScrolled] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)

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
    setMoreOpen(false)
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
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Primary">
        <div className="flex h-16 items-center justify-between gap-2">
          {/* Logo */}
          <motion.button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 group hover-scale-105 shrink-0"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            aria-label="ThreatZero home"
          >
            <div className="relative">
              <Image
                src="/logo.png"
                alt=""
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
          <div className="hidden lg:flex items-center gap-0.5 flex-1 justify-center min-w-0">
            {primaryLinks.map((link) => (
              <motion.button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={cn(
                  'relative px-2.5 xl:px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 whitespace-nowrap',
                  currentPage === link.id
                    ? 'text-cyan'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-current={currentPage === link.id ? 'page' : undefined}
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

            {/* More dropdown for secondary links */}
            <DropdownMenu open={moreOpen} onOpenChange={setMoreOpen}>
              <DropdownMenuTrigger asChild>
                <motion.button
                  className={cn(
                    'relative px-2.5 xl:px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 inline-flex items-center gap-1',
                    secondaryLinks.some((l) => l.id === currentPage)
                      ? 'text-cyan'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                  )}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="More navigation"
                  aria-haspopup="menu"
                  aria-expanded={moreOpen}
                >
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="hidden xl:inline">More</span>
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', moreOpen && 'rotate-180')} />
                  {secondaryLinks.some((l) => l.id === currentPage) && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-0.5 bg-cyan rounded-full"
                      style={{ boxShadow: '0 0 8px rgba(0, 229, 255, 0.6)' }}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </motion.button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="center"
                className="glass-strong border-cyan/20 w-56"
                sideOffset={8}
              >
                <DropdownMenuLabel className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <LayoutGrid className="h-3.5 w-3.5" />
                  More pages
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-cyan/10" />
                {secondaryLinks.map((link) => (
                  <DropdownMenuItem
                    key={link.id}
                    onClick={() => handleNavClick(link.id)}
                    className={cn(
                      'cursor-pointer focus:bg-cyan/5 justify-between',
                      currentPage === link.id && 'text-cyan'
                    )}
                  >
                    {link.label}
                    {currentPage === link.id && (
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Right-side actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <CommandPalette />
            <ThemeToggle />
            <AccountMenu />

            {/* Mobile Menu Button */}
            <div className="lg:hidden">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-foreground hover:text-cyan" aria-label="Open menu">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="glass-strong w-80 border-cyan/10 overflow-y-auto">
                  <SheetHeader className="border-b border-cyan/10 pb-4">
                    <SheetTitle className="flex items-center gap-2">
                      <Image src="/logo.png" alt="" width={28} height={28} />
                      <span className="gradient-text text-lg font-bold">ThreatZero</span>
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col gap-1 mt-4 px-2 pb-4">
                    <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Tools</p>
                    {primaryLinks.slice(1).map((link, index) => (
                      <SheetLink
                        key={link.id}
                        link={link}
                        active={currentPage === link.id}
                        index={index}
                        onClick={handleNavClick}
                      />
                    ))}
                    <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">More</p>
                    {secondaryLinks.map((link, index) => (
                      <SheetLink
                        key={link.id}
                        link={link}
                        active={currentPage === link.id}
                        index={index + primaryLinks.length}
                        onClick={handleNavClick}
                      />
                    ))}
                  </div>
                  <div className="mt-auto px-4 pb-6">
                    <div className="neon-line w-full mb-4" />
                    <div className="flex items-center justify-between mb-3 px-2">
                      <span className="text-xs uppercase tracking-wider text-muted-foreground">Theme</span>
                      <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <AccountMenu />
                      </div>
                    </div>
                    <SheetClose asChild>
                      <Button
                        onClick={() => handleNavClick('phishing')}
                        className="w-full bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20"
                      >
                        Try PhishTrace
                      </Button>
                    </SheetClose>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>
    </motion.header>
  )
}

/** Reusable mobile sheet link with staggered entrance. */
function SheetLink({
  link,
  active,
  index,
  onClick,
}: {
  link: NavLink
  active: boolean
  index: number
  onClick: (page: PageId) => void
}) {
  return (
    <motion.button
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: Math.min(index * 0.04, 0.4), duration: 0.3 }}
      onClick={() => onClick(link.id)}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
        active
          ? 'bg-cyan/10 text-cyan glow-cyan'
          : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
      )}
    >
      <span>{link.label}</span>
      {active && <ChevronRight className="h-4 w-4" />}
    </motion.button>
  )
}
