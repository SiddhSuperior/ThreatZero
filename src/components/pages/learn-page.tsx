'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import {
  Lock,
  Users,
  Fish,
  Bug,
  DollarSign,
  Network,
  Wifi,
  Smartphone,
  Shield,
  Globe,
  Search,
  BookOpen,
  CheckCircle2,
  X,
  Lightbulb,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { learnTopics, type LearnTopic } from '@/data/learn-topics'
import { useUserProgress } from '@/hooks/use-user-progress'

// ─── Icon Mapping ───────────────────────────────────────────
const iconMap: Record<string, React.ElementType> = {
  Lock,
  Users,
  Fish,
  Bug,
  DollarSign,
  Network,
  Wifi,
  Smartphone,
  Shield,
  Globe,
}

// ─── Animation Variants ─────────────────────────────────────
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
}

// ─── Topic Detail Dialog ────────────────────────────────────
function TopicDetailDialog({
  topic,
  open,
  onOpenChange,
}: {
  topic: LearnTopic | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  if (!topic) return null

  const IconComponent = iconMap[topic.icon] || Shield

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-strong border-border/50 max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div
              className="flex items-center justify-center w-12 h-12 rounded-xl"
              style={{
                backgroundColor: `${topic.color}15`,
                border: `1px solid ${topic.color}30`,
              }}
            >
              <IconComponent className="w-6 h-6" style={{ color: topic.color }} />
            </div>
            <DialogTitle className="text-xl font-bold text-foreground">
              {topic.title}
            </DialogTitle>
          </div>
          <DialogDescription className="sr-only">
            Detailed information about {topic.title}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-2">
          {/* Detailed Content */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-cyan" />
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                Overview
              </h3>
            </div>
            <p className="text-muted-foreground leading-relaxed text-sm">
              {topic.detailedContent}
            </p>
          </div>

          {/* Neon separator */}
          <div className="neon-line" />

          {/* Tips */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-cyber-amber" />
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                Key Tips
              </h3>
            </div>
            <ul className="space-y-2.5">
              {topic.tips.map((tip, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  className="flex items-start gap-3 text-sm"
                >
                  <CheckCircle2
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: topic.color }}
                  />
                  <span className="text-muted-foreground">{tip}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Close Button */}
          <Button
            onClick={() => onOpenChange(false)}
            className="w-full"
            style={{
              background: `linear-gradient(135deg, ${topic.color}, ${topic.color}99)`,
              color: '#020617',
            }}
          >
            Got It
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── Topic Card ─────────────────────────────────────────────
function TopicCard({
  topic,
  onLearnMore,
  isRead = false,
}: {
  topic: LearnTopic
  onLearnMore: (topic: LearnTopic) => void
  isRead?: boolean
}) {
  const IconComponent = iconMap[topic.icon] || Shield

  return (
    <motion.div variants={cardVariants}>
      <Card
        className="glass group relative overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1"
        style={{
          borderLeft: `3px solid ${topic.color}`,
        }}
        onClick={() => onLearnMore(topic)}
      >
        <CardContent className="p-6">
          {/* Read indicator */}
          {isRead && (
            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-cyber-green/15 px-2 py-0.5 text-[10px] font-medium text-cyber-green border border-cyber-green/30">
              <CheckCircle2 className="h-3 w-3" />
              Read
            </div>
          )}

          {/* Icon */}
          <div
            className="hover-lift-icon flex items-center justify-center w-12 h-12 rounded-xl mb-4 transition-transform duration-300 group-hover:scale-110"
            style={{
              backgroundColor: `${topic.color}15`,
              border: `1px solid ${topic.color}30`,
            }}
          >
            <IconComponent className="w-6 h-6" style={{ color: topic.color }} />
          </div>

          {/* Title */}
          <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-cyan transition-colors">
            {topic.title}
          </h3>

          {/* Description */}
          <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-3">
            {topic.description}
          </p>

          {/* Tags */}
          <div className="flex items-center justify-between">
            <Badge
              variant="outline"
              className="text-xs"
              style={{
                borderColor: `${topic.color}40`,
                color: topic.color,
              }}
            >
              {topic.tips.length} tips
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs gap-1.5 hover:text-cyan"
              style={{ color: topic.color }}
            >
              Learn More
              <motion.span
                className="inline-block"
                whileHover={{ x: 4 }}
              >
                →
              </motion.span>
            </Button>
          </div>
        </CardContent>

        {/* Hover glow effect */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${topic.color}08, transparent 70%)`,
          }}
        />
      </Card>
    </motion.div>
  )
}

// ─── Main Learn Page ────────────────────────────────────────
export default function LearnPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTopic, setSelectedTopic] = useState<LearnTopic | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const { progress, recordTopicRead, hydrated } = useUserProgress()

  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return learnTopics
    const query = searchQuery.toLowerCase()
    return learnTopics.filter(
      (topic) =>
        topic.title.toLowerCase().includes(query) ||
        topic.description.toLowerCase().includes(query)
    )
  }, [searchQuery])

  const handleLearnMore = (topic: LearnTopic) => {
    setSelectedTopic(topic)
    setDialogOpen(true)
    recordTopicRead(topic.id)
  }

  const readSet = new Set(progress.topicsRead)

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-24">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
          <span className="gradient-text">Cybersecurity Learning Hub</span>
        </h1>
        <div className="neon-line w-32 mx-auto mb-4" />
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Explore essential cybersecurity topics and build your knowledge to stay
          safe in the digital world.
        </p>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="max-w-md mx-auto mb-10"
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 glass-strong border-border/50 focus:border-cyan/50"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Results count */}
      {searchQuery && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-muted-foreground text-sm mb-6"
        >
          {filteredTopics.length} topic{filteredTopics.length !== 1 ? 's' : ''} found
        </motion.p>
      )}

      {/* Topics Grid */}
      <AnimatePresence mode="wait">
        {filteredTopics.length > 0 ? (
          <motion.div
            key="grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredTopics.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                onLearnMore={handleLearnMore}
                isRead={hydrated && readSet.has(topic.id)}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Search className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">
              No topics found matching &quot;{searchQuery}&quot;
            </p>
            <Button
              variant="link"
              className="text-cyan mt-2"
              onClick={() => setSearchQuery('')}
            >
              Clear search
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Topic Detail Dialog */}
      <TopicDetailDialog
        topic={selectedTopic}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </section>
  )
}
