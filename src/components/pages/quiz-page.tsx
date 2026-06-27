'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Clock,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  ChevronRight,
  Brain,
  Target,
  Zap,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { quizQuestions, type QuizQuestion } from '@/data/quiz-questions'
import { useUserProgress } from '@/hooks/use-user-progress'
import { useProgressStore } from '@/store/progress-store'

// ─── Types ──────────────────────────────────────────────────
type QuizPhase = 'start' | 'question' | 'answered' | 'results'

interface Answer {
  questionId: number
  selectedOption: number
  correct: boolean
}

// ─── Animated Counter ───────────────────────────────────────
function AnimatedCounter({
  value,
  duration = 1500,
}: {
  value: number
  duration?: number
}) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let start = 0
    const increment = value / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= value) {
        setCount(value)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [value, duration])

  return <span>{count}</span>
}

// ─── Timer Circle ───────────────────────────────────────────
function TimerCircle({ seconds, maxSeconds }: { seconds: number; maxSeconds: number }) {
  const radius = 24
  const circumference = 2 * Math.PI * radius
  const progress = seconds / maxSeconds
  const offset = circumference - progress * circumference

  const color = seconds > 20 ? '#22C55E' : seconds > 10 ? '#F59E0B' : '#EF4444'

  return (
    <div className="relative w-14 h-14">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="3"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease',
            filter: `drop-shadow(0 0 4px ${color}80)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-bold" style={{ color }}>
          {seconds}
        </span>
      </div>
    </div>
  )
}

// ─── Option Label Map ───────────────────────────────────────
const optionLabels = ['A', 'B', 'C', 'D']

// ─── Start Screen ───────────────────────────────────────────
function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="text-center"
    >
      <Card className="glass-strong border-border/50 max-w-lg mx-auto">
        <CardContent className="p-8 sm:p-10 space-y-6">
          {/* Icon */}
          <motion.div
            className="mx-auto w-20 h-20 rounded-2xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.15), rgba(139, 92, 246, 0.15))',
              border: '1px solid rgba(0, 229, 255, 0.2)',
            }}
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <Brain className="w-10 h-10 text-cyan" />
          </motion.div>

          {/* Title */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Cybersecurity Quiz
            </h2>
            <p className="text-muted-foreground">
              Test your knowledge and learn how to stay safe online.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="glass rounded-lg p-3">
              <Target className="w-4 h-4 text-cyan mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{quizQuestions.length}</p>
              <p className="text-xs text-muted-foreground">Questions</p>
            </div>
            <div className="glass rounded-lg p-3">
              <Clock className="w-4 h-4 text-cyber-amber mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">30s</p>
              <p className="text-xs text-muted-foreground">Per Question</p>
            </div>
            <div className="glass rounded-lg p-3">
              <Zap className="w-4 h-4 text-cyber-purple mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">2</p>
              <p className="text-xs text-muted-foreground">Difficulty Levels</p>
            </div>
          </div>

          {/* Start Button */}
          <Button
            onClick={onStart}
            className="w-full gap-2 text-base py-5"
            style={{
              background: 'linear-gradient(135deg, #00E5FF, #8B5CF6)',
              color: '#020617',
            }}
          >
            <Play className="w-5 h-5" />
            Start Quiz
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Question Screen ────────────────────────────────────────
function QuestionScreen({
  question,
  questionIndex,
  totalQuestions,
  timeLeft,
  onAnswer,
  answered,
  selectedOption,
}: {
  question: QuizQuestion
  questionIndex: number
  totalQuestions: number
  timeLeft: number
  onAnswer: (optionIndex: number) => void
  answered: boolean
  selectedOption: number | null
}) {
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="glass-strong card-glow-purple border-border/50 max-w-2xl mx-auto">
        <CardContent className="p-6 sm:p-8 space-y-6">
          {/* Header: Question number, timer, progress */}
          <div className="flex items-center justify-between">
            <Badge
              variant="outline"
              className={`text-xs ${
                question.difficulty === 'easy'
                  ? 'border-cyber-green/30 text-cyber-green'
                  : 'border-cyber-amber/30 text-cyber-amber'
              }`}
            >
              {question.difficulty === 'easy' ? 'Easy' : 'Medium'}
            </Badge>
            <TimerCircle seconds={timeLeft} maxSeconds={30} />
          </div>

          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Question {questionIndex + 1} of {totalQuestions}</span>
              <span>{Math.round(((questionIndex + 1) / totalQuestions) * 100)}%</span>
            </div>
            <Progress value={((questionIndex + 1) / totalQuestions) * 100} className="h-1.5" />
          </div>

          {/* Question text */}
          <h2 className="text-lg sm:text-xl font-bold text-foreground leading-relaxed">
            {question.question}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {question.options.map((option, index) => {
              const isSelected = selectedOption === index
              const isCorrect = index === question.correctAnswer
              const showResult = answered

              let borderColor = 'border-border/30'
              let bgColor = 'transparent'
              let textColor = 'text-foreground'

              if (showResult) {
                if (isCorrect) {
                  borderColor = 'border-cyber-green/50'
                  bgColor = 'rgba(34, 197, 94, 0.08)'
                  textColor = 'text-cyber-green'
                } else if (isSelected && !isCorrect) {
                  borderColor = 'border-cyber-red/50'
                  bgColor = 'rgba(239, 68, 68, 0.08)'
                  textColor = 'text-cyber-red'
                } else {
                  borderColor = 'border-border/20'
                  textColor = 'text-muted-foreground'
                }
              } else if (isSelected) {
                borderColor = 'border-cyan/50'
                bgColor = 'rgba(0, 229, 255, 0.08)'
                textColor = 'text-cyan'
              }

              return (
                <motion.button
                  key={index}
                  onClick={() => !answered && onAnswer(index)}
                  disabled={answered}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center gap-4 ${textColor}`}
                  style={{
                    borderColor,
                    backgroundColor: bgColor,
                  }}
                  whileHover={!answered ? { scale: 1.01, x: 4 } : {}}
                  whileTap={!answered ? { scale: 0.99 } : {}}
                >
                  {/* Option label */}
                  <span
                    className="flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold shrink-0"
                    style={{
                      backgroundColor: showResult
                        ? isCorrect
                          ? 'rgba(34, 197, 94, 0.2)'
                          : isSelected && !isCorrect
                            ? 'rgba(239, 68, 68, 0.2)'
                            : 'rgba(255,255,255,0.05)'
                        : 'rgba(0, 229, 255, 0.1)',
                      border: `1px solid ${showResult ? (isCorrect ? 'rgba(34, 197, 94, 0.3)' : isSelected && !isCorrect ? 'rgba(239, 68, 68, 0.3)' : 'rgba(255,255,255,0.1)') : 'rgba(0, 229, 255, 0.2)'}`,
                      color: showResult
                        ? isCorrect
                          ? '#22C55E'
                          : isSelected && !isCorrect
                            ? '#EF4444'
                            : '#94a3b8'
                        : '#00E5FF',
                    }}
                  >
                    {optionLabels[index]}
                  </span>
                  <span className="flex-1 text-sm sm:text-base">{option}</span>
                  {/* Result icon */}
                  {showResult && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-cyber-green shrink-0" />
                  )}
                  {showResult && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-cyber-red shrink-0" />
                  )}
                </motion.button>
              )
            })}
          </div>

          {/* Explanation (shown after answering) */}
          <AnimatePresence>
            {answered && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="glass rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    {selectedOption === question.correctAnswer ? (
                      <CheckCircle2 className="w-4 h-4 text-cyber-green" />
                    ) : (
                      <XCircle className="w-4 h-4 text-cyber-red" />
                    )}
                    <span
                      className={`text-sm font-semibold ${
                        selectedOption === question.correctAnswer
                          ? 'text-cyber-green'
                          : 'text-cyber-red'
                      }`}
                    >
                      {selectedOption === question.correctAnswer
                        ? 'Correct!'
                        : 'Incorrect'}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {question.explanation}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Results Screen ─────────────────────────────────────────
function ResultsScreen({
  answers,
  onRestart,
}: {
  answers: Answer[]
  onRestart: () => void
}) {
  const correctCount = answers.filter((a) => a.correct).length
  const totalQuestions = quizQuestions.length
  const percentage = Math.round((correctCount / totalQuestions) * 100)

  // Performance feedback
  let feedback: string
  let feedbackColor: string
  if (percentage >= 90) {
    feedback = 'Excellent! 🏆'
    feedbackColor = '#00E5FF'
  } else if (percentage >= 70) {
    feedback = 'Good job! 👏'
    feedbackColor = '#22C55E'
  } else if (percentage >= 50) {
    feedback = 'Not bad! Keep learning 💪'
    feedbackColor = '#F59E0B'
  } else {
    feedback = 'Keep learning! 📚'
    feedbackColor = '#EF4444'
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="glass-strong border-border/50 max-w-2xl mx-auto">
        <CardContent className="p-6 sm:p-8 space-y-8">
          {/* Trophy & Score */}
          <div className="text-center space-y-4">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              className="mx-auto w-20 h-20 rounded-2xl flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${feedbackColor}20, ${feedbackColor}10)`,
                border: `1px solid ${feedbackColor}30`,
              }}
            >
              <Trophy className="w-10 h-10" style={{ color: feedbackColor }} />
            </motion.div>

            <div>
              <motion.p
                className="text-5xl font-bold mb-2 stat-number"
                style={{ color: feedbackColor }}
              >
                <AnimatedCounter value={percentage} />%
              </motion.p>
              <p className="text-lg font-semibold text-foreground">{feedback}</p>
            </div>

            {/* Score breakdown */}
            <div className="flex items-center justify-center gap-4 text-sm">
              <span className="text-cyber-green flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {correctCount} correct
              </span>
              <span className="text-muted-foreground">•</span>
              <span className="text-cyber-red flex items-center gap-1">
                <XCircle className="w-4 h-4" />
                {totalQuestions - correctCount} incorrect
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-3 rounded-full bg-white/5 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${feedbackColor}80, ${feedbackColor})`,
                boxShadow: `0 0 12px ${feedbackColor}60`,
              }}
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
            />
          </div>

          <div className="neon-line" />

          {/* Question Review */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">
              Review Your Answers
            </h3>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {quizQuestions.map((question, index) => {
                const answer = answers[index]
                const isCorrect = answer?.correct ?? false
                const userAnswer = answer?.selectedOption ?? -1

                return (
                  <motion.div
                    key={question.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass rounded-lg p-4"
                  >
                    <div className="flex items-start gap-3">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-cyber-green shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-cyber-red shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground mb-1">
                          Q{index + 1}: {question.question}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Your answer:{' '}
                          <span
                            className={
                              isCorrect ? 'text-cyber-green' : 'text-cyber-red'
                            }
                          >
                            {userAnswer >= 0
                              ? `${optionLabels[userAnswer]}. ${question.options[userAnswer]}`
                              : 'No answer'}
                          </span>
                        </p>
                        {!isCorrect && (
                          <p className="text-xs text-cyber-green mt-0.5">
                            Correct: {optionLabels[question.correctAnswer]}.{' '}
                            {question.options[question.correctAnswer]}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Restart Button */}
          <Button
            onClick={onRestart}
            className="w-full gap-2 text-base py-5"
            style={{
              background: 'linear-gradient(135deg, #00E5FF, #8B5CF6)',
              color: '#020617',
            }}
          >
            <RotateCcw className="w-5 h-5" />
            Restart Quiz
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Main Quiz Page ─────────────────────────────────────────
export default function QuizPage() {
  const [phase, setPhase] = useState<QuizPhase>('start')
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [timeLeft, setTimeLeft] = useState(30)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const { recordQuizResult } = useUserProgress()
  const recordQuizResultRef = useRef(recordQuizResult)
  useEffect(() => {
    recordQuizResultRef.current = recordQuizResult
  }, [recordQuizResult])
  // Keep a ref to `answers` so handleNext can read the latest value
  // without being recreated on every answer change (preserves useCallback memo).
  const answersRef = useRef(answers)
  useEffect(() => {
    answersRef.current = answers
  }, [answers])

  // ── R3-D: record quiz result into the persisted progress store ──────────
  const addQuizResult = useProgressStore((s) => s.addQuizResult)
  const quizResultRecordedRef = useRef(false)
  useEffect(() => {
    if (phase === 'results' && !quizResultRecordedRef.current) {
      const correctCount = answersRef.current.filter((a) => a.correct).length
      const total = quizQuestions.length
      const score = total > 0 ? Math.round((correctCount / total) * 100) : 0
      addQuizResult({
        score,
        correctAnswers: correctCount,
        totalQuestions: total,
        category: 'General Cybersecurity',
      })
      quizResultRecordedRef.current = true
    }
    // Reset the guard whenever we leave the results screen so a fresh
    // quiz run will be recorded again.
    if (phase !== 'results') {
      quizResultRecordedRef.current = false
    }
  }, [phase, addQuizResult])

  const currentQuestion = quizQuestions[currentQuestionIndex]
  const answered = phase === 'answered'

  // Store the answer handler in a ref so the timer can access it
  const handleAnswerRef = useRef<(optionIndex: number) => void>(() => {})

  const handleAnswer = useCallback(
    (optionIndex: number) => {
      if (timerRef.current) clearInterval(timerRef.current)

      const isCorrect = optionIndex === currentQuestion.correctAnswer
      setSelectedOption(optionIndex)
      setAnswers((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          selectedOption: optionIndex,
          correct: isCorrect,
        },
      ])
      setPhase('answered')
    },
    [currentQuestion]
  )

  // Keep ref in sync
  useEffect(() => {
    handleAnswerRef.current = handleAnswer
  }, [handleAnswer])

  // Timer logic - only start/stop the interval, reset is handled by callers
  useEffect(() => {
    if (phase !== 'question') return

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time's up - auto-submit wrong answer
          if (timerRef.current) clearInterval(timerRef.current)
          handleAnswerRef.current(-1) // -1 = no answer (timed out)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [phase, currentQuestionIndex])

  const handleNext = useCallback(() => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1)
      setSelectedOption(null)
      setTimeLeft(30)
      setPhase('question')
    } else {
      // Compute final score and record it for achievements
      const correctCount = answersRef.current.filter((a) => a.correct).length
      recordQuizResultRef.current(correctCount, quizQuestions.length)
      setPhase('results')
    }
  }, [currentQuestionIndex])

  const handleStart = useCallback(() => {
    setCurrentQuestionIndex(0)
    setAnswers([])
    setSelectedOption(null)
    setTimeLeft(30)
    setPhase('question')
  }, [])

  const handleRestart = useCallback(() => {
    setCurrentQuestionIndex(0)
    setAnswers([])
    setSelectedOption(null)
    setPhase('start')
  }, [])

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pt-24">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
          <span className="gradient-text">Cybersecurity Quiz</span>
        </h1>
        <div className="neon-line w-32 mx-auto mb-4" />
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Put your cybersecurity knowledge to the test with our interactive quiz.
        </p>
      </motion.div>

      {/* Quiz Content */}
      <AnimatePresence mode="wait">
        {phase === 'start' && (
          <StartScreen key="start" onStart={handleStart} />
        )}

        {(phase === 'question' || phase === 'answered') && (
          <div key="question" className="space-y-4">
            <QuestionScreen
              question={currentQuestion}
              questionIndex={currentQuestionIndex}
              totalQuestions={quizQuestions.length}
              timeLeft={timeLeft}
              onAnswer={handleAnswer}
              answered={answered}
              selectedOption={selectedOption}
            />

            {/* Next Button */}
            <AnimatePresence>
              {answered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="flex justify-center"
                >
                  <Button
                    onClick={handleNext}
                    className="gap-2 bg-cyan/10 text-cyan hover:bg-cyan/20 border border-cyan/30 px-8"
                  >
                    {currentQuestionIndex < quizQuestions.length - 1 ? (
                      <>
                        Next Question
                        <ChevronRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        View Results
                        <Trophy className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {phase === 'results' && (
          <ResultsScreen
            key="results"
            answers={answers}
            onRestart={handleRestart}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
