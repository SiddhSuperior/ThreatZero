'use client'

import { useMemo, useState, useCallback } from 'react'
import { motion, type Variants } from 'framer-motion'
import {
  Newspaper,
  Search,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  AlertTriangle,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Clock,
  User,
  Tag,
  TrendingUp,
  TrendingDown,
  Mail,
  ChevronRight,
  Filter,
  Bug,
  Skull,
  Database,
  Lock,
  Server,
  Sparkles,
  CheckCircle2,
  XCircle,
  Info,
  AlertOctagon,
  Megaphone,
  Zap,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { useAppStore } from '@/store/app-store'
import { cn } from '@/lib/utils'

// ============================================================================
// Types
// ============================================================================

type ArticleCategory =
  | 'Vulnerability'
  | 'Breach'
  | 'Malware'
  | 'Policy'
  | 'Research'
  | 'Industry'

type ArticleSeverity = 'info' | 'low' | 'medium' | 'high' | 'critical'

interface NewsArticle {
  id: string
  title: string
  summary: string
  content: string
  category: ArticleCategory
  severity: ArticleSeverity
  source: string
  author: string
  publishedAt: Date
  readTime: number
  tags: string[]
  featured: boolean
}

type CveSeverity = 'low' | 'medium' | 'high' | 'critical'

interface VulnerabilityAlert {
  cveId: string
  title: string
  affectedProduct: string
  cvssScore: number
  severity: CveSeverity
  publishedDate: Date
  patched: boolean
  description: string
}

type AdvisoryUrgency = 'advisory' | 'alert' | 'emergency'

interface SecurityAdvisory {
  id: string
  title: string
  organization: 'CISA' | 'FBI' | 'NCSC' | 'Europol'
  date: Date
  urgency: AdvisoryUrgency
  summary: string
}

interface TrendingTopic {
  topic: string
  mentions: number
  trendPct: number
  trendUp: boolean
}

type FilterTab = 'All' | ArticleCategory

// ============================================================================
// Mock Data
// ============================================================================

const NOW = new Date()

function daysAgo(days: number, hours = 0): Date {
  return new Date(NOW.getTime() - (days * 24 + hours) * 60 * 60 * 1000)
}

const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'art-001',
    title: 'Critical Log4Shell Patch Bypass Discovered in Wild',
    summary:
      'Researchers have identified a new bypass technique affecting the patched Log4j 2.17.1 library, enabling remote code execution on unpatched downstream dependencies.',
    content:
      'Security researchers at Google Project Zero disclosed a novel bypass affecting the patched Log4j 2.17.1 library this week, demonstrating that certain JNDI lookup configurations remain exploitable when downstream applications fail to enforce strict deserialization controls. The bypass leverages nested lookup expressions that bypass the existing mitigation logic, allowing attackers to trigger outbound LDAP connections to attacker-controlled infrastructure.\n\nThe vulnerability, tracked internally as LOG4J-BYPASS-2024-01, affects any application that ingests user-controlled input into log messages without proper sanitization. While the original Log4Shell (CVE-2021-44228) was patched in late 2021, the long tail of unpatched or improperly configured dependencies remains a significant attack surface across enterprise environments.\n\nCISA has issued a supplemental directive urging federal agencies to inventory all Java-based applications and apply the updated Log4j 2.24.0 release. Organizations are advised to enable strict JNDI lookups disabled by default and to monitor egress traffic for anomalous LDAP and RMI connections.',
    category: 'Vulnerability',
    severity: 'critical',
    source: 'BleepingComputer',
    author: 'Catalin Cimpanu',
    publishedAt: daysAgo(0, 3),
    readTime: 7,
    tags: ['Log4j', 'RCE', 'Java', 'CVE'],
    featured: true,
  },
  {
    id: 'art-002',
    title: 'LockBit 4.0 Surfaces with AI-Powered Victim Profiling',
    summary:
      'The rebranded LockBit 4.0 ransomware-as-a-service operation introduces machine learning models that profile victim organizations to optimize extortion pressure.',
    content:
      'The LockBit ransomware cartel, despite the February 2024 takedown of its infrastructure by international law enforcement, has resurfaced with a new 4.0 variant featuring AI-powered victim profiling capabilities. According to researchers at Trend Micro, the new affiliate panel analyzes victim financial disclosures, employee LinkedIn data, and historical breach records to dynamically negotiate ransom amounts and timing.\n\nThe variant also introduces a "double-double extortion" model: encrypting data, threatening public release, and now also offering the data for sale to competitors on a closed auction platform if the victim refuses to pay within a deadline. This compounds the pressure on victim organizations already facing regulatory disclosure deadlines.\n\nDefenders are advised to prioritize offline backups, network segmentation, and continuous dark-web monitoring for early signs of exfiltration. The FBI and Europol have jointly issued an advisory noting that paying the ransom does not guarantee data deletion and may constitute a sanctions violation if the recipient is a designated entity.',
    category: 'Malware',
    severity: 'critical',
    source: 'The Hacker News',
    author: 'Ravie Lakshmanan',
    publishedAt: daysAgo(0, 7),
    readTime: 9,
    tags: ['Ransomware', 'LockBit', 'AI', 'Extortion'],
    featured: true,
  },
  {
    id: 'art-003',
    title: 'Zero-Day in Fortinet FortiGate VPNs Actively Exploited',
    summary:
      'A pre-authentication remote code execution vulnerability in FortiOS SSL VPN is being exploited by a China-nexus APT group targeting government and telecom sectors.',
    content:
      'Fortinet disclosed a critical pre-authentication remote code execution vulnerability in FortiOS SSL VPN (CVE-2024-23113) on Monday, confirming that the flaw has been exploited in the wild since at least November 2023. The vulnerability stems from improper validation of Crafted Requests in the SSL VPN web interface, allowing unauthenticated attackers to execute arbitrary code as root.\n\nMandiant attributed the exploitation campaign to UNC3886, a China-nexus espionage actor that has historically targeted network edge devices to establish persistent backdoor access. The actor used the vulnerability to deploy custom malware on FortiGate appliances that survived factory resets by writing directly to the bootloader partition.\n\nFortinet has released FortiOS version 7.4.3, 7.2.7, and 7.0.14 to address the issue. Organizations using FortiGate firewalls with SSL VPN enabled are urged to patch immediately, restrict VPN access to known IP ranges, and audit running processes for unexpected binaries. CISA has added the CVE to its Known Exploited Vulnerabilities catalog with a federal remediation deadline of three weeks.',
    category: 'Vulnerability',
    severity: 'critical',
    source: 'Krebs on Security',
    author: 'Brian Krebs',
    publishedAt: daysAgo(1, 2),
    readTime: 11,
    tags: ['Fortinet', 'VPN', 'APT', 'Zero-Day'],
    featured: true,
  },
  {
    id: 'art-004',
    title: 'Supply Chain Attack Hits npm Package "event-stream" Successor',
    summary:
      'A malicious npm package impersonating a popular event-stream utility has accumulated 50,000+ downloads before being flagged by Socket.dev.',
    content:
      'Security firm Socket.dev reported a typosquatted npm package named "eventstream-utils" that mimicked the long-deprecated "event-stream" library and accumulated more than 50,000 downloads before being removed from the registry. The malicious package contained an install script that scanned developer machines for SSH private keys, AWS credentials, and environment variable files, exfiltrating them to a Telegram bot via an obfuscated payload.\n\nThe attack follows a familiar pattern in the npm ecosystem: target high-download legacy packages whose original maintainers have ceased active development, register plausible-sounding variants, and promote them via Stack Overflow answers and GitHub issues. Socket.dev\'s static analysis flagged the package within hours of its first publish, but the organic discovery pipeline for many organizations lagged by days.\n\nDevelopers are advised to enable npm package provenance verification, pin dependencies to specific versions via lockfiles, and review install scripts for any new dependency. The OpenSSF Scorecards project offers automated scoring of package health signals including maintainer activity and dependency network depth.',
    category: 'Breach',
    severity: 'high',
    source: 'Dark Reading',
    author: 'Jai Vijayan',
    publishedAt: daysAgo(1, 5),
    readTime: 6,
    tags: ['npm', 'Supply Chain', 'Typosquatting'],
    featured: false,
  },
  {
    id: 'art-005',
    title: 'BlackCat Ransomware Rebrands as "BlackSuit" After FBI Takedown',
    summary:
      'Following the December 2023 FBI disruption, ALPHV/BlackCat operators have regrouped under the BlackSuit brand with updated encryption and leak-site infrastructure.',
    content:
      'The ALPHV/BlackCat ransomware operation, which the FBI disrupted in December 2023 by seizing its leak site and offering a decryption tool to victims, has formally rebranded as "BlackSuit" with a new Tor hidden service and revised affiliate agreement. Researchers at Palo Alto Unit 42 noted that the rebranded operation retains the Rust-based encryptor core and continues to target healthcare, manufacturing, and critical infrastructure.\n\nThe rebranding appears to be a coordinated effort to distance the operation from the December takedown while retaining affiliate loyalty. The new leak site features a "transparency dashboard" publishing victim countdown timers, stolen data previews, and a search function for previously leaked files. Affiliates are now required to share 25% of ransoms (up from 20%) in exchange for access to a new automated negotiation chatbot.\n\nHealthcare sector defenders should be aware that BlackSuit has explicitly added hospitals and clinics to its target list, citing the urgency premium of healthcare data. The HHS HC3 has issued an analyst note recommending immutable backup verification and tabletop exercises focused on revenue cycle disruption scenarios.',
    category: 'Malware',
    severity: 'high',
    source: 'SecurityWeek',
    author: 'Mathew Schwartz',
    publishedAt: daysAgo(2, 1),
    readTime: 8,
    tags: ['Ransomware', 'BlackCat', 'Rebrand', 'Healthcare'],
    featured: false,
  },
  {
    id: 'art-006',
    title: 'EU NIS2 Directive Enforcement Begins: What Organizations Must Do',
    summary:
      'The Network and Information Security Directive 2 enters full enforcement across all EU member states, expanding incident reporting obligations to 18 sectors.',
    content:
      'The European Union\'s NIS2 Directive entered full enforcement on October 18, 2024, requiring all 27 member states to apply the new cybersecurity obligations to operators of essential and important services. The directive expands the scope of the original NIS Directive to cover 18 sectors including digital infrastructure, public administration, food production, and manufacturing.\n\nUnder NIS2, in-scope organizations must report significant security incidents to their national CSIRT within 24 hours of detection, followed by a detailed update within 72 hours and a final report within one month. Failure to comply can result in administrative fines of up to €10 million or 2% of global annual revenue, whichever is higher. Management bodies are personally liable for non-compliance and must complete cybersecurity training.\n\nOrganizations should prioritize asset inventory, supply chain risk management, and incident response playbooks that align with the new reporting timelines. ENISA has published a reference implementation guide that maps NIS2 controls to existing ISO 27001 and NIST CSF frameworks to reduce duplicate compliance effort.',
    category: 'Policy',
    severity: 'medium',
    source: 'SecurityWeek',
    author: 'Andy Greenberg',
    publishedAt: daysAgo(2, 6),
    readTime: 10,
    tags: ['NIS2', 'Compliance', 'EU', 'Regulation'],
    featured: false,
  },
  {
    id: 'art-007',
    title: 'Researchers Demonstrate MFA Bypass via Adversary-in-the-Middle',
    summary:
      'A new AiTM phishing kit automates real-time session cookie theft, bypassing push-notification and TOTP-based multi-factor authentication at scale.',
    content:
      'Security researchers at Proofpoint detailed a new adversary-in-the-middle phishing kit called "EvilProxy-X" that automates the theft of authenticated session cookies, effectively bypassing multi-factor authentication including push notifications, TOTP codes, and FIDO2 security keys in configurations that do not enforce channel binding. The kit is marketed on Russian-language cybercrime forums for $400 per month and includes templates impersonating Microsoft 365, Google Workspace, and Okta sign-in pages.\n\nThe attack works by proxying the victim\'s browser session in real time through an attacker-controlled server. When the victim submits their credentials and completes the MFA challenge on the spoofed page, the kit forwards the request to the legitimate service and captures the resulting session cookie. The attacker then imports the cookie into their own browser, gaining access without needing to re-authenticate.\n\nDefenders should deploy FIDO2 security keys with attestation enforcement, configure conditional access policies that bind sessions to device identity, and monitor for impossible-travel anomalies. Microsoft has begun rolling out token-binding for Entra ID sessions to mitigate this class of attack.',
    category: 'Research',
    severity: 'high',
    source: 'Dark Reading',
    author: 'Kelly Jackson Higgins',
    publishedAt: daysAgo(3, 4),
    readTime: 8,
    tags: ['MFA', 'Phishing', 'AiTM', 'Session'],
    featured: false,
  },
  {
    id: 'art-008',
    title: 'AI-Powered Vishing Campaign Targets C-Suite with Cloned Voices',
    summary:
      'Threat actors are using commercial voice-cloning services to impersonate CEOs and CFOs in phone-based social engineering attacks against finance teams.',
    content:
      'A wave of AI-powered voice phishing (vishing) attacks targeting Fortune 500 finance teams has been documented by researchers at Pindrop and Agari. The attacks use commercial voice-cloning services such as ElevenLabs and Resemble to synthesize convincing replicas of executive voices from publicly available earnings call recordings and podcast appearances. The synthetic voice is then used in live phone calls to instruct finance personnel to initiate urgent wire transfers.\n\nOne documented case involved a Hong Kong-based multinational that transferred $25 million to attacker-controlled accounts after a deepfake video call appeared to show the company\'s CFO and several colleagues authorizing the transaction. The attackers had pre-recorded deepfake video segments and used real-time lip-sync to respond to questions during the call.\n\nOrganizations should establish out-of-band verification protocols for any financial transaction above a defined threshold, train finance staff on deepfake awareness, and consider deploying voice-biometric detection tools at the help desk. Regulators in the US, UK, and Singapore have issued alerts noting the increasing sophistication of synthetic media attacks.',
    category: 'Breach',
    severity: 'high',
    source: 'Krebs on Security',
    author: 'Brian Krebs',
    publishedAt: daysAgo(3, 8),
    readTime: 7,
    tags: ['Deepfake', 'Vishing', 'Social Engineering', 'BEC'],
    featured: false,
  },
  {
    id: 'art-009',
    title: 'Microsoft Patch Tuesday: 90 Flaws Including 9 Critical RCEs',
    summary:
      'October\'s Patch Tuesday addresses 90 vulnerabilities across Windows, Office, and Azure, with 9 rated critical and one actively exploited in the wild.',
    content:
      'Microsoft released its October 2024 Patch Tuesday update addressing 90 vulnerabilities, including 9 rated critical and one actively exploited zero-day. The actively exploited flaw, CVE-2024-43572, is a remote code execution vulnerability in the Microsoft Management Console that allows attackers to execute arbitrary code by tricking a user into opening a malicious MSC file.\n\nThe most severe of the patched vulnerabilities is CVE-2024-43583, a TLS spoofing flaw in Windows Schannel rated 9.8 CVSS that could allow man-in-the-middle attackers to decrypt and modify encrypted traffic. Microsoft also patched four elevation-of-privilege vulnerabilities in the Windows Kernel and two critical RCE flaws in the Remote Desktop Services.\n\nAdministrators should prioritize patching CVE-2024-43572 immediately due to active exploitation, test and deploy the Schannel update within the standard patch window, and review any recently opened MSC files on user workstations. The November update is expected to include additional fixes for the Kerberos PAC signature bypass flaws disclosed in September.',
    category: 'Vulnerability',
    severity: 'high',
    source: 'BleepingComputer',
    author: 'Sergiu Gatlan',
    publishedAt: daysAgo(4, 2),
    readTime: 6,
    tags: ['Microsoft', 'Patch Tuesday', 'RCE', 'Windows'],
    featured: false,
  },
  {
    id: 'art-010',
    title: 'Google Pushes Post-Quantum TLS to 100% of Chrome Traffic',
    summary:
      'Google has completed the rollout of X25519Kyber768 post-quantum key encapsulation across all Chrome desktop and Android clients.',
    content:
      'Google announced this week that it has completed the global rollout of post-quantum TLS key exchange in Chrome, with 100% of desktop and Android Chrome clients now negotiating X25519Kyber768 by default. The hybrid key exchange combines the classical elliptic curve X25519 with the Kyber-768 module from the NIST FIPS 203 post-quantum standard, providing protection against "harvest now, decrypt later" attacks where adversaries record encrypted traffic today for future cryptanalysis with quantum computers.\n\nThe rollout, which began in August 2023 with a 10% initial deployment, faced several interoperability challenges including a small percentage of enterprise TLS inspection appliances that mishandled the larger ClientHello messages. Google worked with major middlebox vendors to ensure compatibility before ramping to full deployment.\n\nServer operators should ensure their TLS stacks support the X25519Kyber768 group identifier (0x6399) and verify that any in-path TLS inspection appliances have been updated to handle the larger handshake messages. Cloudflare, Fastly, and Amazon CloudFront have all announced support for the hybrid key exchange across their edge networks.',
    category: 'Industry',
    severity: 'info',
    source: 'The Hacker News',
    author: 'Ivan Mejia',
    publishedAt: daysAgo(4, 10),
    readTime: 5,
    tags: ['Post-Quantum', 'TLS', 'Chrome', 'Cryptography'],
    featured: false,
  },
  {
    id: 'art-011',
    title: 'CISA Adds Six CVEs to Known Exploited Vulnerabilities Catalog',
    summary:
      'Six new CVEs affecting Cisco, Adobe, and SAP products have been added to the KEV catalog with federal agency remediation deadlines ranging from 21 to 30 days.',
    content:
      'CISA added six new vulnerabilities to its Known Exploited Vulnerabilities (KEV) catalog this week, all of which have been confirmed as actively exploited in the wild. The additions include three Cisco IOS XE flaws affecting web UI management interfaces that were first disclosed in October 2023, two Adobe ColdFusion vulnerabilities allowing unauthenticated file read and arbitrary code execution, and an SAP NetWeaver flaw enabling authenticated remote code execution.\n\nUnder Binding Operational Directive 22-01, federal agencies are required to remediate all KEV catalog entries within the specified deadlines (typically 21 days for high-severity flaws, 30 days for moderate severity). Private sector organizations are strongly encouraged to use the catalog as a baseline patching priority list.\n\nResearchers at VulnCheck noted that 87% of the CVEs added to the KEV catalog in 2024 were exploited within 30 days of public disclosure, underscoring the importance of rapid patching cycles for internet-facing infrastructure. Organizations without formal vulnerability management programs should at minimum subscribe to KEV catalog updates and triage those CVEs as critical priority items.',
    category: 'Policy',
    severity: 'medium',
    source: 'CVE.org',
    author: 'CISA Bulletin',
    publishedAt: daysAgo(5, 1),
    readTime: 4,
    tags: ['CISA', 'KEV', 'Patching', 'Cisco'],
    featured: false,
  },
  {
    id: 'art-012',
    title: 'Snowflake Credential Theft Campaign Hits 165 Organizations',
    summary:
      'A threat actor using infostealer-obtained credentials has compromised at least 165 Snowflake customer tenants, including AT&T and Ticketmaster.',
    content:
      'Mandiant published a detailed analysis of a campaign attributed to UNC5537, a financially motivated threat actor that has used credentials stolen by infostealer malware to access at least 165 Snowflake customer tenants since April 2024. The campaign resulted in data theft and extortion affecting high-profile victims including AT&T (reportedly 109 million customer records), Ticketmaster, and Santander Bank.\n\nThe attacks exploited customers that had not enforced multi-factor authentication on their Snowflake accounts, combined with credentials that had been previously exfiltrated by infostealers such as VIDAR, RISEPRO, and REDLINE. The threat actor used a custom Snowflake database access tool to enumerate customer databases, exfiltrate data to cloud storage, and subsequently contact victims for extortion payments.\n\nSnowflake has since mandated MFA enforcement for all customer accounts and published a security hardening guide. Organizations using any SaaS application for sensitive data storage should review authentication logs for anomalous access patterns, enforce MFA on all privileged accounts, and consider using credential monitoring services that cross-reference internal identities against published infostealer datasets.',
    category: 'Breach',
    severity: 'critical',
    source: 'BleepingComputer',
    author: 'Lawrence Abrams',
    publishedAt: daysAgo(6, 3),
    readTime: 10,
    tags: ['Snowflake', 'Infostealer', 'Data Breach', 'MFA'],
    featured: false,
  },
]

const VULNERABILITY_ALERTS: VulnerabilityAlert[] = [
  {
    cveId: 'CVE-2024-23113',
    title: 'FortiOS SSL VPN Format String Vulnerability',
    affectedProduct: 'Fortinet FortiGate SSL VPN',
    cvssScore: 9.8,
    severity: 'critical',
    publishedDate: daysAgo(1),
    patched: true,
    description:
      'Pre-authentication format string vulnerability in FortiOS SSL VPN allows remote code execution as root via crafted HTTP requests.',
  },
  {
    cveId: 'CVE-2024-43572',
    title: 'Microsoft Management Console RCE',
    affectedProduct: 'Microsoft Windows MMC',
    cvssScore: 8.8,
    severity: 'high',
    publishedDate: daysAgo(2),
    patched: true,
    description:
      'Remote code execution vulnerability in MMC exploited in the wild via malicious MSC files opened by users.',
  },
  {
    cveId: 'CVE-2024-38063',
    title: 'Windows TCP/IP IPv6 Remote Code Execution',
    affectedProduct: 'Microsoft Windows Server 2019+',
    cvssScore: 9.8,
    severity: 'critical',
    publishedDate: daysAgo(3),
    patched: true,
    description:
      'Wormable remote code execution in Windows TCP/IP stack via malformed IPv6 packets. No user interaction required.',
  },
  {
    cveId: 'CVE-2024-3400',
    title: 'Palo Alto PAN-OS Command Injection',
    affectedProduct: 'Palo Alto GlobalProtect Gateway',
    cvssScore: 10.0,
    severity: 'critical',
    publishedDate: daysAgo(5),
    patched: true,
    description:
      'Unauthenticated command injection in GlobalProtect gateway allows root-level RCE via crafted SAML requests.',
  },
  {
    cveId: 'CVE-2024-21887',
    title: 'Ivanti Connect Secure Command Injection',
    affectedProduct: 'Ivanti Connect Secure / Policy Secure',
    cvssScore: 9.1,
    severity: 'critical',
    publishedDate: daysAgo(7),
    patched: false,
    description:
      'Authenticated command injection chained with CVE-2023-46805 for unauthenticated RCE on Ivanti VPN appliances.',
  },
  {
    cveId: 'CVE-2024-20767',
    title: 'Adobe ColdFusion Improper Access Control',
    affectedProduct: 'Adobe ColdFusion 2023 / 2021',
    cvssScore: 7.4,
    severity: 'high',
    publishedDate: daysAgo(4),
    patched: true,
    description:
      'Improper access control in Adobe ColdFusion allows unauthenticated attackers to read arbitrary files and execute code.',
  },
]

const SECURITY_ADVISORIES: SecurityAdvisory[] = [
  {
    id: 'adv-001',
    title: 'Joint Advisory: Volt Typhoon Critical Infrastructure Targeting',
    organization: 'CISA',
    date: daysAgo(0, 5),
    urgency: 'emergency',
    summary:
      'CISA, FBI, and NSA jointly warn that China-nexus APT Volt Typhoon has maintained persistent access to US critical infrastructure for 5+ years. Network defenders urged to hunt for living-off-the-land techniques.',
  },
  {
    id: 'adv-002',
    title: 'FBI Flash: BlackCat / ALPHV Rebrand Indicators of Compromise',
    organization: 'FBI',
    date: daysAgo(1),
    urgency: 'alert',
    summary:
      'FBI releases updated IOCs for the rebranded BlackSuit ransomware variant. Includes YARA rules, mutex names, and Bitcoin wallet cluster identifiers for victim identification.',
  },
  {
    id: 'adv-003',
    title: 'NCSC Guidance: Securing AI/ML Supply Chains',
    organization: 'NCSC',
    date: daysAgo(2),
    urgency: 'advisory',
    summary:
      'UK NCSC publishes new guidelines for securing machine learning supply chains including model provenance verification, training data integrity, and inference endpoint monitoring.',
  },
  {
    id: 'adv-004',
    title: 'Europol Alert: LockBit 4.0 Affiliate Recruitment Campaign',
    organization: 'Europol',
    date: daysAgo(4),
    urgency: 'alert',
    summary:
      'Europol warns that LockBit operators are recruiting new affiliates via Telegram and Ramp forums. Identifies TOR infrastructure and known affiliate handles for monitoring.',
  },
]

const TRENDING_TOPICS: TrendingTopic[] = [
  { topic: 'Log4Shell Bypass', mentions: 4823, trendPct: 312, trendUp: true },
  { topic: 'BlackCat Rebrand', mentions: 3611, trendPct: 187, trendUp: true },
  { topic: 'NIS2 Compliance', mentions: 2944, trendPct: 89, trendUp: true },
  { topic: 'AI-Powered Phishing', mentions: 2718, trendPct: 156, trendUp: true },
  { topic: 'Fortinet VPN Exploit', mentions: 2104, trendPct: 234, trendUp: true },
  { topic: 'Snowflake Breach', mentions: 1893, trendPct: 34, trendUp: false },
  { topic: 'Post-Quantum TLS', mentions: 1456, trendPct: 67, trendUp: true },
  { topic: 'Deepfake Vishing', mentions: 1287, trendPct: 18, trendUp: false },
]

// ============================================================================
// Constants & Config
// ============================================================================

const SEVERITY_CONFIG: Record<
  ArticleSeverity,
  { label: string; borderColor: string; textColor: string; bgColor: string; icon: typeof Info }
> = {
  info: {
    label: 'Info',
    borderColor: 'border-l-slate-500',
    textColor: 'text-slate-400',
    bgColor: 'bg-slate-500/10',
    icon: Info,
  },
  low: {
    label: 'Low',
    borderColor: 'border-l-cyan',
    textColor: 'text-cyan',
    bgColor: 'bg-cyan/10',
    icon: Info,
  },
  medium: {
    label: 'Medium',
    borderColor: 'border-l-cyber-amber',
    textColor: 'text-cyber-amber',
    bgColor: 'bg-cyber-amber/10',
    icon: AlertTriangle,
  },
  high: {
    label: 'High',
    borderColor: 'border-l-orange-500',
    textColor: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
    icon: ShieldAlert,
  },
  critical: {
    label: 'Critical',
    borderColor: 'border-l-cyber-red',
    textColor: 'text-cyber-red',
    bgColor: 'bg-cyber-red/10',
    icon: AlertOctagon,
  },
}

const CATEGORY_CONFIG: Record<
  ArticleCategory,
  { color: string; icon: typeof Bug }
> = {
  Vulnerability: { color: '#EF4444', icon: Bug },
  Breach: { color: '#F59E0B', icon: ShieldAlert },
  Malware: { color: '#8B5CF6', icon: Skull },
  Policy: { color: '#06B6D4', icon: Shield },
  Research: { color: '#22C55E', icon: Database },
  Industry: { color: '#00E5FF', icon: Server },
}

const CVSS_COLOR: Record<CveSeverity, string> = {
  low: '#22C55E',
  medium: '#F59E0B',
  high: '#FB923C',
  critical: '#EF4444',
}

const URGENCY_CONFIG: Record<
  AdvisoryUrgency,
  { label: string; color: string; bgClass: string; textClass: string; icon: typeof Megaphone }
> = {
  advisory: {
    label: 'Advisory',
    color: '#06B6D4',
    bgClass: 'bg-cyan/10 border-cyan/30',
    textClass: 'text-cyan',
    icon: Megaphone,
  },
  alert: {
    label: 'Alert',
    color: '#F59E0B',
    bgClass: 'bg-cyber-amber/10 border-cyber-amber/30',
    textClass: 'text-cyber-amber',
    icon: AlertTriangle,
  },
  emergency: {
    label: 'Emergency',
    color: '#EF4444',
    bgClass: 'bg-cyber-red/10 border-cyber-red/30',
    textClass: 'text-cyber-red',
    icon: AlertOctagon,
  },
}

const FILTER_TABS: FilterTab[] = [
  'All',
  'Vulnerability',
  'Breach',
  'Malware',
  'Policy',
  'Research',
  'Industry',
]

// ============================================================================
// Utility functions
// ============================================================================

function relativeTime(date: Date): string {
  const diff = NOW.getTime() - date.getTime()
  const minutes = Math.floor(diff / (60 * 1000))
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'yesterday'
  return `${days}d ago`
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatNumber(n: number): string {
  return n.toLocaleString('en-US')
}

function severityFromCvss(score: number): CveSeverity {
  if (score >= 9) return 'critical'
  if (score >= 7) return 'high'
  if (score >= 4) return 'medium'
  return 'low'
}

// ============================================================================
// Animation Variants
// ============================================================================

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' as const },
  },
}

const cardStaggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
}

const cardStaggerItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: 'easeOut' as const },
  },
}

// ============================================================================
// Section 1: Header
// ============================================================================

function PageHeader() {
  return (
    <motion.section variants={itemVariants} className="text-center sm:text-left">
      <div className="inline-flex items-center gap-3 mb-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan/10 border border-cyan/20 glow-cyan">
          <Newspaper className="h-6 w-6 text-cyan" />
        </div>
        <Badge variant="outline" className="border-cyan/40 text-cyan bg-cyan/5 px-3 py-1">
          <span className="inline-block h-2 w-2 rounded-full bg-cyan mr-2 animate-pulse-glow" />
          CYBER SECURITY INTELLIGENCE
        </Badge>
      </div>
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
        <span className="gradient-text">Cyber News &amp; Threat Intel</span>
      </h1>
      <p className="mt-3 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto sm:mx-0">
        Stay informed about the latest cybersecurity threats, vulnerabilities, and industry news.
        Curated feeds from trusted sources.
      </p>

      {/* Mini-stats row */}
      <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-3 justify-center sm:justify-start">
        <span className="badge-cyber">
          <Newspaper className="h-3 w-3" />
          Today&apos;s Articles: {NEWS_ARTICLES.length}
        </span>
        <span className="badge-cyber">
          <AlertTriangle className="h-3 w-3" />
          Active CVEs: {VULNERABILITY_ALERTS.length}
        </span>
        <span className="badge-cyber">
          <Server className="h-3 w-3" />
          Sources: 8
        </span>
        <span className="badge-cyber">
          <Clock className="h-3 w-3" />
          Avg Read: {Math.round(NEWS_ARTICLES.reduce((s, a) => s + a.readTime, 0) / NEWS_ARTICLES.length)} min
        </span>
      </div>
    </motion.section>
  )
}

// ============================================================================
// Section 2: Featured Stories
// ============================================================================

function FeaturedStories({
  onReadMore,
}: {
  onReadMore: (article: NewsArticle) => void
}) {
  const featured = NEWS_ARTICLES.filter((a) => a.featured).slice(0, 3)

  return (
    <motion.section variants={itemVariants} aria-label="Featured stories">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-cyan" />
          Featured Stories
        </h2>
        <span className="text-xs text-muted-foreground hidden sm:inline">
          Hand-picked by our editorial team
        </span>
      </div>
      <motion.div
        variants={cardStaggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5"
      >
        {featured.map((article) => {
          const catCfg = CATEGORY_CONFIG[article.category]
          const CatIcon = catCfg.icon
          const sevCfg = SEVERITY_CONFIG[article.severity]
          return (
            <motion.article
              key={article.id}
              variants={cardStaggerItem}
              className="glass-strong card-accent card-lift rounded-xl overflow-hidden flex flex-col cursor-pointer group"
              onClick={() => onReadMore(article)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onReadMore(article)
                }
              }}
              aria-label={`Read featured article: ${article.title}`}
            >
              {/* Top accent bar */}
              <div
                className="h-1 w-full"
                style={{
                  background: `linear-gradient(90deg, transparent, ${catCfg.color}, transparent)`,
                }}
              />
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-3">
                  <Badge
                    variant="outline"
                    className="gap-1.5 border-cyan/40 text-cyan bg-cyan/5"
                  >
                    <CatIcon className="h-3 w-3" />
                    {article.category}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="gap-1 border-cyber-purple/40 text-cyber-purple bg-cyber-purple/5"
                  >
                    <Sparkles className="h-3 w-3" />
                    FEATURED
                  </Badge>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug group-hover:text-cyan transition-colors line-clamp-3 text-balance">
                  {article.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-3 flex-1">
                  {article.summary}
                </p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-medium text-cyan truncate">{article.source}</span>
                  </div>
                  <span className="shrink-0">{relativeTime(article.publishedAt)}</span>
                </div>
                <Separator className="my-3 bg-cyan/10" />
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
                    <User className="h-3 w-3 shrink-0" />
                    <span className="truncate">{article.author}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground shrink-0">
                    <Clock className="h-3 w-3" />
                    {article.readTime} min
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-xs">
                  <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full', sevCfg.bgColor, sevCfg.textColor)}>
                    <sevCfg.icon className="h-3 w-3" />
                    {sevCfg.label}
                  </span>
                  <span className="text-cyan font-medium ml-auto group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                    Read More
                    <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </motion.article>
          )
        })}
      </motion.div>
    </motion.section>
  )
}

// ============================================================================
// Section 3a: Article Card (feed list item)
// ============================================================================

interface ArticleCardProps {
  article: NewsArticle
  isSaved: boolean
  onToggleSave: (id: string) => void
  onReadMore: (article: NewsArticle) => void
}

function ArticleCard({ article, isSaved, onToggleSave, onReadMore }: ArticleCardProps) {
  const sevCfg = SEVERITY_CONFIG[article.severity]
  const catCfg = CATEGORY_CONFIG[article.category]
  const CatIcon = catCfg.icon

  return (
    <article
      className={cn(
        'glass card-lift rounded-lg border-l-4 overflow-hidden transition-all hover:border-cyan/30',
        sevCfg.borderColor
      )}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className="gap-1 border-cyan/30 text-cyan bg-cyan/5"
            >
              <CatIcon className="h-3 w-3" />
              {article.category}
            </Badge>
            <span
              className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider',
                sevCfg.bgColor,
                sevCfg.textColor
              )}
            >
              <sevCfg.icon className="h-3 w-3" />
              {sevCfg.label}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onToggleSave(article.id)}
            className="text-muted-foreground hover:text-cyan transition-colors p-1 rounded-md hover:bg-cyan/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan/40"
            aria-label={isSaved ? 'Remove bookmark' : 'Save article'}
            aria-pressed={isSaved}
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4 text-cyan" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>
        </div>

        <h3 className="mt-2.5 text-base sm:text-lg font-bold text-foreground leading-snug cursor-pointer hover:text-cyan transition-colors">
          <button
            type="button"
            onClick={() => onReadMore(article)}
            className="text-left w-full focus-visible:outline-none focus-visible:underline focus-visible:decoration-cyan focus-visible:underline-offset-4"
          >
            {article.title}
          </button>
        </h3>

        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
          {article.summary}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Server className="h-3 w-3" />
            <span className="font-medium text-cyan">{article.source}</span>
          </span>
          <span className="flex items-center gap-1">
            <User className="h-3 w-3" />
            {article.author}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {relativeTime(article.publishedAt)}
          </span>
          <span className="flex items-center gap-1">
            <span aria-hidden>·</span>
            {article.readTime} min read
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <Tag className="h-3 w-3 text-muted-foreground" />
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/60 border border-cyan/10 text-muted-foreground"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}

// ============================================================================
// Section 3b: News Feed (left column)
// ============================================================================

function NewsFeed({
  onReadMore,
}: {
  onReadMore: (article: NewsArticle) => void
}) {
  const [activeTab, setActiveTab] = useState<FilterTab>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [visibleCount, setVisibleCount] = useState(6)

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return NEWS_ARTICLES.filter((a) => {
      if (activeTab !== 'All' && a.category !== activeTab) return false
      if (q.length === 0) return true
      const haystack =
        `${a.title} ${a.summary} ${a.tags.join(' ')} ${a.author} ${a.source}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [activeTab, searchQuery])

  const visibleArticles = filteredArticles.slice(0, visibleCount)
  const hasMore = filteredArticles.length > visibleArticles.length

  const handleToggleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value as FilterTab)
    setVisibleCount(6)
  }, [])

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    setVisibleCount(6)
  }, [])

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) => prev + 3)
  }, [])

  return (
    <Card className="glass-strong card-accent card-lift h-full">
      <CardHeader className="border-b border-cyan/10">
        <CardTitle className="flex items-center gap-2 text-base">
          <Newspaper className="h-4 w-4 text-cyan" />
          News Feed
        </CardTitle>
        <CardDescription className="text-xs">
          {filteredArticles.length} article{filteredArticles.length === 1 ? '' : 's'}
          {activeTab !== 'All' ? ` in ${activeTab}` : ' total'}
        </CardDescription>

        {/* Filter tabs */}
        <nav
          aria-label="Article category filter"
          className="mt-3 -mb-1 flex flex-wrap gap-1.5"
        >
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => handleTabChange(tab)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-md border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan/40',
                activeTab === tab
                  ? 'bg-cyan/15 text-cyan border-cyan/40 shadow-[0_0_10px_rgba(0,229,255,0.15)]'
                  : 'bg-slate-950/40 text-muted-foreground border-cyan/10 hover:text-foreground hover:border-cyan/30'
              )}
              aria-pressed={activeTab === tab}
            >
              {tab}
            </button>
          ))}
        </nav>

        {/* Search */}
        <div className="mt-3 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search articles, tags, authors…"
            aria-label="Search news articles"
            className="pl-9 bg-slate-950/40 border-cyan/10 placeholder:text-muted-foreground/70 input-cyber"
          />
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {visibleArticles.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <Search className="h-8 w-8 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No articles match your filters.</p>
            <p className="text-xs mt-1">Try a different category or search term.</p>
          </div>
        ) : (
          <motion.div
            variants={cardStaggerContainer}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-3"
          >
            {visibleArticles.map((article) => (
              <motion.div key={article.id} variants={cardStaggerItem}>
                <ArticleCard
                  article={article}
                  isSaved={savedIds.has(article.id)}
                  onToggleSave={handleToggleSave}
                  onReadMore={onReadMore}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {hasMore && (
          <div className="mt-5 flex justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={handleLoadMore}
              className="gap-2 border-cyan/30 text-cyan hover:bg-cyan/10 hover:text-cyan"
            >
              <ChevronRight className="h-4 w-4" />
              Load More
              <span className="text-xs text-muted-foreground ml-1">
                ({filteredArticles.length - visibleArticles.length} remaining)
              </span>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Section 3c: Sidebar — Latest CVE Alerts
// ============================================================================

function CveAlertsList() {
  return (
    <Card className="glass-strong card-accent card-lift h-full">
      <CardHeader className="border-b border-cyan/10">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldAlert className="h-4 w-4 text-cyber-red" />
          Latest CVE Alerts
        </CardTitle>
        <CardDescription className="text-xs">
          Recently disclosed vulnerabilities with active exploitation potential.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-3">
        <ul className="flex flex-col gap-2">
          {VULNERABILITY_ALERTS.map((cve) => {
            const color = CVSS_COLOR[cve.severity]
            return (
              <li
                key={cve.cveId}
                className="rounded-lg border border-cyan/10 bg-slate-950/40 p-3 hover:border-cyan/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-cyan font-semibold shrink-0">
                        {cve.cveId}
                      </span>
                      {cve.patched ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-cyber-green shrink-0" aria-label="Patched" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-cyber-red shrink-0" aria-label="Unpatched" />
                      )}
                    </div>
                    <p className="mt-1 text-xs font-medium text-foreground line-clamp-2 leading-snug">
                      {cve.title}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground truncate">
                      {cve.affectedProduct}
                    </p>
                  </div>
                  <div
                    className="flex flex-col items-center justify-center rounded-md px-2 py-1 shrink-0 min-w-[3rem]"
                    style={{
                      backgroundColor: `${color}1a`,
                      border: `1px solid ${color}40`,
                    }}
                    aria-label={`CVSS score ${cve.cvssScore}, ${cve.severity} severity`}
                  >
                    <span
                      className="text-sm font-bold tabular-nums leading-none"
                      style={{ color }}
                    >
                      {cve.cvssScore.toFixed(1)}
                    </span>
                    <span
                      className="text-[9px] uppercase tracking-wider mt-0.5"
                      style={{ color }}
                    >
                      {cve.severity}
                    </span>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Section 3d: Sidebar — Security Advisories
// ============================================================================

function SecurityAdvisoriesList() {
  return (
    <Card className="glass-strong card-accent card-lift h-full">
      <CardHeader className="border-b border-cyan/10">
        <CardTitle className="flex items-center gap-2 text-base">
          <Megaphone className="h-4 w-4 text-cyber-amber" />
          Security Advisories
        </CardTitle>
        <CardDescription className="text-xs">
          Official guidance from government and law enforcement agencies.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-3">
        <ul className="flex flex-col gap-2">
          {SECURITY_ADVISORIES.map((adv) => {
            const cfg = URGENCY_CONFIG[adv.urgency]
            const UrgIcon = cfg.icon
            return (
              <li
                key={adv.id}
                className="rounded-lg border border-cyan/10 bg-slate-950/40 p-3 hover:border-cyan/30 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                    {adv.organization}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border',
                      cfg.bgClass,
                      cfg.textClass
                    )}
                  >
                    <UrgIcon className="h-2.5 w-2.5" />
                    {cfg.label}
                  </span>
                </div>
                <p className="text-xs font-medium text-foreground leading-snug">
                  {adv.title}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground line-clamp-3 leading-relaxed">
                  {adv.summary}
                </p>
                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formatDate(adv.date)}
                </div>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Section 3e: Sidebar — Trending Topics
// ============================================================================

function TrendingTopicsList() {
  return (
    <Card className="glass-strong card-accent card-lift h-full">
      <CardHeader className="border-b border-cyan/10">
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="h-4 w-4 text-cyber-green" />
          Trending Topics
        </CardTitle>
        <CardDescription className="text-xs">
          Most-mentioned cybersecurity topics in the last 24 hours.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-3">
        <ol className="flex flex-col gap-1.5">
          {TRENDING_TOPICS.map((t, idx) => (
            <li
              key={t.topic}
              className="flex items-center gap-3 rounded-lg border border-cyan/10 bg-slate-950/40 px-3 py-2 hover:border-cyan/30 transition-colors"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold bg-slate-800/80 text-muted-foreground shrink-0">
                {idx + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-foreground truncate">
                    {t.topic}
                  </span>
                  <span className="text-xs font-mono text-cyan tabular-nums shrink-0">
                    {formatNumber(t.mentions)}
                  </span>
                </div>
              </div>
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 text-[11px] font-medium shrink-0',
                  t.trendUp ? 'text-cyber-green' : 'text-cyber-red'
                )}
                aria-label={`${t.trendPct}% ${t.trendUp ? 'increase' : 'decrease'}`}
              >
                {t.trendUp ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {t.trendPct}%
              </span>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// Section 4: Vulnerability Statistics Dashboard
// ============================================================================

interface CategoryDatum {
  name: ArticleCategory
  count: number
  color: string
}

interface SeverityDatum {
  name: string
  value: number
  color: string
}

function buildCategoryData(): CategoryDatum[] {
  const counts: Record<ArticleCategory, number> = {
    Vulnerability: 0,
    Breach: 0,
    Malware: 0,
    Policy: 0,
    Research: 0,
    Industry: 0,
  }
  for (const a of NEWS_ARTICLES) {
    counts[a.category] += 1
  }
  return (Object.keys(counts) as ArticleCategory[]).map((cat) => ({
    name: cat,
    count: counts[cat],
    color: CATEGORY_CONFIG[cat].color,
  }))
}

function buildSeverityData(): SeverityDatum[] {
  const order: ArticleSeverity[] = ['info', 'low', 'medium', 'high', 'critical']
  const colors: Record<ArticleSeverity, string> = {
    info: '#64748B',
    low: '#00E5FF',
    medium: '#F59E0B',
    high: '#FB923C',
    critical: '#EF4444',
  }
  const counts: Record<ArticleSeverity, number> = {
    info: 0,
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  }
  for (const a of NEWS_ARTICLES) {
    counts[a.severity] += 1
  }
  return order.map((sev) => ({
    name: SEVERITY_CONFIG[sev].label,
    value: counts[sev],
    color: colors[sev],
  }))
}

function CategoryBarChart() {
  const data = useMemo(() => buildCategoryData(), [])

  const renderTooltip = (props: {
    active?: boolean
    payload?: ReadonlyArray<{ payload?: CategoryDatum }>
  }) => {
    if (!props.active || !props.payload || props.payload.length === 0) return null
    const datum = props.payload[0]?.payload
    if (!datum) return null
    return (
      <div className="glass-strong rounded-lg p-3 text-sm border border-cyan/20">
        <p className="font-semibold" style={{ color: datum.color }}>
          {datum.name}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {datum.count} article{datum.count === 1 ? '' : 's'}
        </p>
      </div>
    )
  }

  return (
    <Card className="glass-strong card-accent card-lift h-full">
      <CardHeader className="border-b border-cyan/10">
        <CardTitle className="flex items-center gap-2 text-base">
          <Filter className="h-4 w-4 text-cyan" />
          Articles by Category
        </CardTitle>
        <CardDescription className="text-xs">
          Distribution of the 12 curated articles across six news categories.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: -16 }}>
              <XAxis
                dataKey="name"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                axisLine={{ stroke: 'rgba(0,229,255,0.15)' }}
                tickLine={{ stroke: 'rgba(0,229,255,0.15)' }}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={50}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                axisLine={{ stroke: 'rgba(0,229,255,0.15)' }}
                tickLine={{ stroke: 'rgba(0,229,255,0.15)' }}
                allowDecimals={false}
              />
              <RechartsTooltip
                content={renderTooltip}
                cursor={{ fill: 'rgba(0,229,255,0.05)' }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {data.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function SeverityDonutChart() {
  const data = useMemo(() => buildSeverityData(), [])
  const total = data.reduce((s, d) => s + d.value, 0)

  const renderTooltip = (props: {
    active?: boolean
    payload?: ReadonlyArray<{ payload?: SeverityDatum }>
  }) => {
    if (!props.active || !props.payload || props.payload.length === 0) return null
    const datum = props.payload[0]?.payload
    if (!datum) return null
    const pct = total > 0 ? ((datum.value / total) * 100).toFixed(1) : '0.0'
    return (
      <div className="glass-strong rounded-lg p-3 text-sm border border-cyan/20">
        <p className="font-semibold" style={{ color: datum.color }}>
          {datum.name}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {datum.value} article{datum.value === 1 ? '' : 's'} · {pct}%
        </p>
      </div>
    )
  }

  return (
    <Card className="glass-strong card-accent card-lift h-full">
      <CardHeader className="border-b border-cyan/10">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldAlert className="h-4 w-4 text-cyber-purple" />
          Articles by Severity
        </CardTitle>
        <CardDescription className="text-xs">
          Severity mix of the curated feed, from informational to critical.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={88}
                paddingAngle={3}
                dataKey="value"
                nameKey="name"
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip content={renderTooltip} />
              <Legend
                verticalAlign="bottom"
                height={32}
                iconType="circle"
                formatter={(value: string) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
                wrapperStyle={{ fontSize: '11px' }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Center label overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none -mt-8">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Total
            </span>
            <span className="text-2xl font-bold gradient-text tabular-nums">
              {total}
            </span>
            <span className="text-[10px] text-muted-foreground">articles</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function VulnerabilityStatsDashboard() {
  return (
    <motion.section variants={itemVariants} aria-label="Vulnerability statistics dashboard">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
          <Database className="h-5 w-5 text-cyan" />
          Vulnerability Statistics
        </h2>
        <span className="text-xs text-muted-foreground hidden sm:inline">
          Live breakdown of current feed
        </span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <CategoryBarChart />
        <SeverityDonutChart />
      </div>
    </motion.section>
  )
}

// ============================================================================
// Section 5: Newsletter Subscribe Card
// ============================================================================

function NewsletterCard() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      if (!isValidEmail) return
      setSubmitted(true)
      setEmail('')
      // Auto-reset after a delay so the user can subscribe again
      window.setTimeout(() => setSubmitted(false), 5000)
    },
    [isValidEmail]
  )

  return (
    <motion.section variants={itemVariants} aria-label="Newsletter subscription">
      <Card className="glass-strong card-accent card-lift overflow-hidden">
        <div
          className="h-1 w-full"
          style={{
            background: 'linear-gradient(90deg, #00E5FF, #8B5CF6, #06B6D4)',
          }}
        />
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-cyan/10 border border-cyan/20 glow-cyan shrink-0">
              <Mail className="h-7 w-7 text-cyan" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold">
                <span className="gradient-text">Subscribe to ThreatZero Daily</span>
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Get the latest cybersecurity news delivered to your inbox every morning.
              </p>
              <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1.5">
                <User className="h-3 w-3" />
                Join 12,000+ security professionals
              </p>

              {submitted ? (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-lg border border-cyber-green/30 bg-cyber-green/10 px-4 py-3 text-sm text-cyber-green animate-bounce-in"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    Subscribed! Check your inbox tomorrow morning for your first digest.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="mt-4 flex flex-col sm:flex-row gap-2 max-w-lg"
                  noValidate
                >
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      aria-label="Email address"
                      aria-invalid={email.length > 0 && !isValidEmail}
                      required
                      className="pl-9 bg-slate-950/40 border-cyan/10"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={!isValidEmail}
                    className="gap-2 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                  >
                    <Zap className="h-4 w-4" />
                    Subscribe
                  </Button>
                </form>
              )}
              {email.length > 0 && !isValidEmail && (
                <p className="mt-2 text-xs text-cyber-red" role="alert">
                  Please enter a valid email address.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  )
}

// ============================================================================
// Section 6: Footer CTA
// ============================================================================

function FooterCTA() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  return (
    <motion.section variants={itemVariants}>
      <Card className="glass card-accent">
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyber-purple/15 border border-cyber-purple/20">
              <Lock className="h-5 w-5 text-cyber-purple" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Want to learn more?</h3>
              <p className="text-sm text-muted-foreground">
                Explore ThreatZero&apos;s learning modules and security quizzes to build resilience.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setCurrentPage('learn')}
            className="gap-2 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20 shrink-0"
          >
            Start Learning
            <ChevronRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </motion.section>
  )
}

// ============================================================================
// Article Detail Dialog
// ============================================================================

interface ArticleDialogProps {
  article: NewsArticle | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function ArticleDetailDialog({ article, open, onOpenChange }: ArticleDialogProps) {
  if (!article) return null
  const catCfg = CATEGORY_CONFIG[article.category]
  const sevCfg = SEVERITY_CONFIG[article.severity]
  const CatIcon = catCfg.icon

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-strong border-cyan/20 max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge
              variant="outline"
              className="gap-1 border-cyan/40 text-cyan bg-cyan/5"
            >
              <CatIcon className="h-3 w-3" />
              {article.category}
            </Badge>
            <span
              className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider',
                sevCfg.bgColor,
                sevCfg.textColor
              )}
            >
              <sevCfg.icon className="h-3 w-3" />
              {sevCfg.label}
            </span>
            <span className="text-xs text-muted-foreground ml-auto">
              {formatDate(article.publishedAt)}
            </span>
          </div>
          <DialogTitle className="text-xl sm:text-2xl font-bold leading-tight pr-8">
            {article.title}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {article.summary}
          </DialogDescription>
        </DialogHeader>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground border-y border-cyan/10 py-2.5">
          <span className="flex items-center gap-1.5">
            <Server className="h-3 w-3" />
            <span className="font-medium text-cyan">{article.source}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <User className="h-3 w-3" />
            {article.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3 w-3" />
            {article.readTime} min read
          </span>
        </div>

        {/* Body */}
        <div className="text-sm text-foreground/90 leading-relaxed space-y-3">
          {article.content.split('\n\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-cyan/10">
          <Tag className="h-3 w-3 text-muted-foreground" />
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/60 border border-cyan/10 text-muted-foreground"
            >
              #{tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground hover:text-cyan"
            onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(article.title + ' ' + article.source)}`, '_blank', 'noopener,noreferrer')}
            aria-label={`Search for ${article.title} on the web`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View on source site
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-cyan/30 text-cyan hover:bg-cyan/10"
            onClick={() => onOpenChange(false)}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================================
// Page
// ============================================================================

export default function NewsPage() {
  const [dialogArticle, setDialogArticle] = useState<NewsArticle | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleReadMore = useCallback((article: NewsArticle) => {
    setDialogArticle(article)
    setDialogOpen(true)
  }, [])

  const handleDialogChange = useCallback((open: boolean) => {
    setDialogOpen(open)
    if (!open) {
      // Slight delay to allow exit animation before clearing the article data
      window.setTimeout(() => setDialogArticle(null), 200)
    }
  }, [])

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-8"
        >
          {/* ─── Section 1: Hero / Header ─── */}
          <PageHeader />

          {/* ─── Section 2: Featured Stories ─── */}
          <FeaturedStories onReadMore={handleReadMore} />

          {/* ─── Section 3: News Feed + Sidebar ─── */}
          <motion.section variants={itemVariants} aria-label="News feed and sidebar">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <NewsFeed onReadMore={handleReadMore} />
              </div>
              <div className="lg:col-span-1 flex flex-col gap-6">
                <CveAlertsList />
                <SecurityAdvisoriesList />
                <TrendingTopicsList />
              </div>
            </div>
          </motion.section>

          {/* ─── Section 4: Vulnerability Statistics Dashboard ─── */}
          <VulnerabilityStatsDashboard />

          {/* ─── Section 5: Newsletter Subscribe Card ─── */}
          <NewsletterCard />

          {/* ─── Section 6: Footer CTA ─── */}
          <FooterCTA />
        </motion.div>
      </div>

      {/* Article detail dialog */}
      <ArticleDetailDialog
        article={dialogArticle}
        open={dialogOpen}
        onOpenChange={handleDialogChange}
      />
    </div>
  )
}
