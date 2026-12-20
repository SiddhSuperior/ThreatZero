'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { useAppStore, type PageId } from '@/store/app-store'
import {
  Home,
  GraduationCap,
  Search,
  Lock,
  Brain,
  LayoutDashboard,
  MessageSquare,
  Info,
  Mail,
  Wrench,
  Globe2,
  Newspaper,
  BookMarked,
  Target,
  Settings,
  Siren,
} from 'lucide-react'

interface CommandEntry {
  id: PageId
  label: string
  description: string
  icon: React.ElementType
  keywords: string
}

const commands: CommandEntry[] = [
  { id: 'home', label: 'Home', description: 'Main landing page', icon: Home, keywords: 'home main landing start' },
  { id: 'learn', label: 'Learn', description: 'Cybersecurity learning hub', icon: GraduationCap, keywords: 'learn education topics lessons' },
  { id: 'glossary', label: 'Glossary', description: 'Security terms encyclopedia', icon: BookMarked, keywords: 'glossary terms definitions encyclopedia' },
  { id: 'phishing', label: 'Phishing Detector', description: 'Analyze emails and URLs for phishing', icon: Search, keywords: 'phishing detector email url analyze' },
  { id: 'password', label: 'Password Checker', description: 'Test password strength', icon: Lock, keywords: 'password strength checker entropy' },
  { id: 'quiz', label: 'Cyber Quiz', description: 'Test your cybersecurity knowledge', icon: Brain, keywords: 'quiz test questions knowledge' },
  { id: 'tools', label: 'Security Tools', description: 'Breach checker, hash tools, and more', icon: Wrench, keywords: 'tools breach hash generator security utility' },
  { id: 'threatmap', label: 'Threat Map', description: 'Live global threat radar', icon: Globe2, keywords: 'threat map radar attacks live global' },
  { id: 'simulator', label: 'Threat Simulator', description: 'Interactive attack scenarios', icon: Target, keywords: 'simulator scenario attack defense decision' },
  { id: 'sos', label: 'Cyber SOS', description: 'Step-by-step incident recovery checklists', icon: Siren, keywords: 'sos emergency incident recovery hacked otp fraud malware 1930 cybercrime help' },
  { id: 'news', label: 'Cyber News', description: 'Threat intelligence feed', icon: Newspaper, keywords: 'news intelligence cve advisory breach' },
  { id: 'dashboard', label: 'Dashboard', description: 'Security dashboard with stats', icon: LayoutDashboard, keywords: 'dashboard stats charts progress' },
  { id: 'assistant', label: 'AI Assistant', description: 'Chat with AI security assistant', icon: MessageSquare, keywords: 'ai assistant chat bot help' },
  { id: 'about', label: 'About', description: 'About ThreatZero platform', icon: Info, keywords: 'about mission vision team' },
  { id: 'contact', label: 'Contact', description: 'Get in touch with us', icon: Mail, keywords: 'contact email support help' },
  { id: 'settings', label: 'Settings', description: 'Account & preferences', icon: Settings, keywords: 'settings preferences profile theme notifications' },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const { setCurrentPage } = useAppStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSelect = (page: PageId) => {
    setCurrentPage(page)
    setOpen(false)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
        className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-800/40 border border-cyan/10 text-xs text-muted-foreground hover:border-cyan/20 hover:text-foreground transition-all duration-200"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Search...</span>
        <kbd className="kbd ml-2">⌘K</kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search pages and features..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Pages">
            {commands.map((cmd) => (
              <CommandItem
                key={cmd.id}
                value={`${cmd.label} ${cmd.description} ${cmd.keywords}`}
                onSelect={() => handleSelect(cmd.id)}
                className="cursor-pointer"
              >
                <cmd.icon className="mr-2 h-4 w-4 text-cyan" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{cmd.label}</span>
                  <span className="text-xs text-muted-foreground">{cmd.description}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
