'use client'

import * as React from 'react'
import { Moon, Sun, Monitor } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => setMounted(true), [])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-lg border border-cyan/20 bg-slate-900/40 hover:bg-slate-800/60 hover:border-cyan/40 focus-glow"
          aria-label="Toggle theme"
        >
          {!mounted ? (
            <Monitor className="h-4 w-4 text-cyan" />
          ) : (
            <>
              <Sun className="h-4 w-4 rotate-0 scale-100 text-amber-400 transition-all dark:-rotate-90 dark:scale-0 dark:text-cyan" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 text-cyan transition-all dark:rotate-0 dark:scale-100" />
            </>
          )}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="glass-strong border-cyan/20 bg-slate-900/95"
      >
        <DropdownMenuItem
          onClick={() => setTheme('light')}
          className={`cursor-pointer gap-2 ${theme === 'light' ? 'bg-cyan/10 text-cyan' : ''}`}
        >
          <Sun className="h-4 w-4" /> Light
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme('dark')}
          className={`cursor-pointer gap-2 ${theme === 'dark' ? 'bg-cyan/10 text-cyan' : ''}`}
        >
          <Moon className="h-4 w-4" /> Dark
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme('system')}
          className={`cursor-pointer gap-2 ${theme === 'system' ? 'bg-cyan/10 text-cyan' : ''}`}
        >
          <Monitor className="h-4 w-4" /> System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
