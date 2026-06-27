'use client'

import { useAppStore } from '@/store/app-store'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { AnimatedBackground } from '@/components/animated-background'
import { HomePage } from '@/components/pages/home-page'
import LearnPage from '@/components/pages/learn-page'
import PhishingDetector from '@/components/pages/phishing-detector'
import PasswordChecker from '@/components/pages/password-checker'
import QuizPage from '@/components/pages/quiz-page'
import DashboardPage from '@/components/pages/dashboard-page'
import AIAssistant from '@/components/pages/ai-assistant'
import AboutPage from '@/components/pages/about-page'
import ContactPage from '@/components/pages/contact-page'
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
      <AnimatedBackground />
      <Navbar />
      <main className="flex-1 relative z-10">
        <PageRenderer />
      </main>
      <Footer />
    </div>
  )
}
