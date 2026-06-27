'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, Send, Bot, User } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { findAIResponse } from '@/data/ai-responses'
import { useUserProgress } from '@/hooks/use-user-progress'

// ─── Types ───────────────────────────────────────────────────
interface ChatMessage {
  id: string
  role: 'user' | 'ai'
  content: string
  timestamp: Date
}

// ─── Format AI Response ──────────────────────────────────────
function formatAIResponse(text: string) {
  const lines = text.split('\n')
  const elements: React.ReactNode[] = []

  lines.forEach((line, index) => {
    if (line.startsWith('•') || line.startsWith('-')) {
      const content = line.replace(/^[•-]\s*/, '')
      elements.push(
        <li key={index} className="ml-3 list-disc text-sm leading-relaxed text-slate-300">
          {formatBoldText(content)}
        </li>
      )
    } else if (/^\d+\./.test(line)) {
      const content = line.replace(/^\d+\.\s*/, '')
      elements.push(
        <li key={index} className="ml-3 list-decimal text-sm leading-relaxed text-slate-300">
          {formatBoldText(content)}
        </li>
      )
    } else if (line.trim() === '') {
      elements.push(<div key={index} className="h-2" />)
    } else {
      elements.push(
        <p key={index} className="text-sm leading-relaxed text-slate-300">
          {formatBoldText(line)}
        </p>
      )
    }
  })

  return elements
}

function formatBoldText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <span key={i} className="font-semibold text-cyan">
          {part.slice(2, -2)}
        </span>
      )
    }
    return part
  })
}

// ─── Typing Indicator ────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan/20">
        <Shield className="h-4 w-4 text-cyan" />
      </div>
      <div className="glass rounded-2xl rounded-bl-sm px-4 py-3">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-2 w-2 rounded-full bg-cyan/60"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Suggested Questions ─────────────────────────────────────
const suggestedQuestions = [
  'What is phishing?',
  'How can I secure my account?',
  'What is ransomware?',
  'How do VPNs work?',
  'How can I create a strong password?',
]

// ─── Main Component ──────────────────────────────────────────
export default function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const { recordToolUsed } = useUserProgress()
  const hasRecordedAiUse = useRef(false)

  // Welcome message on mount
  useEffect(() => {
    const welcomeMessage: ChatMessage = {
      id: 'welcome',
      role: 'ai',
      content:
        "Hello! I'm your AI Cybersecurity Assistant. I'm here to help you understand cybersecurity concepts and stay safe online.\n\n**I can help you with:**\n• Understanding phishing and how to spot it\n• Creating strong passwords and securing accounts\n• Learning about malware, ransomware, and viruses\n• Network security and VPN guidance\n• Data privacy best practices\n• Safe browsing habits\n\nJust ask me any cybersecurity question, or try one of the suggested topics below!",
      timestamp: new Date(),
    }
    setMessages([welcomeMessage])
  }, [])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const sendMessage = (text: string) => {
    if (!text.trim() || isTyping) return

    // Record AI usage for achievements (once per session)
    if (!hasRecordedAiUse.current) {
      hasRecordedAiUse.current = true
      recordToolUsed('ai-assistant')
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    // Simulate AI thinking
    const thinkingTime = 1000 + Math.random() * 1000
    setTimeout(() => {
      const aiResponse = findAIResponse(text)
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        content: aiResponse,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiMessage])
      setIsTyping(false)
    }, thinkingTime)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto flex h-[calc(100vh-6rem)] max-w-4xl flex-col p-4 md:p-6 pt-24"
    >
      {/* ─── Chat Header ───────────────────────────────────── */}
      <Card className="glass-strong border-0">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-cyan/20">
              <Bot className="h-5 w-5 text-cyan" />
              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-slate-900 bg-cyber-green" />
            </div>
            <div>
              <CardTitle className="text-lg">
                <span className="gradient-text">AI Security Assistant</span>
              </CardTitle>
              <p className="text-xs text-cyber-green">Online — Ready to help</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* ─── Chat Messages Area ────────────────────────────── */}
      <Card className="glass mt-3 flex flex-1 flex-col border-0 overflow-hidden">
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-4"
        >
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex items-end gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'ai' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan/20">
                    <Shield className="h-4 w-4 text-cyan" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'rounded-br-sm bg-cyan/20 text-foreground'
                      : 'glass rounded-bl-sm'
                  }`}
                >
                  {message.role === 'ai' ? (
                    <div className="space-y-0.5">{formatAIResponse(message.content)}</div>
                  ) : (
                    <p className="text-sm leading-relaxed">{message.content}</p>
                  )}
                  <p className={`mt-1.5 text-[10px] ${message.role === 'user' ? 'text-cyan/60' : 'text-muted-foreground'}`}>
                    {formatTime(message.timestamp)}
                  </p>
                </div>
                {message.role === 'user' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyber-purple/20">
                    <User className="h-4 w-4 text-cyber-purple" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <TypingIndicator />
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ─── Suggested Questions ─────────────────────────── */}
        {messages.length <= 2 && !isTyping && (
          <div className="border-t border-cyan/10 p-3">
            <p className="mb-2 text-xs text-muted-foreground">Suggested questions:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question) => (
                <Button
                  key={question}
                  variant="outline"
                  size="sm"
                  className="border-cyan/20 bg-cyan/5 text-xs text-cyan hover:bg-cyan/15 hover:text-cyan"
                  onClick={() => sendMessage(question)}
                >
                  {question}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* ─── Message Input ────────────────────────────────── */}
        <form onSubmit={handleSubmit} className="border-t border-cyan/10 p-3">
          <div className="flex items-center gap-2">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a cybersecurity question..."
              className="flex-1 border-cyan/20 bg-slate-800/50 text-sm placeholder:text-muted-foreground focus-visible:ring-cyan/30"
              disabled={isTyping}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isTyping}
              className="h-9 w-9 bg-cyan text-slate-900 hover:bg-cyan/80"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </Card>
    </motion.div>
  )
}
