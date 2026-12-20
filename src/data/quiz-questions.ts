export interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  difficulty: 'easy' | 'medium'
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: "What is phishing?",
    options: [
      "A type of computer virus",
      "A social engineering attack that uses deceptive emails or websites to steal personal information",
      "A method of encrypting data",
      "A way to speed up your internet connection"
    ],
    correctAnswer: 1,
    explanation: "Phishing is a social engineering attack where attackers impersonate legitimate entities through emails, messages, or websites to trick victims into revealing sensitive information like passwords, credit card numbers, or personal data.",
    difficulty: "easy"
  },
  {
    id: 2,
    question: "Which of the following is the strongest password?",
    options: [
      "password123",
      "MyDogMax",
      "K9$mP2!xL7@nQ",
      "12345678"
    ],
    correctAnswer: 2,
    explanation: "A strong password combines uppercase and lowercase letters, numbers, and special characters in a random pattern. 'K9$mP2!xL7@nQ' is the strongest because it uses all character types and is sufficiently long.",
    difficulty: "easy"
  },
  {
    id: 3,
    question: "What does a VPN do?",
    options: [
      "Makes your internet faster",
      "Encrypts your internet connection and hides your IP address",
      "Blocks all websites",
      "Downloads files faster"
    ],
    correctAnswer: 1,
    explanation: "A Virtual Private Network (VPN) encrypts your internet traffic and routes it through a secure server, hiding your IP address and protecting your data from eavesdroppers, especially on public Wi-Fi networks.",
    difficulty: "easy"
  },
  {
    id: 4,
    question: "What is ransomware?",
    options: [
      "Software that makes your computer run faster",
      "Malware that encrypts files and demands payment for decryption",
      "A type of antivirus program",
      "A method for backing up data"
    ],
    correctAnswer: 1,
    explanation: "Ransomware is malicious software that encrypts a victim's files and demands a ransom payment, usually in cryptocurrency, in exchange for the decryption key. It's one of the most damaging types of cyber attacks.",
    difficulty: "easy"
  },
  {
    id: 5,
    question: "Which of these is a sign of a phishing email?",
    options: [
      "It comes from a verified company domain",
      "It contains urgent language demanding immediate action",
      "It has proper grammar and spelling",
      "It addresses you by your full name"
    ],
    correctAnswer: 1,
    explanation: "Phishing emails often use urgent language like 'Your account will be suspended immediately!' to create panic and pressure victims into acting quickly without thinking critically. Legitimate companies rarely demand immediate action via email.",
    difficulty: "easy"
  },
  {
    id: 6,
    question: "What is two-factor authentication (2FA)?",
    options: [
      "Using two different passwords",
      "Having two email accounts",
      "A security method requiring two different types of verification to access an account",
      "Logging in from two different devices"
    ],
    correctAnswer: 2,
    explanation: "Two-factor authentication adds an extra layer of security by requiring not just a password (something you know) but also a second form of verification like a text message code, authenticator app, or biometric scan (something you have or are).",
    difficulty: "easy"
  },
  {
    id: 7,
    question: "What is a firewall?",
    options: [
      "A physical barrier that protects computer hardware",
      "A network security system that monitors and controls incoming and outgoing traffic",
      "A type of antivirus software",
      "A method of encrypting emails"
    ],
    correctAnswer: 1,
    explanation: "A firewall is a network security device or software that monitors and filters incoming and outgoing network traffic based on an organization's previously established security policies, acting as a barrier between trusted and untrusted networks.",
    difficulty: "easy"
  },
  {
    id: 8,
    question: "What should you do if you receive a suspicious email asking for personal information?",
    options: [
      "Reply with the requested information",
      "Click all links to verify their legitimacy",
      "Do not respond, do not click any links, and report it as phishing",
      "Forward it to all your contacts"
    ],
    correctAnswer: 2,
    explanation: "Never respond to suspicious emails or click their links. Instead, report the email as phishing, delete it, and if it claims to be from a company you do business with, contact that company directly through their official website or phone number.",
    difficulty: "easy"
  },
  {
    id: 9,
    question: "What is malware?",
    options: [
      "A type of computer hardware",
      "Software designed to damage, disrupt, or gain unauthorized access to a computer system",
      "A programming language",
      "A type of operating system"
    ],
    correctAnswer: 1,
    explanation: "Malware (malicious software) is any software intentionally designed to cause disruption, damage, or gain unauthorized access to computer systems. This includes viruses, worms, Trojans, ransomware, spyware, and adware.",
    difficulty: "medium"
  },
  {
    id: 10,
    question: "What is social engineering in cybersecurity?",
    options: [
      "Building social networks for businesses",
      "Manipulating people into divulging confidential information or performing actions that compromise security",
      "Engineering social media platforms",
      "A type of network protocol"
    ],
    correctAnswer: 1,
    explanation: "Social engineering is the art of manipulating people into breaking normal security procedures and giving away confidential information. Unlike technical hacking, it exploits human psychology rather than software vulnerabilities, making it one of the most effective attack methods.",
    difficulty: "medium"
  }
]
