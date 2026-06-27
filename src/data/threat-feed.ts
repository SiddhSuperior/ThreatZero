export interface ThreatFeedItem {
  id: number
  title: string
  category: 'Phishing' | 'Malware' | 'Ransomware' | 'Data Breach' | 'Vulnerability' | 'Social Engineering'
  severity: 'low' | 'medium' | 'high' | 'critical'
  source: string
  time: string
  description: string
}

export const threatFeed: ThreatFeedItem[] = [
  {
    id: 1,
    title: 'New Phishing Campaign Targets Microsoft 365 Users',
    category: 'Phishing',
    severity: 'high',
    source: 'Threat Intelligence',
    time: '2h ago',
    description: 'A sophisticated phishing campaign is using fake Microsoft 365 login pages with valid SSL certificates to steal credentials. Over 50,000 targets identified globally.',
  },
  {
    id: 2,
    title: 'Critical Zero-Day Vulnerability in Chrome Browser',
    category: 'Vulnerability',
    severity: 'critical',
    source: 'CVE Database',
    time: '5h ago',
    description: 'Google has released an emergency patch for CVE-2025-XXXX, a zero-day vulnerability actively exploited in the wild. Users should update Chrome immediately.',
  },
  {
    id: 3,
    title: 'Ransomware Group Targets Healthcare Networks',
    category: 'Ransomware',
    severity: 'critical',
    source: 'Security Wire',
    time: '8h ago',
    description: 'A new ransomware variant dubbed "MedusaLock" has encrypted systems at 12 hospitals across Europe, demanding $4M in cryptocurrency.',
  },
  {
    id: 4,
    title: 'Data Breach Exposes 23M User Records',
    category: 'Data Breach',
    severity: 'high',
    source: 'Breach Monitor',
    time: '12h ago',
    description: 'A popular fitness app disclosed a breach exposing names, emails, and hashed passwords of 23 million users. Attackers exploited a misconfigured API.',
  },
  {
    id: 5,
    title: 'New Android Malware Disguised as Banking Apps',
    category: 'Malware',
    severity: 'medium',
    source: 'Mobile Security',
    time: '1d ago',
    description: 'Researchers identified malicious Android apps on third-party stores mimicking major banking apps to steal login credentials and 2FA codes.',
  },
  {
    id: 6,
    title: 'LinkedIn Phishing Scam Impersonates Recruiters',
    category: 'Social Engineering',
    severity: 'medium',
    source: 'Threat Intelligence',
    time: '1d ago',
    description: 'Attackers are creating fake LinkedIn recruiter profiles offering lucrative jobs, then directing victims to credential-harvesting sites.',
  },
  {
    id: 7,
    title: 'WordPress Plugin Vulnerability Affects 1.2M Sites',
    category: 'Vulnerability',
    severity: 'high',
    source: 'CVE Database',
    time: '2d ago',
    description: 'A critical SQL injection vulnerability in a popular WordPress SEO plugin allows unauthenticated attackers to extract database contents.',
  },
  {
    id: 8,
    title: 'Crypto Wallet Drainer Hits NFT Communities',
    category: 'Malware',
    severity: 'high',
    source: 'Security Wire',
    time: '2d ago',
    description: 'A wallet-draining malware campaign has stolen $3.2M in cryptocurrency and NFTs from victims via malicious Discord links.',
  },
]

export interface GlossaryTerm {
  id: string
  term: string
  category: 'Threats' | 'Defense' | 'Network' | 'Crypto' | 'General'
  definition: string
}

export const glossaryTerms: GlossaryTerm[] = [
  {
    id: 'botnet',
    term: 'Botnet',
    category: 'Threats',
    definition: 'A network of infected computers controlled by an attacker, often used to launch DDoS attacks, send spam, or distribute malware without the owners\' knowledge.',
  },
  {
    id: 'ddos',
    term: 'DDoS Attack',
    category: 'Threats',
    definition: 'Distributed Denial of Service attack — overwhelming a target server, service, or network with flood of traffic from multiple sources to make it unavailable to legitimate users.',
  },
  {
    id: 'exploit',
    term: 'Exploit',
    category: 'Threats',
    definition: 'A piece of software, sequence of commands, or data that takes advantage of a vulnerability to cause unintended behavior in a system, often used to gain unauthorized access.',
  },
  {
    id: 'firewall',
    term: 'Firewall',
    category: 'Defense',
    definition: 'A network security system that monitors and controls incoming and outgoing network traffic based on predetermined security rules, acting as a barrier between trusted and untrusted networks.',
  },
  {
    id: 'encryption',
    term: 'Encryption',
    category: 'Crypto',
    definition: 'The process of converting readable data into an encoded format that can only be read by someone with the correct decryption key, protecting data confidentiality.',
  },
  {
    id: 'zero-day',
    term: 'Zero-Day Vulnerability',
    category: 'Threats',
    definition: 'A software security flaw unknown to the vendor or for which no patch exists, giving attackers a "zero days" head start to exploit it before a fix is available.',
  },
  {
    id: 'mfa',
    term: 'Multi-Factor Authentication (MFA)',
    category: 'Defense',
    definition: 'A security method requiring users to provide two or more verification factors to gain access, combining something you know (password), have (phone), or are (biometric).',
  },
  {
    id: 'phishing',
    term: 'Phishing',
    category: 'Threats',
    definition: 'A social engineering attack where attackers impersonate trusted entities via email, text, or fake websites to trick victims into revealing sensitive information.',
  },
  {
    id: 'ransomware',
    term: 'Ransomware',
    category: 'Threats',
    definition: 'Malicious software that encrypts a victim\'s files and demands payment (ransom) in exchange for the decryption key. Payments don\'t guarantee data recovery.',
  },
  {
    id: 'vpn',
    term: 'VPN (Virtual Private Network)',
    category: 'Network',
    definition: 'A service that creates an encrypted tunnel between your device and the internet, hiding your IP address and protecting data from eavesdroppers, especially on public WiFi.',
  },
  {
    id: 'ssl',
    term: 'SSL/TLS',
    category: 'Crypto',
    definition: 'Security protocols that establish encrypted links between a web server and browser, ensuring data transmitted remains private and integral. Indicated by HTTPS and a padlock icon.',
  },
  {
    id: 'sql-injection',
    term: 'SQL Injection',
    category: 'Threats',
    definition: 'A code injection technique that inserts malicious SQL statements into input fields to manipulate or extract data from a database, exploiting poor input validation.',
  },
  {
    id: 'xss',
    term: 'Cross-Site Scripting (XSS)',
    category: 'Threats',
    definition: 'A vulnerability that allows attackers to inject malicious scripts into web pages viewed by other users, potentially stealing session tokens or delivering malware.',
  },
  {
    id: 'pentest',
    term: 'Penetration Testing',
    category: 'Defense',
    definition: 'An authorized simulated cyberattack on a system, performed to evaluate its security and identify vulnerabilities that an attacker could exploit.',
  },
  {
    id: 'soc',
    term: 'Security Operations Center (SOC)',
    category: 'Defense',
    definition: 'A centralized team that monitors, detects, and responds to cybersecurity incidents 24/7, using a combination of technology, processes, and skilled analysts.',
  },
  {
    id: 'apt',
    term: 'Advanced Persistent Threat (APT)',
    category: 'Threats',
    definition: 'A prolonged and targeted cyberattack in which an intruder gains access to a network and remains undetected for an extended period, typically state-sponsored or highly resourced.',
  },
]

export interface BreachRecord {
  id: number
  company: string
  date: string
  recordsAffected: string
  category: string
  cause: string
  severity: 'high' | 'critical'
}

export const breachDatabase: BreachRecord[] = [
  {
    id: 1,
    company: 'TechCorp Solutions',
    date: '2025-05-15',
    recordsAffected: '8.2M',
    category: 'Tech',
    cause: 'Misconfigured cloud storage',
    severity: 'critical',
  },
  {
    id: 2,
    company: 'MediHealth Systems',
    date: '2025-04-22',
    recordsAffected: '3.5M',
    category: 'Healthcare',
    cause: 'Ransomware attack',
    severity: 'critical',
  },
  {
    id: 3,
    company: 'FinancePlus Bank',
    date: '2025-03-10',
    recordsAffected: '1.8M',
    category: 'Finance',
    cause: 'Phishing leading to credential theft',
    severity: 'high',
  },
  {
    id: 4,
    company: 'ShopWorld Retail',
    date: '2025-02-28',
    recordsAffected: '12.4M',
    category: 'Retail',
    cause: 'SQL injection vulnerability',
    severity: 'critical',
  },
  {
    id: 5,
    company: 'EduConnect Platform',
    date: '2025-01-15',
    recordsAffected: '950K',
    category: 'Education',
    cause: 'Third-party vendor compromise',
    severity: 'high',
  },
  {
    id: 6,
    company: 'StreamFlow Media',
    date: '2024-12-08',
    recordsAffected: '5.7M',
    category: 'Media',
    cause: 'Exposed API keys',
    severity: 'high',
  },
]
