export interface LearnTopic {
  id: string
  title: string
  icon: string
  description: string
  detailedContent: string
  tips: string[]
  color: string
}

export const learnTopics: LearnTopic[] = [
  {
    id: "password-security",
    title: "Password Security",
    icon: "Lock",
    description: "Learn how to create, manage, and protect your passwords from unauthorized access.",
    detailedContent: "Password security is the foundation of digital safety. Weak passwords are the #1 cause of data breaches. A strong password should be at least 12 characters long and include a mix of uppercase letters, lowercase letters, numbers, and special characters. Consider using a password manager to generate and store unique passwords for each account. Never reuse passwords across multiple services — if one gets compromised, all your accounts become vulnerable.",
    tips: [
      "Use a different password for every account",
      "Enable two-factor authentication wherever possible",
      "Use a reputable password manager",
      "Change passwords immediately if a breach is suspected",
      "Never share passwords via email or text"
    ],
    color: "#00E5FF"
  },
  {
    id: "social-engineering",
    title: "Social Engineering",
    icon: "Users",
    description: "Understand how attackers manipulate people into revealing sensitive information.",
    detailedContent: "Social engineering attacks exploit human psychology rather than technical vulnerabilities. Attackers use manipulation techniques to trick people into giving up confidential information or performing actions that compromise security. Common techniques include pretexting (creating a false scenario), baiting (offering something enticing), tailgating (following authorized personnel), and quid pro quo (promising a benefit in exchange for information). Awareness and skepticism are your best defenses.",
    tips: [
      "Verify the identity of anyone requesting sensitive information",
      "Be suspicious of unsolicited contact",
      "Don't let urgency override your caution",
      "Question requests that break normal procedures",
      "Report suspicious interactions immediately"
    ],
    color: "#8B5CF6"
  },
  {
    id: "phishing",
    title: "Phishing",
    icon: "Fish",
    description: "Recognize phishing attempts and protect yourself from deceptive communications.",
    detailedContent: "Phishing is the most common type of cyber attack, accounting for over 80% of reported security incidents. Attackers impersonate trusted entities through emails, text messages (smishing), or phone calls (vishing) to steal credentials, financial information, or install malware. Modern phishing attacks are sophisticated and personalized (spear phishing), making them harder to detect. Always verify the sender's identity, check URLs before clicking, and be wary of urgent requests.",
    tips: [
      "Check the sender's email address carefully",
      "Hover over links before clicking to see the actual URL",
      "Be suspicious of urgent or threatening language",
      "Don't download attachments from unknown senders",
      "Use email filtering and anti-phishing tools"
    ],
    color: "#EF4444"
  },
  {
    id: "malware",
    title: "Malware",
    icon: "Bug",
    description: "Learn about malicious software and how to defend against various types of malware.",
    detailedContent: "Malware encompasses all types of malicious software designed to harm or exploit computer systems. This includes viruses (self-replicating programs), worms (spread over networks), Trojans (disguised as legitimate software), spyware (secretly monitors activity), and adware (unwanted advertising). Malware can steal data, encrypt files, hijack systems, and spread to other devices. Protection requires a multi-layered approach: antivirus software, regular updates, careful browsing, and user education.",
    tips: [
      "Keep your operating system and software updated",
      "Use reputable antivirus and anti-malware software",
      "Don't download software from untrusted sources",
      "Scan USB drives before opening files",
      "Regularly backup your important data"
    ],
    color: "#F59E0B"
  },
  {
    id: "ransomware",
    title: "Ransomware",
    icon: "DollarSign",
    description: "Understand how ransomware works and how to prevent devastating attacks.",
    detailedContent: "Ransomware is one of the most devastating types of cyber attacks. It encrypts your files and demands payment (usually in cryptocurrency) for the decryption key. Recent attacks have targeted hospitals, schools, and critical infrastructure. Ransomware typically spreads through phishing emails, malicious websites, or by exploiting software vulnerabilities. Prevention is critical because even if you pay the ransom, there's no guarantee you'll get your data back.",
    tips: [
      "Maintain regular offline backups of critical data",
      "Keep all software and systems up to date",
      "Don't open email attachments from unknown sources",
      "Use application whitelisting to prevent unauthorized programs",
      "Never pay the ransom — it funds criminals and doesn't guarantee recovery"
    ],
    color: "#EF4444"
  },
  {
    id: "network-security",
    title: "Network Security",
    icon: "Network",
    description: "Protect your network infrastructure from unauthorized access and attacks.",
    detailedContent: "Network security involves protecting the usability and integrity of your network and data. It includes both hardware and software technologies targeting a variety of threats. Effective network security manages access through firewalls, intrusion detection/prevention systems (IDS/IPS), and virtual private networks (VPNs). Network segmentation, access control, and continuous monitoring are essential practices. Every device connected to your network is a potential entry point for attackers.",
    tips: [
      "Change default router credentials immediately",
      "Use WPA3 encryption for Wi-Fi networks",
      "Enable network firewalls on all devices",
      "Segment your network for different purposes",
      "Monitor network traffic for unusual activity"
    ],
    color: "#3B82F6"
  },
  {
    id: "wifi-safety",
    title: "WiFi Safety",
    icon: "Wifi",
    description: "Stay safe on wireless networks, especially public WiFi connections.",
    detailedContent: "Public WiFi networks are inherently insecure — they're a goldmine for cybercriminals. Attackers can intercept data through man-in-the-middle attacks, set up fake hotspots (evil twin attacks), or eavesdrop on unencrypted traffic. Even home WiFi can be compromised if not properly secured. Always use a VPN on public networks, avoid accessing sensitive accounts, and ensure your home network uses strong encryption and passwords.",
    tips: [
      "Use a VPN when connecting to public WiFi",
      "Avoid accessing banking or sensitive accounts on public networks",
      "Turn off auto-connect to open WiFi networks",
      "Use WPA3 encryption on your home network",
      "Forget public networks after use"
    ],
    color: "#06B6D4"
  },
  {
    id: "mobile-security",
    title: "Mobile Security",
    icon: "Smartphone",
    description: "Protect your mobile devices from security threats and data theft.",
    detailedContent: "Mobile devices hold a treasure trove of personal data — contacts, messages, photos, banking apps, and location history. Mobile threats include malicious apps, smishing (SMS phishing), OS exploits, and physical device theft. With mobile banking and payment apps, the stakes are higher than ever. Secure your device with biometric authentication, keep your OS updated, only install apps from official stores, and enable remote wipe capabilities.",
    tips: [
      "Enable biometric authentication (fingerprint/face unlock)",
      "Keep your mobile OS and apps updated",
      "Only download apps from official app stores",
      "Enable remote wipe and find-my-device features",
      "Review app permissions regularly"
    ],
    color: "#22C55E"
  },
  {
    id: "data-privacy",
    title: "Data Privacy",
    icon: "Shield",
    description: "Understand how to protect your personal data and maintain digital privacy.",
    detailedContent: "Data privacy is about controlling how your personal information is collected, used, and shared. Every online action creates a data trail that companies and criminals can exploit. Understanding privacy settings, reading terms of service, and being selective about what you share online are crucial. Regulations like GDPR and CCPA give you rights over your data — use them. Encryption, minimal data sharing, and regular privacy audits are key practices.",
    tips: [
      "Review and adjust privacy settings on all accounts",
      "Minimize the personal information you share online",
      "Use encrypted messaging apps for sensitive communications",
      "Regularly audit app permissions and connected services",
      "Read privacy policies before signing up for services"
    ],
    color: "#8B5CF6"
  },
  {
    id: "safe-browsing",
    title: "Safe Browsing",
    icon: "Globe",
    description: "Navigate the web safely and avoid malicious websites and downloads.",
    detailedContent: "Safe browsing practices protect you from drive-by downloads, malicious scripts, fake websites, and online scams. Always verify website URLs (look for HTTPS and correct domain names), use browser security features, and be cautious with downloads. Browser extensions can both help and hurt your security — only install trusted ones. Consider using a DNS filtering service to block access to known malicious sites.",
    tips: [
      "Always check for HTTPS and the padlock icon",
      "Verify website URLs carefully before entering credentials",
      "Use a content blocker or ad blocker",
      "Keep your browser updated",
      "Avoid clicking on pop-up ads or banners"
    ],
    color: "#00E5FF"
  }
]
