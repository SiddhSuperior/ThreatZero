'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield } from 'lucide-react'

export function Preloader() {
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1400)
    return () => clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="preloader-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="relative flex flex-col items-center gap-6">
            {/* Rotating rings */}
            <div className="relative h-24 w-24 rounded-full ring-pulse">
              <div className="absolute inset-0 rounded-full border-2 border-cyan/20" />
              <div className="absolute inset-0 rounded-full border-t-2 border-cyan animate-cyber-spin" />
              <div
                className="absolute inset-2 rounded-full border-b-2 border-purple animate-cyber-spin"
                style={{ animationDuration: '1.8s', animationDirection: 'reverse' }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Shield className="h-8 w-8 text-cyan animate-pulse-glow" />
              </div>
            </div>

            {/* Brand */}
            <div className="text-center">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-2xl font-bold tracking-tight"
              >
                <span className="gradient-text">ThreatZero</span>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-1 text-xs uppercase tracking-[0.3em] text-cyan/70"
              >
                Initializing Security
              </motion.div>
            </div>

            {/* Loading bar */}
            <div className="h-0.5 w-48 overflow-hidden rounded-full bg-slate-800">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan to-purple"
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
              />
            </div>

            {/* Secure connection initialization text */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground flex items-center"
            >
              <span>INITIALIZING SECURE CONNECTION</span>
              <span className="animate-caret ml-0.5 text-cyan">_</span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
