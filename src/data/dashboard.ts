export interface DashboardData {
  securityScore: number
  learningProgress: number
  completedLessons: number
  totalLessons: number
  passwordHealth: number
  quizScore: number
  todayTip: string
  weeklyProgress: { day: string; lessons: number; quizzes: number }[]
  threatCategories: { name: string; value: number; color: string }[]
  recentActivity: { action: string; time: string; type: 'learn' | 'quiz' | 'tool' }[]
  recommendedArticles: { title: string; category: string; readTime: string }[]
}

export const dashboardData: DashboardData = {
  securityScore: 78,
  learningProgress: 65,
  completedLessons: 7,
  totalLessons: 10,
  passwordHealth: 82,
  quizScore: 85,
  todayTip: "Enable two-factor authentication on all your important accounts to add an extra layer of security beyond just a password.",
  weeklyProgress: [
    { day: "Mon", lessons: 3, quizzes: 1 },
    { day: "Tue", lessons: 2, quizzes: 2 },
    { day: "Wed", lessons: 4, quizzes: 1 },
    { day: "Thu", lessons: 1, quizzes: 3 },
    { day: "Fri", lessons: 3, quizzes: 2 },
    { day: "Sat", lessons: 5, quizzes: 1 },
    { day: "Sun", lessons: 2, quizzes: 0 }
  ],
  threatCategories: [
    { name: "Phishing", value: 35, color: "#EF4444" },
    { name: "Malware", value: 25, color: "#F59E0B" },
    { name: "Social Engineering", value: 20, color: "#8B5CF6" },
    { name: "Ransomware", value: 12, color: "#00E5FF" },
    { name: "Data Breach", value: 8, color: "#3B82F6" }
  ],
  recentActivity: [
    { action: "Completed Password Security lesson", time: "2 hours ago", type: "learn" },
    { action: "Scored 90% on Cybersecurity Quiz", time: "5 hours ago", type: "quiz" },
    { action: "Analyzed email for phishing", time: "1 day ago", type: "tool" },
    { action: "Completed Phishing lesson", time: "1 day ago", type: "learn" },
    { action: "Checked password strength", time: "2 days ago", type: "tool" },
    { action: "Completed Data Privacy lesson", time: "3 days ago", type: "learn" },
    { action: "Scored 80% on Advanced Quiz", time: "3 days ago", type: "quiz" },
    { action: "Completed Malware lesson", time: "4 days ago", type: "learn" }
  ],
  recommendedArticles: [
    { title: "Top 10 Phishing Techniques to Watch in 2025", category: "Phishing", readTime: "5 min" },
    { title: "Building a Zero Trust Security Framework", category: "Network", readTime: "8 min" },
    { title: "Ransomware Protection: A Complete Guide", category: "Ransomware", readTime: "7 min" },
    { title: "Mobile Security Best Practices", category: "Mobile", readTime: "4 min" }
  ]
}
