'use client'

import { motion } from 'framer-motion'
import { Mail, Github, Twitter, Linkedin, ExternalLink } from 'lucide-react'
import Image from 'next/image'
import { useAppStore, type PageId } from '@/store/app-store'
import { Separator } from '@/components/ui/separator'

interface FooterLink {
  id: PageId
  label: string
}

const quickLinks: FooterLink[] = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'phishing', label: 'Phishing Detector' },
  { id: 'password', label: 'Password Checker' },
  { id: 'quiz', label: 'Quiz' },
]

const resourceLinks: FooterLink[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'sos', label: 'Cyber SOS' },
  { id: 'assistant', label: 'AI Assistant' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'settings', label: 'Settings' },
]

const legalLinks = [
  { label: 'Privacy Policy', href: '#' },
  { label: 'Terms of Service', href: '#' },
]

const socialLinks = [
  { icon: Twitter, label: 'Twitter', href: '#' },
  { icon: Github, label: 'GitHub', href: '#' },
  { icon: Linkedin, label: 'LinkedIn', href: '#' },
]

export function Footer() {
  const { setCurrentPage } = useAppStore()

  const handleLinkClick = (page: PageId) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative mt-auto glass-strong overflow-hidden">
      {/* Cyber divider at top */}
      <div className="divider-cyber" aria-hidden="true" />
      {/* Subtle purple radial overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30 bg-radial-purple"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="sm:col-span-2 lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-2.5 mb-4"
            >
              <Image
                src="/logo.png"
                alt="ThreatZero Logo"
                width={32}
                height={32}
              />
              <span className="gradient-text text-glow-soft text-xl font-bold">ThreatZero</span>
            </motion.div>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6 max-w-xs">
              AI-powered cybersecurity awareness platform. Stay one step ahead of cyber threats with interactive learning and intelligent security tools.
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="hover-scale-105 flex items-center justify-center w-9 h-9 rounded-lg bg-white/5 border border-cyan/10 text-muted-foreground hover:text-cyan hover:border-cyan/30 hover:bg-cyan/5 transition-all duration-200"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h3 className="text-foreground font-semibold mb-4 text-sm uppercase tracking-wider">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => handleLinkClick(link.id)}
                    className="text-muted-foreground text-sm hover:text-cyan transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <ExternalLink className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Resources */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h3 className="text-foreground font-semibold mb-4 text-sm uppercase tracking-wider">
              Resources
            </h3>
            <ul className="space-y-2.5">
              {resourceLinks.map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => handleLinkClick(link.id)}
                    className="text-muted-foreground text-sm hover:text-cyan transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <ExternalLink className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Legal & Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h3 className="text-foreground font-semibold mb-4 text-sm uppercase tracking-wider">
              Legal
            </h3>
            <ul className="space-y-2.5">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-muted-foreground text-sm hover:text-cyan transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <Separator className="my-4 bg-cyan/10" />
            <h3 className="text-foreground font-semibold mb-3 text-sm uppercase tracking-wider">
              Contact
            </h3>
            <a
              href="mailto:contact@threatzero.io"
              className="flex items-center gap-2 text-muted-foreground text-sm hover:text-cyan transition-colors duration-200"
            >
              <Mail className="h-4 w-4" />
              contact@threatzero.io
            </a>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <Separator className="my-8 bg-cyan/10" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-xs">
            &copy; {new Date().getFullYear()} ThreatZero. All rights reserved.
          </p>
          <p className="text-muted-foreground text-xs flex items-center gap-1.5">
            Powered by
            <span className="text-cyan font-medium">AI</span>
            &middot;
            Securing the digital world
          </p>
        </div>
      </div>
    </footer>
  )
}
