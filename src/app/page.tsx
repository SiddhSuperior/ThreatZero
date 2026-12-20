'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/store/app-store'
import { useProgressStore } from '@/store/progress-store'
import { useAchievements } from '@/hooks/use-achievements'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { AnimatedBackground } from '@/components/animated-background'
import { ScrollToTop } from '@/components/scroll-to-top'
import { AchievementToast } from '@/components/achievement-toast'
import { HomePage } from '@/components/pages/home-page'
import LearnPage from '@/components/pages/learn-page'
import PhishingDetector from '@/components/pages/phishing-detector'
import PasswordChecker from '@/components/pages/password-checker'
import QuizPage from '@/components/pages/quiz-page'
import DashboardPage from '@/components/pages/dashboard-page'
import AIAssistant from '@/components/pages/ai-assistant'
import AboutPage from '@/components/pages/about-page'
import ContactPage from '@/components/pages/contact-page'
import SecurityToolsPage from '@/components/pages/security-tools-page'
import ThreatMapPage from '@/components/pages/threat-map-page'
import NewsPage from '@/components/pages/news-page'
import GlossaryPage from '@/components/pages/glossary-page'
import SimulatorPage from '@/components/pages/simulator-page'
import SosPage from '@/components/pages/sos-page'
import SettingsPage from '@/components/pages/settings-page'
import { Preloader } from '@/components/preloader'
import { AnimatePresence, motion } from 'framer-motion'

function PageRenderer() {
  const currentPage = useAppStore((s) => s.currentPage)

  const pages: Record<string, React.ReactNode> = {
    home: <HomePage />,
    learn: <LearnPage />,
    phishing: <PhishingDetector />,
    password: <PasswordChecker />,
    quiz: <QuizPage />,
    dashboard: <DashboardPage />,
    assistant: <AIAssistant />,
    about: <AboutPage />,
    contact: <ContactPage />,
    tools: <SecurityToolsPage />,
    threatmap: <ThreatMapPage />,
    news: <NewsPage />,
    glossary: <GlossaryPage />,
    simulator: <SimulatorPage />,
    sos: <SosPage />,
    settings: <SettingsPage />,
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentPage}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        {pages[currentPage] || <HomePage />}
      </motion.div>
    </AnimatePresence>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col relative">
      <Preloader />
      <AnimatedBackground />
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main-content" className="flex-1 relative z-10">
        <PageRenderer />
      </main>
      <Footer />
      <ScrollToTop />
      <AchievementToast />
      <AchievementWatcher />
    </div>
  )
}

/**
 * Helper component that mounts the achievement-checking hook and the
 * streak-update effect exactly once at the app root.
 */
function AchievementWatcher() {
  useAchievements()
  const updateStreak = useProgressStore((s) => s.updateStreak)

  useEffect(() => {
    // Run once on mount — avoids SSR/localStorage access during prerender.
    updateStreak()
  }, [updateStreak])

  return null
}
