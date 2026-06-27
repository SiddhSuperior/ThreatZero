'use client'

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import {
  Shield,
  Target,
  Crosshair,
  Lock,
  Terminal,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Trophy,
  RotateCcw,
  ChevronRight,
  Brain,
  Mail,
  KeyRound,
  UserX,
  Network,
  ArrowLeft,
  Sparkles,
  Gauge,
  Lightbulb,
  Skull,
  ScrollText,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

// ─── Types ──────────────────────────────────────────────────
type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
type ScenarioCategory = 'Phishing' | 'Ransomware' | 'Insider' | 'Credential' | 'Supply Chain'

interface DecisionOption {
  id: string
  label: string
  detail: string
  feedback: string
  securityDelta: number // -20 to +20
  intelDelta: number // -10 to +10
  isOptimal: boolean
}

interface ScenarioStage {
  id: string
  title: string
  situation: string
  intelFeed: string[] // lines of "terminal output"
  options: DecisionOption[]
}

interface Scenario {
  id: string
  title: string
  category: ScenarioCategory
  difficulty: Difficulty
  duration: string
  description: string
  attacker: string
  attackerIcon: typeof Skull
  icon: typeof Target
  accent: string // hex color
  stages: ScenarioStage[]
  lessons: string[]
}

interface DecisionLog {
  stageId: string
  optionId: string
  securityDelta: number
  intelDelta: number
}

// ─── Scenarios Data ─────────────────────────────────────────
const SCENARIOS: Scenario[] = [
  {
    id: 'phishing-campaign',
    title: 'Spear-Phishing Campaign',
    category: 'Phishing',
    difficulty: 'Beginner',
    duration: '5 min',
    description: 'A targeted phishing wave hits your finance team. Decide how to defend.',
    attacker: 'APT-29 (Cozy Bear)',
    attackerIcon: Skull,
    icon: Mail,
    accent: '#EF4444',
    stages: [
      {
        id: 'p1',
        title: 'Initial Email Wave',
        situation:
          'Your CFO forwards an email that appears to come from the CEO, asking her to wire $47,000 to a "new vendor" for an urgent acquisition. The sender domain is ceo-náme@company-secure.com — note the accented character.',
        intelFeed: [
          '[INCIDENT] 03:14 UTC — Suspicious inbound surge detected',
          '[FILTER] 38 emails quarantined, 12 bypassed gateway',
          '[SENDER] SPF=softfail, DKIM=none, DMARC=reject (not enforced)',
          '[TARGET] CFO, Controller, AP Clerk',
          '[URGENCY] Wire transfer requested within 2 hours',
        ],
        options: [
          {
            id: 'p1-a',
            label: 'Block the domain & alert the CFO immediately',
            detail: 'Quarantine all mail from ceo-náme@company-secure.com and call the CFO on a known-good number.',
            feedback:
              'Excellent — you stopped the wire before it left the building. The spoofed domain used a homoglyph attack (á instead of a) that the human eye often misses. Always verify high-value requests out-of-band.',
            securityDelta: 18,
            intelDelta: 8,
            isOptimal: true,
          },
          {
            id: 'p1-b',
            label: 'Reply asking the "CEO" to confirm the request',
            detail: 'Send a reply email to verify the request.',
            feedback:
              'Risky — replying to the attacker confirms your address is monitored and responsive. They will likely escalate the social engineering. Never reply to the suspicious sender itself.',
            securityDelta: -8,
            intelDelta: -4,
            isOptimal: false,
          },
          {
            id: 'p1-c',
            label: 'Forward to IT and wait for their response',
            detail: 'Send to the IT helpdesk ticket queue and resume work.',
            feedback:
              'Too slow — wire fraud attackers weaponize urgency for a reason. Average IT response time is 4+ hours; the wire would already be gone. Use direct phone outreach to executives for financial requests.',
            securityDelta: -4,
            intelDelta: 2,
            isOptimal: false,
          },
        ],
      },
      {
        id: 'p2',
        title: 'Containment & Forensics',
        situation:
          'The CFO confirms she almost clicked. Now the controller reports the same email with an attached "invoice.pdf" — she did open it. What is your next move?',
        intelFeed: [
          '[EDR] Endpoint EDR-0492 beaconed to 185.220.101.47 (known C2)',
          '[PROCESS] powershell.exe spawned from AcroRd32.exe — suspicious',
          '[NETWORK] Outbound HTTPS to TOR exit node observed',
          '[TIME] Compromise window: ~14 minutes',
        ],
        options: [
          {
            id: 'p2-a',
            label: 'Isolate endpoint, trigger IR, preserve memory image',
            detail: 'Network-isolate EDR-0492, page IR, capture volatile memory before shutdown.',
            feedback:
              'Textbook IR — preserving memory before power-off keeps the malware footprint analyzable. The PDF was a dropper for a Cobalt Strike beacon. Containment within 30 minutes typically limits blast radius to one host.',
            securityDelta: 16,
            intelDelta: 9,
            isOptimal: true,
          },
          {
            id: 'p2-b',
            label: 'Run a full antivirus scan, decide based on results',
            detail: 'Wait for AV to scan, then decide if isolation is warranted.',
            feedback:
              'AV signatures lag behind targeted malware. Modern droppers use fileless techniques and living-off-the-land binaries — a full scan gives the attacker 30+ minutes of free dwell time.',
            securityDelta: -10,
            intelDelta: -2,
            isOptimal: false,
          },
          {
            id: 'p2-c',
            label: 'Wipe the machine and re-image from backup',
            detail: 'Skip forensics, just nuke and pave.',
            feedback:
              'You eliminated the threat but destroyed all forensic evidence — root cause stays unknown, and the attacker may have already lateral-moved using harvested credentials. Forensics must precede remediation.',
            securityDelta: -2,
            intelDelta: -8,
            isOptimal: false,
          },
        ],
      },
      {
        id: 'p3',
        title: 'Hardening & Lessons',
        situation:
          'Forensics shows the attacker harvested 3 stored RDP credentials. The wire fraud was stopped. What systemic fix has the highest impact?',
        intelFeed: [
          '[FINDING] Credentials stored in Chrome password manager',
          '[FINDING] No MFA on RDP gateway',
          '[FINDING] DMARC policy set to "none" (monitor only)',
          '[COST] IR cost: $42K, near-miss exposure: $47K',
        ],
        options: [
          {
            id: 'p3-a',
            label: 'Enforce MFA on RDP, DMARC=reject, replace stored creds',
            detail: 'Roll out FIDO2 keys, set DMARC p=reject, deploy enterprise password manager.',
            feedback:
              'A layered defense eliminates the entire attack chain. Industry data shows MFA + DMARC=reject blocks >99% of credential phishing. This is the kind of systemic fix that converts a near-miss into a non-event.',
            securityDelta: 20,
            intelDelta: 10,
            isOptimal: true,
          },
          {
            id: 'p3-b',
            label: 'Re-train finance team on phishing awareness',
            detail: 'Quarterly 30-minute phishing training module.',
            feedback:
              'Training helps but is the weakest control alone — even trained users click 4-15% of the time on realistic spear-phishing. Pair training with technical controls for defense in depth.',
            securityDelta: 4,
            intelDelta: 2,
            isOptimal: false,
          },
          {
            id: 'p3-c',
            label: 'Buy a more expensive email gateway',
            detail: 'Upgrade to a premium email security vendor.',
            feedback:
              'Vendors differ marginally on detection rates. Without DMARC enforcement and identity controls, even the best gateway will let through targeted spear-phishing. Tools without configuration are theater.',
            securityDelta: -2,
            intelDelta: 0,
            isOptimal: false,
          },
        ],
      },
    ],
    lessons: [
      'Verify high-value financial requests out-of-band (phone, in-person)',
      'Homoglyph domains (á, р, е) evade both humans and many email filters',
      'Memory forensics must precede host remediation',
      'MFA + DMARC=reject blocks >99% of credential phishing',
      'Training alone is insufficient — pair with technical controls',
    ],
  },
  {
    id: 'ransomware-outbreak',
    title: 'Ransomware Outbreak',
    category: 'Ransomware',
    difficulty: 'Intermediate',
    duration: '6 min',
    description: 'File servers are encrypting in waves. Contain, eradicate, recover.',
    attacker: 'BlackCat / ALPHV',
    attackerIcon: Skull,
    icon: Lock,
    accent: '#F59E0B',
    stages: [
      {
        id: 'r1',
        title: 'First Indicators',
        situation:
          'Helpdesk gets 7 tickets in 5 minutes: "my documents have a .lock3d extension". SOC sees mass file renames on FS-01. You have <2 minutes before FS-02 starts encrypting.',
        intelFeed: [
          '[ALERT] File rename rate: 4,200/sec on FS-01',
          '[ALERT] SMB connections: 1,247 active to FS-02 (anomalous)',
          '[ALERT] EDR detected lsass.exe credential dump on WS-0117',
          '[TIME] Estimated propagation: 90 seconds to next host',
        ],
        options: [
          {
            id: 'r1-a',
            label: 'Network-isolate FS-01 + FS-02, kill SMB at the switch',
            detail: 'EDR-isolate both file servers; SDN block SMB at the switch level.',
            feedback:
              'Decisive — you starved the ransomware of its propagation channel. Segmentation at the network layer is the single most important ransomware control. FS-02 lost only 8% of files vs FS-01\'s 100%.',
            securityDelta: 19,
            intelDelta: 8,
            isOptimal: true,
          },
          {
            id: 'r1-b',
            label: 'Power off FS-01 immediately',
            detail: 'Pull the power cord — stop the bleeding.',
            feedback:
              'Powering off destroys volatile artifacts (encryption keys in RAM, process state) that could enable decryption or forensic analysis. Network isolation is strictly superior — the attacker loses connectivity but evidence is preserved.',
            securityDelta: -6,
            intelDelta: -7,
            isOptimal: false,
          },
          {
            id: 'r1-c',
            label: 'Wait for backup team to confirm snapshots',
            detail: 'Verify that backups are clean before taking action.',
            feedback:
              'At 4,200 renames per second, you cannot afford to wait. Every minute of delay = ~250,000 more encrypted files. Take containment action now; verify backups in parallel.',
            securityDelta: -14,
            intelDelta: 0,
            isOptimal: false,
          },
        ],
      },
      {
        id: 'r2',
        title: 'Eradication & Root Cause',
        situation:
          'Propagation stopped. Forensics shows initial access was a compromised VPN account with no MFA. The attacker pivoted to a domain admin via Kerberoasting.',
        intelFeed: [
          '[INITIAL] VPN account "svc_backup" — no MFA, weak password',
          '[LATERAL] Kerberoasting → DA in 47 minutes',
          '[PERSISTENCE] Scheduled task + WMI subscription on 3 DCs',
          '[EXFIL] 1.8TB exfiltrated via MEGA.nz over 9 days',
        ],
        options: [
          {
            id: 'r2-a',
            label: 'Rebuild DCs from known-good, rotate all krbtgt + DA creds',
            detail: 'Nuke DCs, restore from offline backup, double-rotate krbtgt, force-reset all DA accounts.',
            feedback:
              'Correct severity — once a domain admin is compromised, the entire forest must be considered untrustworthy. Double krbtgt rotation (twice, >12h apart) invalidates golden tickets. Rebuild > cleanup for DA compromise.',
            securityDelta: 18,
            intelDelta: 9,
            isOptimal: true,
          },
          {
            id: 'r2-b',
            label: 'Reset the compromised VPN account, clean scheduled tasks',
            detail: 'Targeted cleanup of the persistence mechanisms only.',
            feedback:
              'Insufficient — once an attacker has had DA, they may have planted persistence you cannot see (DCShadow, SSP, adminSDHolder). Targeted cleanup leaves backdoors. Forest rebuild is the only safe path.',
            securityDelta: -10,
            intelDelta: 0,
            isOptimal: false,
          },
          {
            id: 'r2-c',
            label: 'Pay the ransom to recover quickly',
            detail: '$1.2M ransom demand; insurance will cover.',
            feedback:
              'Paying funds further attacks, violates OFAC sanctions in some cases, and there is no guarantee of decryption (average 65% recovery). Even after paying, 80% of victims are re-extorted. Rebuild from backups — pay only as absolute last resort.',
            securityDelta: -18,
            intelDelta: -4,
            isOptimal: false,
          },
        ],
      },
      {
        id: 'r3',
        title: 'Recovery & Resilience',
        situation:
          'You are 36 hours into recovery. Backups are 4 days old — you will lose 4 days of transactions. The CEO asks how to prevent this from ever happening again.',
        intelFeed: [
          '[BACKUP] Immutable snapshots exist (4-day gap)',
          '[INSURANCE] Coverage requires MFA + immutable backups',
          '[BUSINESS] Daily revenue at risk: $480K',
          '[REPUTATION] Customer notification required in 14 jurisdictions',
        ],
        options: [
          {
            id: 'r3-a',
            label: 'Deploy immutable hourly backups + MFA on all VPN/DA',
            detail: 'Air-gapped + immutable object-lock backups hourly; FIDO2 MFA on every privileged account.',
            feedback:
              'Best ROI — immutable backups with 1-hour RPO cap future blast radius, and MFA on privileged accounts blocks the #1 initial access vector. Combined, these reduce ransomware impact by ~95%.',
            securityDelta: 20,
            intelDelta: 10,
            isOptimal: true,
          },
          {
            id: 'r3-b',
            label: 'Buy cyber insurance with higher coverage limit',
            detail: 'Increase policy from $5M to $25M.',
            feedback:
              'Insurance transfers financial risk but does nothing to prevent the attack. Insurers now require MFA, immutable backups, and EDR as preconditions — meaning you must do the technical work anyway. Treat insurance as a complement, not a substitute.',
            securityDelta: -4,
            intelDelta: -2,
            isOptimal: false,
          },
          {
            id: 'r3-c',
            label: 'Move everything to a single cloud provider',
            detail: 'Migrate all workloads to one hyperscaler.',
            feedback:
              'Cloud providers secure the infrastructure, not your workloads — shared responsibility. Ransomware encrypts S3 buckets as easily as on-prem NAS if access keys are compromised. Cloud is different, not safer by default.',
            securityDelta: -6,
            intelDelta: -4,
            isOptimal: false,
          },
        ],
      },
    ],
    lessons: [
      'Network segmentation is the single highest-impact ransomware control',
      'Never power off infected hosts — isolate, do not destroy evidence',
      'Domain Admin compromise = forest rebuild, no shortcuts',
      'Double krbtgt rotation invalidates golden tickets',
      'Paying ransom: 65% recovery, 80% re-extorted, often illegal',
      'Immutable hourly backups + MFA reduces impact by ~95%',
    ],
  },
  {
    id: 'insider-threat',
    title: 'Insider Data Exfiltration',
    category: 'Insider',
    difficulty: 'Advanced',
    duration: '7 min',
    description: 'A senior engineer is exfiltrating source code before leaving for a competitor.',
    attacker: 'Trusted Insider (Engineer, 4yr tenure)',
    attackerIcon: UserX,
    icon: UserX,
    accent: '#8B5CF6',
    stages: [
      {
        id: 'i1',
        title: 'Behavioral Anomalies',
        situation:
          'DLP flagged 3 USB insertions + 2 large git clones at 11pm by "j.morris" (Sr. Engineer, 4yr). He has a clean record. HR mentions he interviewed at a competitor last week.',
        intelFeed: [
          '[DLP] USB mass storage mounted 3x (sanitize=false)',
          '[DLP] git clone --mirror of private repo (1.4GB)',
          '[AUTH] Off-hours access: 11pm-2am, no on-call',
          '[HR] Resignation not yet submitted',
        ],
        options: [
          {
            id: 'i1-a',
            label: 'Quietly enable enhanced monitoring + engage legal/HR',
            detail: 'Increase logging on j.morris\'s account, preserve evidence, brief legal + HR before any confrontation.',
            feedback:
              'Correct — premature confrontation tips off the insider and lets them destroy evidence. Insider cases require cross-functional coordination (Legal, HR, Security) and a documented chain of custody. Build the case first.',
            securityDelta: 17,
            intelDelta: 10,
            isOptimal: true,
          },
          {
            id: 'i1-b',
            label: 'Confront the employee directly',
            detail: 'Call him in for a meeting tomorrow morning.',
            feedback:
              'Premature — without solid evidence and legal coordination, confrontation invites wrongful accusation claims. He will deny, delete evidence, and may sue. Insider cases need ironclad evidence chains first.',
            securityDelta: -14,
            intelDelta: -8,
            isOptimal: false,
          },
          {
            id: 'i1-c',
            label: 'Disable his USB ports immediately',
            detail: 'Push a GPO blocking USB mass storage for his account.',
            feedback:
              'Tips off the insider that he is being watched — he will pivot to other exfil channels (personal cloud, screenshots, printed docs) and accelerate departure. Silent monitoring is critical in early stages.',
            securityDelta: -6,
            intelDelta: -10,
            isOptimal: false,
          },
        ],
      },
      {
        id: 'i2',
        title: 'Evidence Triage',
        situation:
          'Enhanced monitoring catches j.morris uploading 3 source files to a personal GitHub repo. You now have hard evidence. What do you do?',
        intelFeed: [
          '[DLP] github.com/jmorris-private/repo — 3 proprietary files',
          '[LOG] SSH key registered 2 days ago',
          '[SCOPE] Files: auth_module.ts, payment_gateway.ts, ml_model.pkl',
          '[VALUE] Estimated IP value: $4.2M',
        ],
        options: [
          {
            id: 'i2-a',
            label: 'Preserve forensic image, file DMCA takedown, brief executives',
            detail: 'Image his laptop forensically, file GitHub DMCA, brief CEO + General Counsel, plan exit interview.',
            feedback:
              'Strong move — forensic preservation enables both legal action and HR termination for cause. DMCA takedown is fast (24-48h) and creates a paper trail. Executive briefing prevents surprises.',
            securityDelta: 18,
            intelDelta: 9,
            isOptimal: true,
          },
          {
            id: 'i2-b',
            label: 'Call the police — this is theft',
            detail: 'Report to local law enforcement immediately.',
            feedback:
              'Law enforcement is slow (months to act) and may decline without ironclad damages. Civil action + DMCA + termination-for-cause is faster and preserves optionality. Involve law enforcement only after civil posture is set.',
            securityDelta: -2,
            intelDelta: -4,
            isOptimal: false,
          },
          {
            id: 'i2-c',
            label: 'Quietly ask him to delete the repo, no further action',
            detail: 'Avoid escalation — preserve the working relationship.',
            feedback:
              'Disastrous — this signals you will not enforce IP rights, invites repeat behavior by others, and forfeits legal standing (you knew and did nothing). Insider IP theft demands consistent enforcement.',
            securityDelta: -16,
            intelDelta: -6,
            isOptimal: false,
          },
        ],
      },
      {
        id: 'i3',
        title: 'Offboarding & Deterrence',
        situation:
          'j.morris is terminated for cause. The repo is taken down. Now the CTO wants a systemic program to prevent the next insider incident.',
        intelFeed: [
          '[OUTCOME] Termination for cause, no unemployment liability',
          '[CIVIL] Settlement: $185K + permanent injunction',
          '[RESIGNATIONS] 2 other employees flagged as flight risks',
          '[CULTURE] Trust erosion risk: high',
        ],
        options: [
          {
            id: 'i3-a',
            label: 'DLP + UEBA + offboarding checklist + IP-aware culture',
            detail: 'Layered program: technical (DLP, UEBA), process (offboarding checklist, exit interview audit), culture (transparency, fair comp).',
            feedback:
              'Mature — insider threat is fundamentally a human problem requiring human + technical controls. UEBA catches anomalies early; clean offboarding prevents "last-day exfil"; healthy culture reduces motive. Defense in depth.',
            securityDelta: 20,
            intelDelta: 10,
            isOptimal: true,
          },
          {
            id: 'i3-b',
            label: 'Ban USB drives company-wide',
            detail: 'Disable USB mass storage on all endpoints.',
            feedback:
              'Useful as one control but insufficient alone — insiders have many exfil channels (cloud, print, screenshots, photos with phone). A single control gives false confidence; pair with monitoring and culture.',
            securityDelta: 4,
            intelDelta: 1,
            isOptimal: false,
          },
          {
            id: 'i3-c',
            label: 'Make everyone sign stricter NDAs',
            detail: 'Update employment contracts with stronger IP clauses.',
            feedback:
              'Contracts define legal remedies but do not prevent exfiltration. Insiders who plan to steal will sign anything. Combine with technical controls and culture; do not rely on paper alone.',
            securityDelta: 0,
            intelDelta: -2,
            isOptimal: false,
          },
        ],
      },
    ],
    lessons: [
      'Insider cases need cross-functional coordination (Legal/HR/Security)',
      'Premature confrontation destroys evidence and tips off the subject',
      'Silent monitoring + forensic preservation builds the case',
      'DMCA takedowns are fast (24-48h) and create paper trails',
      'Technical controls alone cannot solve a human problem',
      'Healthy culture is the highest-ROI insider threat control',
    ],
  },
  {
    id: 'credential-stuffing',
    title: 'Credential Stuffing Storm',
    category: 'Credential',
    difficulty: 'Intermediate',
    duration: '5 min',
    description: 'A botnet is hammering your login endpoint with 2M breach-credential combos.',
    attacker: 'Botnet (mirai variant, 18K nodes)',
    attackerIcon: Skull,
    icon: KeyRound,
    accent: '#00E5FF',
    stages: [
      {
        id: 'c1',
        title: 'Login Storm',
        situation:
          'WAF reports 2.1M login attempts in 8 minutes from 18,000 IPs. 0.3% are succeeding (6,300 accounts). Customer support is flooded with "account locked" complaints.',
        intelFeed: [
          '[WAF] 2,147,283 req/8min from 18,492 unique IPs',
          '[AUTH] 6,341 successful logins (0.295% rate)',
          '[GEO] Top sources: CN, RU, BR, IN, VN',
          '[PATTERN] User-agents rotate every 12 requests',
        ],
        options: [
          {
            id: 'c1-a',
            label: 'Enable adaptive MFA + geo-fencing + rate-limit by ASN',
            detail: 'Force step-up auth for suspicious logins, block high-risk geos, rate-limit per ASN at the edge.',
            feedback:
              'Strong combination — adaptive MFA challenges only risky logins (good UX), geo-fencing cuts 70% of bot traffic, ASN rate-limiting scales where IP-blocking cannot. Layered defense is the only answer to distributed botnets.',
            securityDelta: 19,
            intelDelta: 9,
            isOptimal: true,
          },
          {
            id: 'c1-b',
            label: 'Block all 18,000 IPs at the WAF',
            detail: 'Add every source IP to the blocklist.',
            feedback:
              'Whack-a-mole — botnets rotate IPs in seconds. Your blocklist grows to millions, WAF performance degrades, legitimate customers on shared NATs get locked out. Address the pattern, not the IPs.',
            securityDelta: -8,
            intelDelta: -3,
            isOptimal: false,
          },
          {
            id: 'c1-c',
            label: 'Disable login page until attack subsides',
            detail: 'Show a maintenance page for the duration of the attack.',
            feedback:
              'Brute-force but customer-hostile — 6 hours of downtime = direct revenue loss + brand damage. Adaptive MFA + rate-limiting keeps the service up while blunting the attack.',
            securityDelta: -2,
            intelDelta: -6,
            isOptimal: false,
          },
        ],
      },
      {
        id: 'c2',
        title: 'Customer Notification',
        situation:
          '6,341 accounts were successfully logged into by attackers. Of those, 412 had stored payment methods, and 89 made purchases during the attack window. Legal asks: who do we notify?',
        intelFeed: [
          '[IMPACT] 6,341 accounts compromised (PII exposed)',
          '[FINANCIAL] 89 fraudulent transactions, $12,400 total',
          '[JURISDICTION] Users in 47 states + 23 countries',
          '[COMPLIANCE] CCPA, GDPR, NY SHIELD Act triggered',
        ],
        options: [
          {
            id: 'c2-a',
            label: 'Notify all 6,341 + force password reset + credit monitoring for 89',
            detail: 'Email all affected users within 72h, force reset on next login, offer 12mo credit monitoring to financial-impact users.',
            feedback:
              'Compliant and ethical — GDPR requires 72h notification, CCPA allows private right of action for breaches. Proactive notification reduces lawsuit exposure by ~60%. Credit monitoring for financial-impact users is table stakes.',
            securityDelta: 17,
            intelDelta: 8,
            isOptimal: true,
          },
          {
            id: 'c2-b',
            label: 'Notify only the 89 users with financial impact',
            detail: 'Limit notification to users with confirmed fraud.',
            feedback:
              'Non-compliant — GDPR/CCPA require notifying all users whose PII was exposed, regardless of financial impact. Selective notification invites class-action lawsuits and regulatory fines (up to 4% of global revenue under GDPR).',
            securityDelta: -16,
            intelDelta: -8,
            isOptimal: false,
          },
          {
            id: 'c2-c',
            label: 'Say nothing — accounts were not technically "breached"',
            detail: 'Argue that successful login != breach; no notification needed.',
            feedback:
              'Legally risky — "authorized access by wrong party" is still a notifiable event under most modern breach laws. Courts have repeatedly ruled against this argument. Transparency is both cheaper and safer.',
            securityDelta: -18,
            intelDelta: -10,
            isOptimal: false,
          },
        ],
      },
      {
        id: 'c3',
        title: 'Long-term Hardening',
        situation:
          'Attack subsided after 14 hours. Post-mortem shows 23% of users reused passwords found in public breach corpora. The CISO wants a structural fix.',
        intelFeed: [
          '[FINDING] 23% password reuse from HaveIBeenPwned corpus',
          '[FINDING] No breach-password denylist in place',
          '[FINDING] MFA adoption: 31% of users (opt-in only)',
          '[COST] IR + notification: $340K, brand damage: TBD',
        ],
        options: [
          {
            id: 'c3-a',
            label: 'Mandatory MFA + HIBP denylist + passwordless rollout',
            detail: 'Force MFA for all users, reject known-breached passwords via HIBP API, begin passkey/WebAuthn migration.',
            feedback:
              'Forward-looking — mandatory MFA blocks 99.9% of credential stuffing, HIBP denylist kills the easiest 23% of compromises, and passkeys eliminate the password reuse problem entirely. Industry leaders (Google, Microsoft, Apple) are moving here.',
            securityDelta: 20,
            intelDelta: 10,
            isOptimal: true,
          },
          {
            id: 'c3-b',
            label: 'Enforce stricter password complexity rules',
            detail: 'Require 16+ chars, mixed case, symbols, rotation every 90 days.',
            feedback:
              'NIST 800-63B explicitly recommends AGAINST forced rotation and complex rules — they cause predictable passwords (Spring2024!) and user fatigue. Modern guidance: length + breach denylist + MFA. Complexity rules are obsolete.',
            securityDelta: -8,
            intelDelta: -4,
            isOptimal: false,
          },
          {
            id: 'c3-c',
            label: 'Increase WAF rules + buy bot-management vendor',
            detail: 'Layer more detection at the edge.',
            feedback:
              'Edge detection reduces volume but does not solve the root cause — reused passwords from breaches. Even a perfect WAF lets through slow, distributed attacks. Identity-layer controls (MFA, passkeys) are the actual fix.',
            securityDelta: 2,
            intelDelta: 0,
            isOptimal: false,
          },
        ],
      },
    ],
    lessons: [
      'Adaptive MFA + ASN rate-limiting beats IP blocklists for botnets',
      'Never disable login — adaptive controls keep service up',
      'GDPR requires 72h notification for ALL PII-exposed users',
      'Selective notification invites class actions + 4% revenue fines',
      'NIST 800-63B: no forced rotation, prefer length + breach denylist',
      'Passkeys/WebAuthn eliminate the password reuse problem entirely',
    ],
  },
  {
    id: 'supply-chain',
    title: 'Supply Chain Compromise',
    category: 'Supply Chain',
    difficulty: 'Expert',
    duration: '8 min',
    description: 'A trusted vendor\'s update shipped malicious code to your environment.',
    attacker: 'UNC2452 (Nobelium)',
    attackerIcon: Skull,
    icon: Network,
    accent: '#10B981',
    stages: [
      {
        id: 's1',
        title: 'The Trusted Update',
        situation:
          'Your SIEM vendor "SecurifyIQ" pushed a routine agent update at 02:00 UTC. By 06:00, three of your on-prem collectors are beaconing to an unknown AWS IP. You have low confidence this is malicious.',
        intelFeed: [
          '[UPDATE] securifyiq-agent v4.12.3 → v4.12.4 (signed)',
          '[NETWORK] Collectors 1-3 beaconing to 34.195.221.8 every 90s',
          '[PROCESS] securifyiq-agent.exe spawning powershell.exe',
          '[CONFIDENCE] Malicious: LOW (vendor-signed binary)',
        ],
        options: [
          {
            id: 's1-a',
            label: 'Isolate affected collectors + open vendor P1 + preserve samples',
            detail: 'EDR-isolate 3 collectors, submit binary to vendor + sandbox, preserve memory + disk images.',
            feedback:
              'Correct caution — supply chain attacks weaponize trust; response must assume compromise until proven otherwise. Isolation buys time without destroying evidence. Vendor P1 forces their incident process; sandbox confirms intent.',
            securityDelta: 18,
            intelDelta: 9,
            isOptimal: true,
          },
          {
            id: 's1-b',
            label: 'Trust the signed binary — investigate network anomaly only',
            detail: 'Assume vendor is safe; focus on the AWS IP as the problem.',
            feedback:
              'Dangerous — signed binaries have been weaponized in major supply chain attacks (SolarWinds, 3CX, Kaseya). Signature proves identity, not intent. Treat the agent as suspect until cleared.',
            securityDelta: -14,
            intelDelta: -6,
            isOptimal: false,
          },
          {
            id: 's1-c',
            label: 'Uninstall the agent from all hosts immediately',
            detail: 'Pull every SecurifyIQ agent company-wide.',
            feedback:
              'Premature scale — you lose visibility (the agent IS your SIEM collector) before confirming compromise. Blind defense is worse than slow defense. Isolate affected hosts first, scope later.',
            securityDelta: -6,
            intelDelta: -8,
            isOptimal: false,
          },
        ],
      },
      {
        id: 's2',
        title: 'Scope & Attribution',
        situation:
          'Sandbox confirms the update contained a trojanized DLL that beacons to attacker C2 only after 14 days of dormancy. You have 28 days of potentially-compromised agents. Scope is critical.',
        intelFeed: [
          '[MALWARE] Trojanized securifyiq-parser.dll (signed, dormant 14d)',
          '[TELEMETRY] Affected versions: 4.12.4 only (3 weeks in field)',
          '[DEPLOYMENT] 1,247 of your hosts ran v4.12.4 at some point',
          '[ATTRIBUTION] TTPs match UNC2452 (Nobelium) — APT29 subcluster',
        ],
        options: [
          {
            id: 's2-a',
            label: 'Hunt for IOCs across 1,247 hosts + engage vendor IR + CISA',
            detail: 'Sweep all endpoints for C2 IOCs, brief vendor IR + CISA, prepare disclosure if customer data exposed.',
            feedback:
              'Mature response — proactive hunting across the full deployment surface is the only way to scope a dormant implant. Engaging CISA is mandatory for critical infrastructure (and free IR support). Vendor must disclose to all customers.',
            securityDelta: 19,
            intelDelta: 10,
            isOptimal: true,
          },
          {
            id: 's2-b',
            label: 'Just isolate the 3 collectors that were beaconing',
            detail: 'Contain the observed badness; trust the rest are clean.',
            feedback:
              'Insufficient — a 14-day dormancy means other hosts may be compromised but not yet beaconing. Visible C2 is the tip of the iceberg; you must hunt for the silent implants. Under-scoping is the #1 supply chain response failure.',
            securityDelta: -14,
            intelDelta: -8,
            isOptimal: false,
          },
          {
            id: 's2-c',
            label: 'Keep it quiet to avoid stock-price impact',
            detail: 'Handle internally; defer public disclosure.',
            feedback:
              'Illegal — SEC Regulation S-K Item 106 requires disclosure of material cybersecurity incidents within 4 business days. Concealment also leaves other customers vulnerable. Transparency is both legal and ethical duty.',
            securityDelta: -18,
            intelDelta: -10,
            isOptimal: false,
          },
        ],
      },
      {
        id: 's3',
        title: 'Trust Rebuilding',
        situation:
          'Scope confirms 47 hosts compromised. Vendor releases clean v4.12.5 with a public advisory. Your board asks: how do we prevent this from happening again with ANY vendor?',
        intelFeed: [
          '[CLEANUP] 47 hosts rebuilt from gold image, 0残留 implants',
          '[VENDOR] SecurifyIQ post-mortem: build server compromise',
          '[BOARD] Mandate: zero trust in third-party software',
          '[BUDGET] $1.2M approved for vendor risk program',
        ],
        options: [
          {
            id: 's3-a',
            label: 'SBOM enforcement + signed build provenance + egress allowlist',
            detail: 'Require SBOMs from every vendor, verify build provenance (SLSA Level 3+), enforce egress allowlists for all agents.',
            feedback:
              'Best-in-class — SBOMs (mandated by EO 14028 for federal suppliers) give visibility into transitive dependencies; SLSA provenance proves the build wasn\'t tampered; egress allowlists prevent compromised agents from beaconing anywhere. Multi-layer defense against the supply chain problem.',
            securityDelta: 20,
            intelDelta: 10,
            isOptimal: true,
          },
          {
            id: 's3-b',
            label: 'Switch to a different SIEM vendor',
            detail: 'Drop SecurifyIQ, migrate to a competitor.',
            feedback:
              'Cosmetic — every vendor has the same attack surface (build servers, dependencies, signed updates). Switching vendors trades one risk for another. The fix is a vendor risk management program, not vendor rotation.',
            securityDelta: -2,
            intelDelta: -4,
            isOptimal: false,
          },
          {
            id: 's3-c',
            label: 'Build everything in-house',
            detail: 'Fork the SIEM; maintain it internally.',
            feedback:
              'Impractical — building a SIEM is a 50-engineer, 5-year effort. Even then, your dependencies (libraries, OS, compilers) are themselves supply chain risks. Mature vendor risk programs are strictly better than in-house rebuilds.',
            securityDelta: -6,
            intelDelta: -6,
            isOptimal: false,
          },
        ],
      },
    ],
    lessons: [
      'Signed binaries prove identity, not intent — treat updates as suspect',
      'Supply chain attacks weaponize trust; response must assume compromise',
      'Dormant implants mean visible C2 is the tip of the iceberg',
      'SEC S-K Item 106: disclose material incidents in 4 business days',
      'Engaging CISA is mandatory for critical infrastructure (and free)',
      'SBOM + SLSA provenance + egress allowlists = modern supply chain defense',
      'Vendor rotation trades one risk for another — fix the program',
    ],
  },
]

// ─── Local Storage Persistence ──────────────────────────────
const STORAGE_KEY = 'threatzero-simulator-state'

interface SimStorage {
  bestScores: Record<string, number> // scenarioId -> best score (0-100)
  completedScenarios: string[]
  totalScenariosCompleted: number
}

function loadStorage(): SimStorage {
  if (typeof window === 'undefined') {
    return { bestScores: {}, completedScenarios: [], totalScenariosCompleted: 0 }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { bestScores: {}, completedScenarios: [], totalScenariosCompleted: 0 }
    const parsed = JSON.parse(raw) as Partial<SimStorage>
    return {
      bestScores: parsed.bestScores ?? {},
      completedScenarios: parsed.completedScenarios ?? [],
      totalScenariosCompleted: parsed.totalScenariosCompleted ?? 0,
    }
  } catch {
    return { bestScores: {}, completedScenarios: [], totalScenariosCompleted: 0 }
  }
}

function saveStorage(state: SimStorage) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota errors
  }
}

// ─── Animation Variants ─────────────────────────────────────
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

// ─── Difficulty Colors ──────────────────────────────────────
const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  Beginner: '#10B981',
  Intermediate: '#00E5FF',
  Advanced: '#F59E0B',
  Expert: '#EF4444',
}

// ─── Sub-components ─────────────────────────────────────────

function ScenarioCard({
  scenario,
  bestScore,
  completed,
  onSelect,
  index,
}: {
  scenario: Scenario
  bestScore: number | undefined
  completed: boolean
  onSelect: () => void
  index: number
}) {
  const Icon = scenario.icon
  const AttackerIcon = scenario.attackerIcon
  return (
    <motion.button
      variants={itemVariants}
      onClick={onSelect}
      className="group relative text-left w-full overflow-hidden rounded-xl glass border border-cyan/10 p-5 hover:border-cyan/40 transition-all duration-300 hover-lift card-glow-cyan scenario-card-glow"
      style={{ animationDelay: `${index * 60}ms`, ['--scenario-accent' as string]: scenario.accent }}
    >
      {/* Accent bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ background: scenario.accent, boxShadow: `0 0 12px ${scenario.accent}` }}
        aria-hidden="true"
      />

      <div className="flex items-start justify-between mb-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-lg"
          style={{
            background: `${scenario.accent}1a`,
            border: `1px solid ${scenario.accent}33`,
          }}
        >
          <Icon className="h-5 w-5" style={{ color: scenario.accent }} />
        </div>
        <div className="flex flex-col items-end gap-1">
          <Badge
            variant="outline"
            className="text-[10px] uppercase tracking-wider"
            style={{ color: DIFFICULTY_COLORS[scenario.difficulty], borderColor: `${DIFFICULTY_COLORS[scenario.difficulty]}40` }}
          >
            {scenario.difficulty}
          </Badge>
          {completed && (
            <Badge className="bg-cyan/15 text-cyan border border-cyan/30 text-[10px]">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Completed
            </Badge>
          )}
        </div>
      </div>

      <h3 className="text-base font-semibold text-foreground mb-1 text-balance">
        {scenario.title}
      </h3>
      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{scenario.description}</p>

      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {scenario.duration}
        </span>
        <span className="flex items-center gap-1">
          <AttackerIcon className="h-3 w-3" />
          {scenario.attacker.length > 22 ? scenario.attacker.slice(0, 22) + '…' : scenario.attacker}
        </span>
      </div>

      {bestScore !== undefined && (
        <div className="mt-3 pt-3 border-t border-cyan/10">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Trophy className="h-3 w-3 text-cyber-amber" />
              Best Score
            </span>
            <span className="font-bold text-foreground stat-number">{bestScore}%</span>
          </div>
          <Progress
            value={bestScore}
            className="mt-1.5 h-1 bg-cyan/10"
            style={{ ['--progress-foreground' as string]: scenario.accent }}
          />
        </div>
      )}

      <div className="mt-3 flex items-center justify-end text-cyan text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
        Start Simulation <ChevronRight className="h-3 w-3 ml-1" />
      </div>
    </motion.button>
  )
}

function IntelTerminal({ lines, accent }: { lines: string[]; accent: string }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [lines])

  return (
    <div className="relative rounded-lg bg-slate-950/80 border border-cyan/20 overflow-hidden terminal-scanline">
      <div className="flex items-center justify-between px-3 py-2 border-b border-cyan/10 bg-slate-900/60">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-cyan" />
          <span className="text-[10px] font-mono text-cyan/80 uppercase tracking-wider">
            Intel Feed
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="status-dot status-dot-cyan" />
          <span className="text-[10px] font-mono text-muted-foreground">LIVE</span>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="px-3 py-2.5 font-mono text-[11px] leading-relaxed max-h-40 overflow-y-auto scrollbar-cyber"
      >
        {lines.map((line, i) => (
          <motion.div
            key={`${line.slice(0, 20)}-${i}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06, duration: 0.25 }}
            className="flex items-start gap-2"
          >
            <span style={{ color: accent }} className="shrink-0 font-bold">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="text-cyan-100/80 break-all">{line}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function DecisionOptionCard({
  option,
  onChoose,
  chosen,
  revealed,
  accent,
  index,
}: {
  option: DecisionOption
  onChoose: () => void
  chosen: boolean
  revealed: boolean
  accent: string
  index: number
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.3 }}
      onClick={onChoose}
      disabled={revealed}
      className={cn(
        'group relative w-full text-left rounded-lg border p-4 transition-all duration-200',
        revealed
          ? chosen
            ? option.isOptimal
              ? 'border-emerald-400/50 bg-emerald-500/5'
              : 'border-red-400/50 bg-red-500/5'
            : 'border-cyan/10 bg-white/[0.02] opacity-60'
          : 'border-cyan/15 bg-white/[0.02] hover:border-cyan/40 hover:bg-cyan/[0.04] hover-lift cursor-pointer'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold transition-colors',
            revealed && chosen
              ? option.isOptimal
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-red-500/15 text-red-400'
              : 'bg-cyan/10 text-cyan group-hover:bg-cyan/20'
          )}
        >
          {String.fromCharCode(65 + index)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground mb-1">{option.label}</p>
          <p className="text-xs text-muted-foreground">{option.detail}</p>
          {revealed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
              className="mt-3 pt-3 border-t border-cyan/10"
            >
              <div className="flex items-center gap-2 mb-2">
                {option.isOptimal ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-red-400" />
                )}
                <span
                  className={cn(
                    'text-[10px] uppercase tracking-wider font-semibold',
                    option.isOptimal ? 'text-emerald-400' : 'text-red-400'
                  )}
                >
                  {option.isOptimal ? 'Optimal Decision' : 'Suboptimal'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{option.feedback}</p>
              <div className="mt-2 flex items-center gap-3 text-[10px]">
                <span className="flex items-center gap-1">
                  <Shield className="h-3 w-3" style={{ color: accent }} />
                  <span className="text-muted-foreground">Security</span>
                  <span
                    className={cn(
                      'font-bold',
                      option.securityDelta > 0
                        ? 'text-emerald-400'
                        : option.securityDelta < 0
                          ? 'text-red-400'
                          : 'text-muted-foreground'
                    )}
                  >
                    {option.securityDelta > 0 ? '+' : ''}{option.securityDelta}
                  </span>
                </span>
                <span className="flex items-center gap-1">
                  <Brain className="h-3 w-3" style={{ color: accent }} />
                  <span className="text-muted-foreground">Intel</span>
                  <span
                    className={cn(
                      'font-bold',
                      option.intelDelta > 0
                        ? 'text-emerald-400'
                        : option.intelDelta < 0
                          ? 'text-red-400'
                          : 'text-muted-foreground'
                    )}
                  >
                    {option.intelDelta > 0 ? '+' : ''}{option.intelDelta}
                  </span>
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.button>
  )
}

function ScenarioStageView({
  scenario,
  stageIndex,
  decisionLog,
  onChoose,
  onNext,
  isLastStage,
}: {
  scenario: Scenario
  stageIndex: number
  decisionLog: DecisionLog[]
  onChoose: (option: DecisionOption) => void
  onNext: () => void
  isLastStage: boolean
}) {
  const stage = scenario.stages[stageIndex]
  const lastDecision = decisionLog[decisionLog.length - 1]
  const revealed = lastDecision?.stageId === stage.id
  const chosenOption = revealed
    ? stage.options.find((o) => o.id === lastDecision.optionId)
    : undefined

  const totalSecurity = decisionLog.reduce((sum, d) => sum + d.securityDelta, 0)
  const totalIntel = decisionLog.reduce((sum, d) => sum + d.intelDelta, 0)

  return (
    <div className="space-y-5">
      {/* Stage Progress Timeline */}
      <div className="flex items-center justify-between gap-2">
        {scenario.stages.map((s, i) => {
          const isComplete = i < stageIndex || (i === stageIndex && revealed)
          const isCurrent = i === stageIndex
          return (
            <div key={s.id} className="flex items-center flex-1">
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold border-2 transition-all duration-300',
                  isComplete
                    ? 'bg-cyan/15 border-cyan text-cyan glow-cyan'
                    : isCurrent
                      ? 'bg-cyan/5 border-cyan/60 text-cyan'
                      : 'bg-white/[0.02] border-cyan/15 text-muted-foreground'
                )}
              >
                {isComplete ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
              </div>
              {i < scenario.stages.length - 1 && (
                <div
                  className={cn(
                    'h-0.5 flex-1 mx-2 rounded-full transition-all duration-500',
                    i < stageIndex ? 'bg-cyan glow-cyan' : 'bg-cyan/15'
                  )}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Live Score Strip */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg glass border border-cyan/10 p-3 flex items-center gap-3">
          <Shield className={cn('h-5 w-5', totalSecurity >= 0 ? 'text-emerald-400' : 'text-red-400')} />
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Security Posture</p>
            <p className={cn('text-lg font-bold stat-number', totalSecurity >= 0 ? 'text-emerald-400' : 'text-red-400')}>
              {totalSecurity >= 0 ? '+' : ''}{totalSecurity}
            </p>
          </div>
        </div>
        <div className="rounded-lg glass border border-cyan/10 p-3 flex items-center gap-3">
          <Brain className={cn('h-5 w-5', totalIntel >= 0 ? 'text-cyan' : 'text-red-400')} />
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Intel Quality</p>
            <p className={cn('text-lg font-bold stat-number', totalIntel >= 0 ? 'text-cyan' : 'text-red-400')}>
              {totalIntel >= 0 ? '+' : ''}{totalIntel}
            </p>
          </div>
        </div>
      </div>

      {/* Stage Card */}
      <Card className="glass-strong card-accent overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="text-[10px] uppercase tracking-wider" style={{ color: scenario.accent, borderColor: `${scenario.accent}40` }}>
              Stage {stageIndex + 1} / {scenario.stages.length}
            </Badge>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {scenario.category}
            </Badge>
          </div>
          <CardTitle className="text-lg text-balance">{stage.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">{stage.situation}</p>

          <IntelTerminal lines={stage.intelFeed} accent={scenario.accent} />

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-2 mb-1">
              <Crosshair className="h-4 w-4 text-cyan" />
              <span className="text-xs uppercase tracking-wider font-semibold text-foreground">
                Your Decision
              </span>
            </div>
            {stage.options.map((option, idx) => (
              <DecisionOptionCard
                key={option.id}
                option={option}
                index={idx}
                accent={scenario.accent}
                chosen={chosenOption?.id === option.id}
                revealed={revealed}
                onChoose={() => onChoose(option)}
              />
            ))}
          </div>

          <AnimatePresence>
            {revealed && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="pt-2"
              >
                <Button
                  onClick={onNext}
                  className="w-full bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/30"
                >
                  {isLastStage ? (
                    <>
                      <Trophy className="h-4 w-4 mr-2" />
                      View Debrief
                    </>
                  ) : (
                    <>
                      Next Stage
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  )
}

function DebriefView({
  scenario,
  decisionLog,
  onRetry,
  onBack,
}: {
  scenario: Scenario
  decisionLog: DecisionLog[]
  onRetry: () => void
  onBack: () => void
}) {
  const totalSecurity = decisionLog.reduce((sum, d) => sum + d.securityDelta, 0)
  const totalIntel = decisionLog.reduce((sum, d) => sum + d.intelDelta, 0)
  const maxSecurity = scenario.stages.reduce(
    (sum, s) => sum + Math.max(...s.options.map((o) => o.securityDelta)),
    0
  )
  const maxIntel = scenario.stages.reduce(
    (sum, s) => sum + Math.max(...s.options.map((o) => o.intelDelta)),
    0
  )
  const securityPct = Math.max(0, Math.min(100, Math.round((totalSecurity / maxSecurity) * 100)))
  const intelPct = Math.max(0, Math.min(100, Math.round((totalIntel / maxIntel) * 100)))
  const overallScore = Math.round((securityPct + intelPct) / 2)

  const optimalCount = decisionLog.filter((d) => {
    const stage = scenario.stages.find((s) => s.id === d.stageId)
    const opt = stage?.options.find((o) => o.id === d.optionId)
    return opt?.isOptimal
  }).length

  const grade =
    overallScore >= 90 ? 'A+' :
    overallScore >= 80 ? 'A' :
    overallScore >= 70 ? 'B' :
    overallScore >= 60 ? 'C' :
    overallScore >= 50 ? 'D' : 'F'

  const gradeColor =
    overallScore >= 80 ? '#10B981' :
    overallScore >= 60 ? '#00E5FF' :
    overallScore >= 40 ? '#F59E0B' : '#EF4444'

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-5"
    >
      {/* Score Hero */}
      <motion.div variants={itemVariants} className="text-center">
        <Card className="glass-strong card-accent card-glow-cyan overflow-hidden">
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-cyber-amber" />
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Scenario Debrief
                </span>
              </div>
              <div
                className="text-6xl font-black stat-number leading-none"
                style={{ color: gradeColor, textShadow: `0 0 30px ${gradeColor}80` }}
              >
                {grade}
              </div>
              <div className="text-4xl font-bold text-foreground stat-number">
                {overallScore}<span className="text-xl text-muted-foreground">/100</span>
              </div>
              <p className="text-sm text-muted-foreground text-balance max-w-md">
                You made <span className="text-cyan font-semibold">{optimalCount} of {scenario.stages.length}</span> optimal decisions against <span className="text-foreground font-semibold">{scenario.attacker}</span>.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Score Breakdown */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
        <Card className="glass border border-cyan/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-4 w-4 text-emerald-400" />
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Security Posture</span>
            </div>
            <div className="text-2xl font-bold text-foreground stat-number mb-2">
              {securityPct}%
            </div>
            <Progress value={securityPct} className="h-1.5 bg-cyan/10" />
            <p className="text-[10px] text-muted-foreground mt-2">
              {totalSecurity >= 0 ? '+' : ''}{totalSecurity} / {maxSecurity} possible
            </p>
          </CardContent>
        </Card>
        <Card className="glass border border-cyan/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="h-4 w-4 text-cyan" />
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Intel Quality</span>
            </div>
            <div className="text-2xl font-bold text-foreground stat-number mb-2">
              {intelPct}%
            </div>
            <Progress value={intelPct} className="h-1.5 bg-cyan/10" />
            <p className="text-[10px] text-muted-foreground mt-2">
              {totalIntel >= 0 ? '+' : ''}{totalIntel} / {maxIntel} possible
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Lessons Learned */}
      <motion.div variants={itemVariants}>
        <Card className="glass border border-cyan/10">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-cyber-amber" />
              <CardTitle className="text-base">Lessons Learned</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {scenario.lessons.map((lesson, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{lesson}</span>
                </motion.li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </motion.div>

      {/* Decision Replay */}
      <motion.div variants={itemVariants}>
        <Card className="glass border border-cyan/10">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <ScrollText className="h-4 w-4 text-cyan" />
              <CardTitle className="text-base">Decision Replay</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {scenario.stages.map((stage, i) => {
              const log = decisionLog.find((d) => d.stageId === stage.id)
              const opt = stage.options.find((o) => o.id === log?.optionId)
              if (!opt) return null
              return (
                <div key={stage.id} className="rounded-lg border border-cyan/10 p-3 bg-white/[0.02]">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-foreground flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan/10 text-cyan text-[10px] font-bold">
                        {i + 1}
                      </span>
                      {stage.title}
                    </span>
                    {opt.isOptimal ? (
                      <Badge className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px]">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Optimal
                      </Badge>
                    ) : (
                      <Badge className="bg-red-500/15 text-red-400 border border-red-500/30 text-[10px]">
                        <XCircle className="h-3 w-3 mr-1" /> Suboptimal
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{opt.label}</p>
                  <p className="text-[11px] text-muted-foreground/80 leading-relaxed">{opt.feedback}</p>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </motion.div>

      {/* Action Buttons */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={onRetry}
          variant="outline"
          className="flex-1 border-cyan/30 text-cyan hover:bg-cyan/5 hover:border-cyan/60"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Retry Scenario
        </Button>
        <Button
          onClick={onBack}
          className="flex-1 bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/30"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Scenarios
        </Button>
      </motion.div>
    </motion.div>
  )
}

// ─── Main Component ─────────────────────────────────────────
export default function SimulatorPage() {
  const [storage, setStorage] = useState<SimStorage>(() => loadStorage())
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null)
  const [stageIndex, setStageIndex] = useState(0)
  const [decisionLog, setDecisionLog] = useState<DecisionLog[]>([])
  const [showDebrief, setShowDebrief] = useState(false)

  // Persist storage on changes
  useEffect(() => {
    saveStorage(storage)
  }, [storage])

  const activeScenario = useMemo(
    () => SCENARIOS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId]
  )

  const handleSelectScenario = useCallback((id: string) => {
    setActiveScenarioId(id)
    setStageIndex(0)
    setDecisionLog([])
    setShowDebrief(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleChoose = useCallback(
    (option: DecisionOption) => {
      if (!activeScenario) return
      const stage = activeScenario.stages[stageIndex]
      setDecisionLog((prev) => [
        ...prev,
        {
          stageId: stage.id,
          optionId: option.id,
          securityDelta: option.securityDelta,
          intelDelta: option.intelDelta,
        },
      ])
    },
    [activeScenario, stageIndex]
  )

  const handleNext = useCallback(() => {
    if (!activeScenario) return
    if (stageIndex < activeScenario.stages.length - 1) {
      setStageIndex((i) => i + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      // Compute final score and persist
      const totalSecurity = decisionLog.reduce((s, d) => s + d.securityDelta, 0)
      const totalIntel = decisionLog.reduce((s, d) => s + d.intelDelta, 0)
      const maxSecurity = activeScenario.stages.reduce(
        (sum, s) => sum + Math.max(...s.options.map((o) => o.securityDelta)),
        0
      )
      const maxIntel = activeScenario.stages.reduce(
        (sum, s) => sum + Math.max(...s.options.map((o) => o.intelDelta)),
        0
      )
      const securityPct = Math.max(0, Math.min(100, Math.round((totalSecurity / maxSecurity) * 100)))
      const intelPct = Math.max(0, Math.min(100, Math.round((totalIntel / maxIntel) * 100)))
      const overallScore = Math.round((securityPct + intelPct) / 2)

      setStorage((prev) => {
        const prevBest = prev.bestScores[activeScenario.id] ?? 0
        return {
          bestScores: {
            ...prev.bestScores,
            [activeScenario.id]: Math.max(prevBest, overallScore),
          },
          completedScenarios: prev.completedScenarios.includes(activeScenario.id)
            ? prev.completedScenarios
            : [...prev.completedScenarios, activeScenario.id],
          totalScenariosCompleted: prev.completedScenarios.includes(activeScenario.id)
            ? prev.totalScenariosCompleted
            : prev.totalScenariosCompleted + 1,
        }
      })
      setShowDebrief(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [activeScenario, stageIndex, decisionLog])

  const handleRetry = useCallback(() => {
    setStageIndex(0)
    setDecisionLog([])
    setShowDebrief(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleBack = useCallback(() => {
    setActiveScenarioId(null)
    setStageIndex(0)
    setDecisionLog([])
    setShowDebrief(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Aggregate stats
  const totalCompletions = storage.totalScenariosCompleted
  const avgScore = useMemo(() => {
    const scores = Object.values(storage.bestScores)
    if (scores.length === 0) return 0
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
  }, [storage.bestScores])
  const perfectRuns = Object.values(storage.bestScores).filter((s) => s >= 90).length

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="relative mx-auto max-w-7xl space-y-6 p-4 md:p-6 pt-24"
    >
      <div className="pointer-events-none absolute inset-0 bg-circuit-board opacity-30" aria-hidden="true" />
      <div className="relative">
      {/* Header */}
      {!activeScenario && (
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-cyber-red/10 border border-cyber-red/20 glow-cyan-strong">
              <Target className="h-7 w-7 text-cyber-red" />
            </div>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wider text-cyan border-cyan/30">
              <Sparkles className="h-3 w-3 mr-1" />
              Interactive Training
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold text-balance">
              <span className="gradient-text">Threat Scenario Simulator</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl text-balance text-sm md:text-base">
              Step into the shoes of a SOC analyst. Make real-time defense decisions against live cyber attacks and learn from the consequences.
            </p>
          </div>

          {/* Stats Strip */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="glass border border-cyan/10 card-glow-cyan">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-bold text-foreground stat-number leading-tight">
                    {totalCompletions}<span className="text-xs text-muted-foreground">/{SCENARIOS.length}</span>
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Completed</p>
                </div>
              </CardContent>
            </Card>
            <Card className="glass border border-cyan/10 card-glow-cyan">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan/10 border border-cyan/20">
                  <Gauge className="h-4 w-4 text-cyan" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-bold text-foreground stat-number leading-tight">
                    {avgScore}<span className="text-xs text-muted-foreground">%</span>
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Avg Score</p>
                </div>
              </CardContent>
            </Card>
            <Card className="glass border border-cyan/10 card-glow-cyan">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyber-amber/10 border border-cyber-amber/20">
                  <Trophy className="h-4 w-4 text-cyber-amber" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-bold text-foreground stat-number leading-tight">
                    {perfectRuns}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">A-Grade Runs</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator className="bg-cyan/10" />

          {/* Scenario Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Activity className="h-4 w-4 text-cyan" />
                Available Scenarios
              </h2>
              <span className="text-xs text-muted-foreground">{SCENARIOS.length} simulations</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SCENARIOS.map((scenario, i) => (
                <ScenarioCard
                  key={scenario.id}
                  scenario={scenario}
                  bestScore={storage.bestScores[scenario.id]}
                  completed={storage.completedScenarios.includes(scenario.id)}
                  onSelect={() => handleSelectScenario(scenario.id)}
                  index={i}
                />
              ))}
            </div>
          </div>

          {/* Tips Card */}
          <Card className="glass border border-cyan/10 overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan/10 border border-cyan/20">
                  <Lightbulb className="h-4 w-4 text-cyber-amber" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-foreground mb-1">How it works</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Each scenario puts you in a live incident with limited intel. Choose how to respond — every decision impacts your <span className="text-emerald-400 font-medium">Security Posture</span> and <span className="text-cyan font-medium">Intel Quality</span> scores. Optimal decisions unlock A-grade debriefs. There is no single "right answer" — but there are clearly wrong ones.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Active Scenario */}
      {activeScenario && !showDebrief && (
        <motion.div variants={itemVariants} className="space-y-5">
          {/* Scenario Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                className="text-muted-foreground hover:text-cyan"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Exit
              </Button>
              <div className="flex items-center gap-2">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{
                    background: `${activeScenario.accent}1a`,
                    border: `1px solid ${activeScenario.accent}33`,
                  }}
                >
                  <activeScenario.icon className="h-5 w-5" style={{ color: activeScenario.accent }} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground text-balance leading-tight">
                    {activeScenario.title}
                  </h1>
                  <p className="text-[11px] text-muted-foreground">
                    vs. <span style={{ color: activeScenario.accent }} className="font-medium">{activeScenario.attacker}</span>
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] uppercase tracking-wider" style={{ color: DIFFICULTY_COLORS[activeScenario.difficulty], borderColor: `${DIFFICULTY_COLORS[activeScenario.difficulty]}40` }}>
                {activeScenario.difficulty}
              </Badge>
              <Badge variant="outline" className="text-[10px] uppercase tracking-wider text-muted-foreground">
                <Clock className="h-3 w-3 mr-1" />
                {activeScenario.duration}
              </Badge>
            </div>
          </div>

          <ScenarioStageView
            scenario={activeScenario}
            stageIndex={stageIndex}
            decisionLog={decisionLog}
            onChoose={handleChoose}
            onNext={handleNext}
            isLastStage={stageIndex === activeScenario.stages.length - 1}
          />
        </motion.div>
      )}

      {/* Debrief */}
      {activeScenario && showDebrief && (
        <DebriefView
          scenario={activeScenario}
          decisionLog={decisionLog}
          onRetry={handleRetry}
          onBack={handleBack}
        />
      )}
      </div>
    </motion.div>
  )
}
