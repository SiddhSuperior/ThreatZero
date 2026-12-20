export interface AIResponse {
  keywords: string[]
  response: string
}

export const aiResponses: AIResponse[] = [
  {
    keywords: ["phishing", "phish", "email scam", "fake email"],
    response: "Phishing is a cybercrime where attackers impersonate legitimate organizations through deceptive emails, messages, or websites to steal sensitive information like passwords, credit card numbers, and personal data.\n\n**Key Warning Signs:**\n• Urgent or threatening language ('Act now or lose access!')\n• Suspicious sender email addresses (e.g., support@amaz0n-secure.com)\n• Links that don't match the supposed sender\n• Requests for personal or financial information\n• Poor grammar and spelling errors\n\n**How to Protect Yourself:**\n1. Never click links in suspicious emails — go directly to the website\n2. Check the sender's email address carefully\n3. Enable two-factor authentication\n4. Use email filtering and anti-phishing tools\n5. When in doubt, contact the organization directly through official channels\n\nRemember: Legitimate companies will never ask for your password or personal information via email."
  },
  {
    keywords: ["password", "strong password", "create password", "password security"],
    response: "A strong password is your first line of defense against unauthorized access. Here's how to create and maintain secure passwords:\n\n**Password Strength Guidelines:**\n• Use at least 12-16 characters\n• Mix uppercase, lowercase, numbers, and symbols\n• Avoid common words, names, and patterns\n• Don't use personal information (birthdays, pet names)\n• Never reuse passwords across accounts\n\n**Best Practices:**\n1. Use a password manager (Bitwarden, 1Password, etc.)\n2. Generate random passwords for each account\n3. Enable two-factor authentication (2FA) everywhere\n4. Change passwords immediately after breaches\n5. Use passphrases for accounts you need to remember (e.g., 'Correct-Horse-Battery-Staple')\n\n**What to Avoid:**\n• Dictionary words with simple substitutions (p@ssw0rd)\n• Sequential numbers or letters (123456, abcdef)\n• Reusing passwords across multiple sites\n• Sharing passwords via text or email"
  },
  {
    keywords: ["ransomware", "encrypt", "ransom", "locked files"],
    response: "Ransomware is malicious software that encrypts your files and demands payment for the decryption key. It's one of the most devastating cyber threats today.\n\n**How Ransomware Spreads:**\n• Phishing emails with malicious attachments\n• Exploiting software vulnerabilities\n• Compromised websites (drive-by downloads)\n• Remote Desktop Protocol (RDP) attacks\n\n**Prevention Strategies:**\n1. Maintain regular offline backups (3-2-1 rule: 3 copies, 2 media types, 1 offline)\n2. Keep all software and operating systems updated\n3. Use reputable antivirus with ransomware protection\n4. Be cautious with email attachments and downloads\n5. Implement application whitelisting\n\n**If You're Attacked:**\n• Disconnect from the network immediately\n• Don't pay the ransom (funds crime, no guarantee of recovery)\n• Report to authorities\n• Restore from backups\n• Seek professional help for remediation"
  },
  {
    keywords: ["vpn", "virtual private", "privacy online", "hide ip"],
    response: "A VPN (Virtual Private Network) creates an encrypted tunnel between your device and the internet, protecting your data from eavesdroppers.\n\n**What a VPN Does:**\n• Encrypts your internet traffic\n• Hides your IP address and location\n• Protects data on public WiFi networks\n• Bypasses geographic restrictions\n• Prevents ISP tracking\n\n**When to Use a VPN:**\n1. On public WiFi (cafes, airports, hotels)\n2. When accessing sensitive accounts remotely\n3. To protect your browsing privacy\n4. When traveling to countries with internet restrictions\n\n**What a VPN Doesn't Do:**\n• Protect you from phishing attacks\n• Prevent malware infections\n• Make you completely anonymous online\n• Protect data you voluntarily share\n\n**Choosing a VPN:** Look for no-log policies, strong encryption (AES-256), kill switch features, and reputable providers."
  },
  {
    keywords: ["secure account", "account security", "2fa", "two factor", "authentication"],
    response: "Securing your online accounts involves multiple layers of protection. Here's a comprehensive approach:\n\n**Essential Security Measures:**\n1. **Strong, Unique Passwords** — Use a different complex password for each account\n2. **Two-Factor Authentication (2FA)** — Add a second verification step\n3. **Biometric Authentication** — Use fingerprint or face recognition where available\n4. **Security Keys** — Hardware keys (YubiKey) provide the strongest 2FA\n\n**2FA Methods (Ranked by Security):**\n1. Hardware security key (most secure)\n2. Authenticator app (Google Authenticator, Authy)\n3. SMS verification (least secure, but better than nothing)\n\n**Additional Steps:**\n• Review and remove unused connected apps\n• Set up account recovery options\n• Monitor login activity regularly\n• Use sign-in alerts for suspicious activity\n• Keep your recovery email/phone updated"
  },
  {
    keywords: ["malware", "virus", "trojan", "spyware", "worm"],
    response: "Malware is any software designed to harm or exploit computer systems. Understanding the different types helps you defend against them.\n\n**Types of Malware:**\n• **Virus** — Attaches to legitimate programs and replicates\n• **Worm** — Spreads across networks without user action\n• **Trojan** — Disguised as legitimate software\n• **Spyware** — Secretly monitors your activity\n• **Adware** — Displays unwanted advertising\n• **Rootkit** — Hides deep in the operating system\n\n**Protection Strategies:**\n1. Install reputable antivirus/anti-malware software\n2. Keep operating systems and applications updated\n3. Only download software from official sources\n4. Don't click suspicious links or open unknown attachments\n5. Use a firewall to block unauthorized access\n6. Regularly scan your system for threats\n\n**Signs of Infection:** Slow performance, unexpected pop-ups, programs running you didn't start, unusual network activity."
  },
  {
    keywords: ["wifi", "wireless", "public wifi", "network security"],
    response: "WiFi security is crucial, especially when using public networks. Here's how to stay safe:\n\n**Public WiFi Risks:**\n• Man-in-the-middle attacks (intercepting data)\n• Evil twin attacks (fake WiFi hotspots)\n• Packet sniffing (eavesdropping on traffic)\n• Session hijacking\n\n**Staying Safe on Public WiFi:**\n1. Always use a VPN\n2. Avoid accessing banking or sensitive accounts\n3. Turn off auto-connect to open networks\n4. Use HTTPS-only websites\n5. Forget the network after use\n\n**Securing Your Home WiFi:**\n• Change default router admin credentials\n• Use WPA3 or WPA2 encryption (never WEP)\n• Create a strong WiFi password\n• Disable WPS (WiFi Protected Setup)\n• Keep router firmware updated\n• Consider a separate guest network"
  },
  {
    keywords: ["social engineering", "manipulation", "pretexting", "baiting"],
    response: "Social engineering attacks manipulate human psychology rather than exploiting technical vulnerabilities. They're often more effective than hacking.\n\n**Common Techniques:**\n• **Pretexting** — Creating a false scenario to gain trust\n• **Baiting** — Offering something enticing (free USB drive, download)\n• **Tailgating** — Following authorized personnel into secure areas\n• **Quid Pro Quo** — Promising a benefit in exchange for information\n• **Impersonation** — Pretending to be someone else\n\n**Defense Strategies:**\n1. Verify identities before sharing information\n2. Be suspicious of urgency or pressure\n3. Don't let politeness override security\n4. Follow established procedures — no exceptions\n5. Question requests that seem unusual\n6. Report suspicious interactions immediately\n\n**The Golden Rule:** When in doubt, verify through a separate, trusted channel."
  },
  {
    keywords: ["data privacy", "privacy", "personal data", "data protection"],
    response: "Data privacy is about controlling how your personal information is collected, used, and shared. In the digital age, it's more important than ever.\n\n**Your Data Rights:**\n• Right to know what data is collected\n• Right to access your data\n• Right to delete your data\n• Right to data portability\n• Right to opt out of data selling\n\n**Protecting Your Privacy:**\n1. Review privacy settings on all accounts regularly\n2. Minimize personal information shared online\n3. Use encrypted messaging for sensitive communications\n4. Be selective about app permissions\n5. Use private browsing when appropriate\n6. Opt out of data broker services\n7. Use ad blockers and tracking prevention\n\n**Privacy Tools:** Encrypted email (ProtonMail), privacy browsers (Brave, Firefox), DNS-over-HTTPS, tracker blockers."
  },
  {
    keywords: ["safe browsing", "website security", "https", "browser"],
    response: "Safe browsing practices protect you from malicious websites, drive-by downloads, and online scams.\n\n**How to Browse Safely:**\n1. **Check for HTTPS** — Look for the padlock icon and 'https://' in the URL\n2. **Verify URLs** — Check for misspellings (g00gle.com vs google.com)\n3. **Use Browser Security Features** — Enable pop-up blockers and phishing protection\n4. **Be Cautious with Downloads** — Only download from trusted sources\n5. **Use Content Blockers** — Block ads and trackers\n\n**Red Flags for Malicious Sites:**\n• No HTTPS certificate\n• Numerous pop-ups and redirects\n• Requests to install software or browser extensions\n• Poor design and spelling errors\n• URLs that don't match the supposed brand\n\n**Browser Security Tips:**\n• Keep your browser updated\n• Use a password manager extension\n• Clear cookies and cache regularly\n• Consider using a separate browser for banking"
  },
  {
    keywords: ["firewall", "network protection", "intrusion"],
    response: "A firewall is a network security system that monitors and controls incoming and outgoing network traffic based on predetermined security rules.\n\n**Types of Firewalls:**\n• **Network Firewalls** — Protect entire networks (hardware appliances)\n• **Host-based Firewalls** — Protect individual devices (software)\n• **Next-Generation Firewalls (NGFW)** — Include deep packet inspection, IPS, and application awareness\n\n**Firewall Best Practices:**\n1. Enable firewalls on all devices and networks\n2. Follow the principle of least privilege — block by default, allow by exception\n3. Regularly review and update firewall rules\n4. Monitor firewall logs for suspicious activity\n5. Use both network and host-based firewalls for defense in depth\n\nFirewalls are your first line of network defense, but they work best as part of a layered security approach."
  },
  {
    keywords: ["hello", "hi", "hey", "help"],
    response: "Hello! I'm your AI Cybersecurity Assistant. I'm here to help you understand cybersecurity concepts and stay safe online.\n\n**I can help you with:**\n• Understanding phishing and how to spot it\n• Creating strong passwords and securing accounts\n• Learning about malware, ransomware, and viruses\n• Network security and VPN guidance\n• Data privacy best practices\n• Safe browsing habits\n• And much more!\n\nJust ask me any cybersecurity question, or try one of the suggested topics below!"
  }
]

export function findAIResponse(input: string): string {
  const lowerInput = input.toLowerCase()
  
  for (const item of aiResponses) {
    for (const keyword of item.keywords) {
      if (lowerInput.includes(keyword)) {
        return item.response
      }
    }
  }
  
  return "That's a great question! While I don't have a specific response for that topic, here are some general cybersecurity tips:\n\n**General Security Best Practices:**\n1. Keep all software and systems updated\n2. Use strong, unique passwords with a password manager\n3. Enable two-factor authentication on all accounts\n4. Be cautious with emails, links, and downloads\n5. Use a VPN on public networks\n6. Regularly back up important data\n7. Monitor your accounts for suspicious activity\n\nTry asking me about specific topics like phishing, passwords, ransomware, VPNs, malware, or social engineering for more detailed information!"
}
