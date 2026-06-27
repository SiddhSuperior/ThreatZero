'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Shield, Lock, Eye, Terminal, Code, Wifi } from 'lucide-react'

interface FloatingIcon {
  id: number
  icon: React.ElementType
  x: number
  y: number
  size: number
  duration: number
  delay: number
  opacity: number
}

const iconComponents = [Shield, Lock, Eye, Terminal, Code, Wifi]

function generateIcons(): FloatingIcon[] {
  const icons: FloatingIcon[] = []
  for (let i = 0; i < 12; i++) {
    icons.push({
      id: i,
      icon: iconComponents[i % iconComponents.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 16 + Math.random() * 24,
      duration: 20 + Math.random() * 30,
      delay: Math.random() * 5,
      opacity: 0.04 + Math.random() * 0.06,
    })
  }
  return icons
}

interface Particle {
  id: number
  x: number
  y: number
  size: number
  duration: number
  delay: number
}

function generateParticles(): Particle[] {
  const particles: Particle[] = []
  for (let i = 0; i < 50; i++) {
    particles.push({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1 + Math.random() * 2,
      duration: 3 + Math.random() * 4,
      delay: Math.random() * 5,
    })
  }
  return particles
}

export function AnimatedBackground() {
  const icons = useMemo(() => generateIcons(), [])
  const particles = useMemo(() => generateParticles(), [])

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Cyber Grid Overlay */}
      <div className="absolute inset-0 cyber-grid" />

      {/* Gradient Orbs */}
      <motion.div
        className="absolute top-1/4 -left-1/4 w-[600px] h-[600px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(0,229,255,0.06) 0%, transparent 70%)',
        }}
        animate={{
          x: [0, 50, 0],
          y: [0, -30, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute bottom-1/4 -right-1/4 w-[600px] h-[600px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)',
        }}
        animate={{
          x: [0, -40, 0],
          y: [0, 40, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(6,182,212,0.03) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Floating Cyber Icons */}
      {icons.map((item) => (
        <motion.div
          key={`icon-${item.id}`}
          className="absolute text-cyan"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            opacity: item.opacity,
          }}
          animate={{
            x: [0, 30, -20, 10, 0],
            y: [0, -40, 20, -10, 0],
            rotate: [0, 10, -10, 5, 0],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <item.icon style={{ width: item.size, height: item.size }} />
        </motion.div>
      ))}

      {/* Particles */}
      {particles.map((particle) => (
        <motion.div
          key={`particle-${particle.id}`}
          className="absolute rounded-full bg-cyan"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            opacity: [0, 0.4, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Scan Line Effect */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute left-0 right-0 h-[2px]"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(0,229,255,0.1), transparent)',
          }}
          animate={{
            top: ['-2px', '100%'],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </div>

      {/* Vignette Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(2,6,23,0.5) 100%)',
        }}
      />
    </div>
  )
}
