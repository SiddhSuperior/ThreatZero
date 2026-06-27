'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Mail,
  MapPin,
  Clock,
  Send,
  Shield,
  AlertTriangle,
  ChevronDown,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { useToast } from '@/hooks/use-toast'

// ─── Animation Variants ──────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

// ─── FAQ Data ────────────────────────────────────────────────
const faqItems = [
  {
    question: 'Is ThreatZero free to use?',
    answer:
      'Yes! ThreatZero is completely free to use. We believe cybersecurity education should be accessible to everyone, which is why all our tools, learning materials, and features are available at no cost.',
  },
  {
    question: 'How accurate is the phishing detector?',
    answer:
      'Our phishing detector provides educational analysis using pattern matching algorithms. It examines URLs, email patterns, and common phishing indicators to give you a risk assessment. While it\'s a great learning tool, always exercise caution with suspicious content and consult security professionals for critical decisions.',
  },
  {
    question: 'Is my data stored?',
    answer:
      'No, all analysis happens locally in your browser. We don\'t store any of the emails, URLs, or passwords you check. Your privacy and security are our top priorities — what you analyze stays on your device.',
  },
  {
    question: 'Can I use this for my organization?',
    answer:
      'Yes! ThreatZero is perfect for security awareness training in organizations. Whether you\'re a small business, school, or enterprise, our interactive tools and learning modules can help train your team on cybersecurity best practices.',
  },
  {
    question: 'How often is content updated?',
    answer:
      'We regularly update our threat database and learning materials to keep pace with the ever-evolving cybersecurity landscape. New lessons, quiz questions, and threat patterns are added frequently to ensure you\'re always learning about the latest threats and defenses.',
  },
]

// ─── Contact Info Cards ──────────────────────────────────────
const contactInfo = [
  {
    icon: Mail,
    title: 'Email',
    value: 'support@threatzero.ai',
    color: '#00E5FF',
    bgColor: 'rgba(0, 229, 255, 0.1)',
  },
  {
    icon: MapPin,
    title: 'Location',
    value: 'Digital Platform — Available Worldwide',
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.1)',
  },
  {
    icon: Clock,
    title: 'Availability',
    value: '24/7 AI Assistant',
    color: '#22C55E',
    bgColor: 'rgba(34, 197, 94, 0.1)',
  },
]

// ─── Main Component ──────────────────────────────────────────
export default function ContactPage() {
  const { toast } = useToast()

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({})
  const [contactSubmitting, setContactSubmitting] = useState(false)

  // Scam report state
  const [scamForm, setScamForm] = useState({
    url: '',
    description: '',
  })
  const [scamErrors, setScamErrors] = useState<Record<string, string>>({})
  const [scamSubmitting, setScamSubmitting] = useState(false)

  // Validate email format
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  // Handle contact form submission
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errors: Record<string, string> = {}

    if (!contactForm.name.trim()) errors.name = 'Name is required'
    if (!contactForm.email.trim()) {
      errors.email = 'Email is required'
    } else if (!isValidEmail(contactForm.email)) {
      errors.email = 'Please enter a valid email address'
    }
    if (!contactForm.subject) errors.subject = 'Please select a subject'
    if (!contactForm.message.trim()) errors.message = 'Message is required'

    setContactErrors(errors)

    if (Object.keys(errors).length > 0) return

    setContactSubmitting(true)
    // Simulate submission
    setTimeout(() => {
      setContactSubmitting(false)
      setContactForm({ name: '', email: '', subject: '', message: '' })
      setContactErrors({})
      toast({
        title: 'Message Sent!',
        description: 'Thank you for reaching out. We\'ll get back to you within 24 hours.',
      })
    }, 1500)
  }

  // Handle scam report submission
  const handleScamSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errors: Record<string, string> = {}

    if (!scamForm.url.trim()) errors.url = 'Website URL is required'
    if (!scamForm.description.trim()) errors.description = 'Description is required'

    setScamErrors(errors)

    if (Object.keys(errors).length > 0) return

    setScamSubmitting(true)
    setTimeout(() => {
      setScamSubmitting(false)
      setScamForm({ url: '', description: '' })
      setScamErrors({})
      toast({
        title: 'Scam Reported',
        description: 'Thank you for reporting this scam. Our team will investigate it promptly.',
      })
    }, 1500)
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto max-w-6xl space-y-8 p-4 md:p-6 pt-24"
    >
      {/* ─── Header ─────────────────────────────────────────── */}
      <motion.section variants={itemVariants} className="py-6 text-center md:py-10">
        <h1 className="text-3xl font-bold md:text-5xl">
          <span className="gradient-text">Get in Touch</span>
        </h1>
        <p className="mt-3 text-muted-foreground md:text-lg">
          Have a question or want to report a scam? We&apos;re here to help.
        </p>
        <div className="neon-line mx-auto mt-6 max-w-xs" />
      </motion.section>

      {/* ─── Two Column Layout ──────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* ─── Left: Contact Form ──────────────────────────── */}
        <motion.section variants={itemVariants}>
          <Card className="glass h-full border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Send className="h-5 w-5 text-cyan" />
                <span className="gradient-text">Send Us a Message</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name" className="text-sm text-muted-foreground">
                    Name <span className="text-cyber-red">*</span>
                  </Label>
                  <Input
                    id="contact-name"
                    placeholder="Your full name"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="border-cyan/20 bg-slate-800/50 placeholder:text-muted-foreground/50 focus-visible:ring-cyan/30"
                  />
                  {contactErrors.name && (
                    <p className="text-xs text-cyber-red">{contactErrors.name}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <Label htmlFor="contact-email" className="text-sm text-muted-foreground">
                    Email <span className="text-cyber-red">*</span>
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="you@example.com"
                    value={contactForm.email}
                    onChange={(e) => setContactForm((prev) => ({ ...prev, email: e.target.value }))}
                    className="border-cyan/20 bg-slate-800/50 placeholder:text-muted-foreground/50 focus-visible:ring-cyan/30"
                  />
                  {contactErrors.email && (
                    <p className="text-xs text-cyber-red">{contactErrors.email}</p>
                  )}
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <Label className="text-sm text-muted-foreground">
                    Subject <span className="text-cyber-red">*</span>
                  </Label>
                  <Select
                    value={contactForm.subject}
                    onValueChange={(value) =>
                      setContactForm((prev) => ({ ...prev, subject: value }))
                    }
                  >
                    <SelectTrigger className="w-full border-cyan/20 bg-slate-800/50 focus:ring-cyan/30">
                      <SelectValue placeholder="Select a subject" />
                    </SelectTrigger>
                    <SelectContent className="border-cyan/20 bg-slate-900">
                      <SelectItem value="general">General Inquiry</SelectItem>
                      <SelectItem value="bug">Bug Report</SelectItem>
                      <SelectItem value="feature">Feature Request</SelectItem>
                      <SelectItem value="partnership">Partnership</SelectItem>
                    </SelectContent>
                  </Select>
                  {contactErrors.subject && (
                    <p className="text-xs text-cyber-red">{contactErrors.subject}</p>
                  )}
                </div>

                {/* Message */}
                <div className="space-y-1.5">
                  <Label htmlFor="contact-message" className="text-sm text-muted-foreground">
                    Message <span className="text-cyber-red">*</span>
                  </Label>
                  <Textarea
                    id="contact-message"
                    placeholder="Tell us how we can help..."
                    rows={5}
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                    className="border-cyan/20 bg-slate-800/50 placeholder:text-muted-foreground/50 focus-visible:ring-cyan/30"
                  />
                  {contactErrors.message && (
                    <p className="text-xs text-cyber-red">{contactErrors.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={contactSubmitting}
                  className="w-full bg-cyan text-slate-900 hover:bg-cyan/80"
                >
                  {contactSubmitting ? (
                    <span className="flex items-center gap-2">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="inline-block h-4 w-4 rounded-full border-2 border-slate-900 border-t-transparent"
                      />
                      Sending...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      Send Message
                    </span>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.section>

        {/* ─── Right Column ─────────────────────────────────── */}
        <motion.section variants={itemVariants} className="space-y-6">
          {/* Contact Cards */}
          <div className="space-y-3">
            {contactInfo.map((info, index) => {
              const IconComponent = info.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="glass border-0 transition-all duration-300 hover:scale-[1.01]">
                    <CardContent className="flex items-center gap-4 p-4">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: info.bgColor }}
                      >
                        <IconComponent className="h-5 w-5" style={{ color: info.color }} />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">{info.title}</p>
                        <p className="text-sm font-medium">{info.value}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>

          {/* Report Scam */}
          <Card className="glass border-0 glow-red">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <AlertTriangle className="h-5 w-5 text-cyber-red" />
                <span className="text-cyber-red">Report a Scam</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleScamSubmit} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="scam-url" className="text-sm text-muted-foreground">
                    Website URL <span className="text-cyber-red">*</span>
                  </Label>
                  <Input
                    id="scam-url"
                    placeholder="https://suspicious-site.com"
                    value={scamForm.url}
                    onChange={(e) => setScamForm((prev) => ({ ...prev, url: e.target.value }))}
                    className="border-cyber-red/20 bg-slate-800/50 placeholder:text-muted-foreground/50 focus-visible:ring-cyber-red/30"
                  />
                  {scamErrors.url && (
                    <p className="text-xs text-cyber-red">{scamErrors.url}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="scam-description" className="text-sm text-muted-foreground">
                    Description <span className="text-cyber-red">*</span>
                  </Label>
                  <Textarea
                    id="scam-description"
                    placeholder="Describe the scam..."
                    rows={3}
                    value={scamForm.description}
                    onChange={(e) => setScamForm((prev) => ({ ...prev, description: e.target.value }))}
                    className="border-cyber-red/20 bg-slate-800/50 placeholder:text-muted-foreground/50 focus-visible:ring-cyber-red/30"
                  />
                  {scamErrors.description && (
                    <p className="text-xs text-cyber-red">{scamErrors.description}</p>
                  )}
                </div>
                <Button
                  type="submit"
                  disabled={scamSubmitting}
                  className="w-full bg-cyber-red text-white hover:bg-cyber-red/80"
                >
                  {scamSubmitting ? (
                    <span className="flex items-center gap-2">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent"
                      />
                      Reporting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Report Scam
                    </span>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.section>
      </div>

      {/* ─── FAQ Section ────────────────────────────────────── */}
      <motion.section variants={itemVariants}>
        <Card className="glass border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Shield className="h-6 w-6 text-cyan" />
              <span className="gradient-text">Frequently Asked Questions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqItems.map((item, index) => (
                <AccordionItem
                  key={index}
                  value={`faq-${index}`}
                  className="border-cyan/10"
                >
                  <AccordionTrigger className="text-left text-sm font-medium hover:text-cyan hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </motion.section>
    </motion.div>
  )
}
