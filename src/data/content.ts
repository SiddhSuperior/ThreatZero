export interface Testimonial {
  id: number
  name: string
  role: string
  content: string
  avatar: string
  rating: number
}

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Sarah Chen",
    role: "IT Security Analyst",
    content: "ThreatZero transformed how our team approaches cybersecurity awareness. The interactive tools make learning engaging and the phishing detector has already saved us from several attacks.",
    avatar: "SC",
    rating: 5
  },
  {
    id: 2,
    name: "Marcus Johnson",
    role: "Small Business Owner",
    content: "As a non-technical person, I was always worried about cyber threats. ThreatZero made complex security concepts easy to understand. The password checker alone is worth it!",
    avatar: "MJ",
    rating: 5
  },
  {
    id: 3,
    name: "Priya Patel",
    role: "College Student",
    content: "I used ThreatZero for my cybersecurity course and it was incredibly helpful. The quiz feature helped me prepare for exams while actually learning practical security skills.",
    avatar: "PP",
    rating: 4
  },
  {
    id: 4,
    name: "David Kim",
    role: "Network Administrator",
    content: "The AI assistant is surprisingly helpful for quick security questions. I've recommended ThreatZero to all my colleagues for ongoing security awareness training.",
    avatar: "DK",
    rating: 5
  },
  {
    id: 5,
    name: "Elena Rodriguez",
    role: "HR Manager",
    content: "We implemented ThreatZero as part of our employee onboarding. The interactive learning modules ensure everyone understands basic security practices from day one.",
    avatar: "ER",
    rating: 4
  },
  {
    id: 6,
    name: "James Wright",
    role: "Freelance Developer",
    content: "The dashboard gives me a clear overview of my security posture. I love how it tracks my learning progress and suggests areas where I need to improve my knowledge.",
    avatar: "JW",
    rating: 5
  }
]

export interface Statistic {
  label: string
  value: number
  suffix: string
  description: string
}

export const statistics: Statistic[] = [
  {
    label: "Cyber Attacks Daily",
    value: 2300,
    suffix: "+",
    description: "Cyber attacks occur every 39 seconds on average"
  },
  {
    label: "Data Breaches Yearly",
    value: 612,
    suffix: "B+",
    description: "Records exposed in data breaches annually"
  },
  {
    label: "Phishing Success Rate",
    value: 36,
    suffix: "%",
    description: "Of users fall for phishing attacks"
  },
  {
    label: "Zero-Day Vulnerabilities",
    value: 1428,
    suffix: "+",
    description: "New zero-day vulnerabilities discovered annually"
  }
]

export interface Feature {
  id: string
  title: string
  description: string
  icon: string
  color: string
}

export const features: Feature[] = [
  {
    id: "phishing-detector",
    title: "Phishing Detector",
    description: "AI-powered analysis of emails and URLs to identify potential phishing attempts with detailed risk assessment.",
    icon: "Search",
    color: "#EF4444"
  },
  {
    id: "password-checker",
    title: "Password Strength Checker",
    description: "Real-time password analysis with entropy calculation, crack time estimation, and improvement suggestions.",
    icon: "Lock",
    color: "#00E5FF"
  },
  {
    id: "cyber-quiz",
    title: "Cyber Quiz",
    description: "Interactive cybersecurity quizzes to test your knowledge with instant feedback and detailed explanations.",
    icon: "Brain",
    color: "#8B5CF6"
  },
  {
    id: "security-dashboard",
    title: "Security Dashboard",
    description: "Comprehensive overview of your security posture with learning progress and personalized recommendations.",
    icon: "LayoutDashboard",
    color: "#22C55E"
  },
  {
    id: "ai-assistant",
    title: "AI Security Assistant",
    description: "Intelligent chatbot that answers your cybersecurity questions and provides security guidance 24/7.",
    icon: "MessageSquare",
    color: "#06B6D4"
  },
  {
    id: "learn-hub",
    title: "Learning Hub",
    description: "Curated educational content covering 10 essential cybersecurity topics with practical tips and strategies.",
    icon: "GraduationCap",
    color: "#F59E0B"
  }
]

export interface SecurityTip {
  id: number
  tip: string
  category: string
}

export const securityTips: SecurityTip[] = [
  { id: 1, tip: "Always use unique passwords for each account. Consider using a password manager.", category: "Password" },
  { id: 2, tip: "Enable two-factor authentication on all accounts that support it.", category: "Authentication" },
  { id: 3, tip: "Keep your operating system and applications updated to patch security vulnerabilities.", category: "Software" },
  { id: 4, tip: "Be skeptical of unsolicited emails, especially those requesting personal information.", category: "Phishing" },
  { id: 5, tip: "Use a VPN when connecting to public WiFi networks.", category: "Network" },
  { id: 6, tip: "Regularly back up your important files to an external drive or cloud service.", category: "Backup" },
  { id: 7, tip: "Review your social media privacy settings and limit what you share publicly.", category: "Privacy" },
  { id: 8, tip: "Lock your devices when not in use, even at home or in the office.", category: "Physical" },
  { id: 9, tip: "Verify the identity of callers claiming to be from your bank or IT department.", category: "Social Engineering" },
  { id: 10, tip: "Check URLs carefully before entering login credentials on any website.", category: "Browsing" },
  { id: 11, tip: "Disable Bluetooth and location services when not actively using them.", category: "Mobile" },
  { id: 12, tip: "Use encrypted messaging apps for sensitive communications.", category: "Privacy" },
  { id: 13, tip: "Don't plug in unknown USB drives — they can contain malware.", category: "Malware" },
  { id: 14, tip: "Set up automatic screen locks on all your devices with a short timeout.", category: "Physical" },
  { id: 15, tip: "Monitor your financial accounts regularly for unauthorized transactions.", category: "Financial" }
]
