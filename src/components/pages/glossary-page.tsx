'use client'

import { useMemo, useState, useCallback, useRef } from 'react'
import { motion, type Variants } from 'framer-motion'
import {
  BookOpen,
  Search,
  Filter,
  Grid3x3,
  List,
  ArrowRight,
  GraduationCap,
  Bug,
  Network,
  Key,
  Globe,
  Users,
  Lock,
  FileCheck,
  Server,
  X,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
  Tag,
  Layers,
  Sparkles,
  ArrowDownAZ,
  type LucideIcon,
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
import { useAppStore } from '@/store/app-store'
import { cn } from '@/lib/utils'

// ============================================================================
// Types
// ============================================================================

type GlossaryCategory =
  | 'Malware'
  | 'Network'
  | 'Cryptography'
  | 'Web Security'
  | 'Social Engineering'
  | 'Authentication'
  | 'Compliance'
  | 'Infrastructure'

type GlossaryDifficulty = 'Beginner' | 'Intermediate' | 'Advanced'

interface GlossaryTerm {
  id: string
  term: string
  category: GlossaryCategory
  definition: string
  detailed: string
  example?: string
  relatedTerms?: string[]
  difficulty: GlossaryDifficulty
  aliases?: string[]
}

type ViewMode = 'grid' | 'index'

type CategoryFilter = 'All' | GlossaryCategory
type DifficultyFilter = 'All' | GlossaryDifficulty

interface CategoryMeta {
  id: GlossaryCategory
  label: string
  icon: LucideIcon
  color: string
  hex: string
  bgClass: string
  borderClass: string
  textClass: string
}

// ============================================================================
// Framer Motion Variants
// ============================================================================

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: 'easeOut' as const, staggerChildren: 0.05 },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: 'easeOut' as const },
  },
}

const cardStaggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
}

const cardStaggerItem: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: 'easeOut' as const },
  },
}

// ============================================================================
// Category Metadata
// ============================================================================

const CATEGORY_META: CategoryMeta[] = [
  {
    id: 'Malware',
    label: 'Malware',
    icon: Bug,
    color: 'cyber-red',
    hex: '#EF4444',
    bgClass: 'bg-red-500/10',
    borderClass: 'border-red-500/30',
    textClass: 'text-red-400',
  },
  {
    id: 'Network',
    label: 'Network',
    icon: Network,
    color: 'cyan',
    hex: '#00E5FF',
    bgClass: 'bg-cyan/10',
    borderClass: 'border-cyan/30',
    textClass: 'text-cyan',
  },
  {
    id: 'Cryptography',
    label: 'Cryptography',
    icon: Key,
    color: 'cyber-purple',
    hex: '#8B5CF6',
    bgClass: 'bg-purple-500/10',
    borderClass: 'border-purple-500/30',
    textClass: 'text-purple-400',
  },
  {
    id: 'Web Security',
    label: 'Web Security',
    icon: Globe,
    color: 'cyber-blue',
    hex: '#3B82F6',
    bgClass: 'bg-blue-500/10',
    borderClass: 'border-blue-500/30',
    textClass: 'text-blue-400',
  },
  {
    id: 'Social Engineering',
    label: 'Social Engineering',
    icon: Users,
    color: 'cyber-amber',
    hex: '#F59E0B',
    bgClass: 'bg-amber-500/10',
    borderClass: 'border-amber-500/30',
    textClass: 'text-amber-400',
  },
  {
    id: 'Authentication',
    label: 'Authentication',
    icon: Lock,
    color: 'cyber-green',
    hex: '#22C55E',
    bgClass: 'bg-green-500/10',
    borderClass: 'border-green-500/30',
    textClass: 'text-green-400',
  },
  {
    id: 'Compliance',
    label: 'Compliance',
    icon: FileCheck,
    color: 'cyber-teal',
    hex: '#06B6D4',
    bgClass: 'bg-teal-500/10',
    borderClass: 'border-teal-500/30',
    textClass: 'text-teal-400',
  },
  {
    id: 'Infrastructure',
    label: 'Infrastructure',
    icon: Server,
    color: 'pink',
    hex: '#EC4899',
    bgClass: 'bg-pink-500/10',
    borderClass: 'border-pink-500/30',
    textClass: 'text-pink-400',
  },
]

const CATEGORY_LOOKUP: Record<GlossaryCategory, CategoryMeta> = CATEGORY_META.reduce(
  (acc, meta) => {
    acc[meta.id] = meta
    return acc
  },
  {} as Record<GlossaryCategory, CategoryMeta>,
)

const DIFFICULTY_META: Record<GlossaryDifficulty, { label: string; className: string; dot: string }> = {
  Beginner: {
    label: 'Beginner',
    className: 'border-green-500/30 bg-green-500/10 text-green-400',
    dot: 'bg-green-400',
  },
  Intermediate: {
    label: 'Intermediate',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    dot: 'bg-amber-400',
  },
  Advanced: {
    label: 'Advanced',
    className: 'border-red-500/30 bg-red-500/10 text-red-400',
    dot: 'bg-red-400',
  },
}

const POPULAR_TERM_IDS: string[] = [
  'ransomware',
  'phishing',
  'mfa',
  'xss',
  'zero-trust',
  'gdpr',
]

// ============================================================================
// Mock Data — 40 Glossary Terms (5 per category x 8 categories)
// ============================================================================

const GLOSSARY_TERMS: GlossaryTerm[] = [
  // ─── Malware ──────────────────────────────────────────────────────────
  {
    id: 'ransomware',
    term: 'Ransomware',
    category: 'Malware',
    difficulty: 'Beginner',
    aliases: ['Cryptoviral extortion'],
    definition:
      'Malicious software that encrypts a victim\'s files or systems and demands payment in exchange for the decryption key.',
    detailed:
      'Ransomware is a category of malware designed to deny access to a computer system or data until a ransom is paid. Modern variants combine file encryption with data exfiltration in a "double extortion" model, threatening public release of stolen data even if the victim restores from backups.\n\nInfection vectors commonly include phishing emails with malicious attachments, exploitation of exposed Remote Desktop Protocol (RDP) services, supply-chain compromises, and unpatched vulnerabilities in edge devices. Once a foothold is established, the malware typically disables backups, spreads laterally via SMB or PowerShell, and encrypts files using strong asymmetric cryptography (RSA-2048 or higher).\n\nRecovery without backups is rarely feasible, and paying the ransom carries no guarantee of decryption. Industry guidance from CISA, the FBI, and NCSC strongly discourages payment, instead urging organizations to maintain offline immutable backups, segment networks, deploy EDR, and rehearse incident response playbooks.',
    example:
      'The 2021 Colonial Pipeline attack by the DarkSide group encrypted billing and IT systems, forcing the operator to halt pipeline operations for six days and causing fuel shortages across the U.S. East Coast.',
    relatedTerms: ['trojan', 'botnet', 'edr', 'zero-trust'],
  },
  {
    id: 'trojan',
    term: 'Trojan',
    category: 'Malware',
    difficulty: 'Beginner',
    aliases: ['Trojan Horse'],
    definition:
      'Malware disguised as legitimate software that tricks users into installing it, then executes malicious payload in the background.',
    detailed:
      'Named after the mythological Trojan Horse, a Trojan is any malware that masquerades as a benign or desirable application to social-engineer its own installation. Unlike viruses, Trojans do not self-replicate; they rely entirely on user action — opening a pirated installer, a fake antivirus, or a "cracked" game.\n\nOnce executed, the payload varies widely: remote access trojans (RATs) provide persistent backdoor access, banking Trojans inject browser overlays to steal credentials, and loader Trojans fetch second-stage malware such as ransomware or cryptominers. Many Trojans use process hollowing or DLL side-loading to inject code into legitimate processes and evade detection.\n\nDefense in depth is critical: application allow-listing on endpoints, code-signing verification, user security awareness training, and behavioral EDR detection that flags anomalous child-process relationships or unexpected network beacons.',
    example:
      'Emotet began as a banking Trojan in 2014 and evolved into the world\'s largest malware-as-a-service delivery platform, often distributing TrickBot and Ryuk ransomware before its 2021 takedown.',
    relatedTerms: ['ransomware', 'spyware', 'botnet'],
  },
  {
    id: 'rootkit',
    term: 'Rootkit',
    category: 'Malware',
    difficulty: 'Intermediate',
    aliases: ['Kernel-mode rootkit', 'Bootkit'],
    definition:
      'Stealthy malware designed to maintain privileged access while hiding its presence from operating system and security tooling.',
    detailed:
      'A rootkit is a collection of software tools that grant an attacker persistent root- or kernel-level access to a compromised system while actively concealing its existence. Rootkits operate at multiple layers: user-mode (modifying system binaries), kernel-mode (loading unsigned drivers), firmware/UEFI (surviving OS reinstallation), or hypervisor-level (running beneath the OS as a virtual machine).\n\nDetection is notoriously difficult because the operating system itself cannot be trusted once compromised. Indicators include discrepancies between API-level file listings and raw disk reads, hidden registry keys, unexpected kernel hooks, and network connections visible in packet captures but absent from netstat output.\n\nRemediation typically requires booting from trusted media, comparing system state against known-good baselines, and in severe cases full re-imaging of the host. Preventive measures include Secure Boot, kernel-mode code signing, driver block lists, and TPM-based measured boot attestation.',
    example:
      'The Sony BMG rootkit scandal of 2005 secretly installed copy-protection software on millions of audio CDs that hid itself using kernel-level techniques, exposing buyers to additional malware.',
    relatedTerms: ['trojan', 'edr', 'siem'],
  },
  {
    id: 'spyware',
    term: 'Spyware',
    category: 'Malware',
    difficulty: 'Beginner',
    definition:
      'Malware that covertly collects user activity — keystrokes, screen captures, browsing history, credentials — and exfiltrates it to an attacker.',
    detailed:
      'Spyware is a broad class of surveillance malware that monitors user behavior without consent or knowledge. Common variants include keyloggers (capturing keystrokes), screen scrapers (periodic screenshots), form grabbers (intercepting HTML form submissions), and stalkerware (commercially marketed spyware used for intimate partner surveillance).\n\nSpyware can arrive bundled with legitimate software, through drive-by downloads from compromised websites, or as a payload of a Trojan. Modern variants use encrypted, low-and-slow command-and-control channels to evade network-based detection and may persist via browser extensions, scheduled tasks, or registry Run keys.\n\nDetection combines EDR behavioral analytics (unusual process access to keystroke APIs), network monitoring for anomalous outbound connections, and anti-spyware scanners. Mobile platforms require particular scrutiny given the rich sensor data available to apps with excessive permissions.',
    example:
      'Pegasus, developed by NSO Group, is a mobile spyware suite capable of zero-click exploitation of iOS and Android to extract messages, location, microphone audio, and camera feeds from targeted journalists and activists.',
    relatedTerms: ['trojan', 'phishing', 'edr'],
  },
  {
    id: 'botnet',
    term: 'Botnet',
    category: 'Malware',
    difficulty: 'Intermediate',
    definition:
      'A network of compromised machines (bots or zombies) controlled by an attacker (botmaster) to execute coordinated malicious actions at scale.',
    detailed:
      'A botnet is a distributed collection of malware-infected endpoints that communicate with command-and-control (C2) infrastructure to receive instructions. Botnets are the engine behind large-scale DDoS attacks, credential stuffing campaigns, spam delivery, cryptocurrency mining, and proxy-as-a-service offerings on cybercrime markets.\n\nModern botnets use resilient topologies — centralized (IRC or HTTP), peer-to-peer (P2P), or domain-generation algorithms (DGAs) that produce thousands of candidate C2 domains per day — to survive takedown attempts. The Mirai botnet demonstrated the power of IoT compromise by enrolling millions of default-credential cameras and routers into a 1 Tbps DDoS weapon in 2016.\n\nMitigation requires ISP-level traffic analysis, threat-intelligence feeds of known C2 indicators, EDR detection of beaconing behavior, and industry cooperation for sinkholing and infrastructure seizure.',
    example:
      'The Emotet botnet at its peak controlled an estimated 1.6 million Windows endpoints and was used to deliver TrickBot, QakBot, and ransomware payloads on demand.',
    relatedTerms: ['trojan', 'ddos', 'edr'],
  },

  // ─── Network ──────────────────────────────────────────────────────────
  {
    id: 'ddos',
    term: 'DDoS',
    category: 'Network',
    difficulty: 'Beginner',
    aliases: ['Distributed Denial of Service'],
    definition:
      'A distributed attack that floods a target with traffic from many sources to overwhelm capacity and deny service to legitimate users.',
    detailed:
      'A Distributed Denial of Service attack aims to make an online service unavailable by saturating its bandwidth, exhausting connection state, or overwhelming application logic. Attackers orchestrate volumetric floods (UDP reflection, DNS amplification), protocol attacks (SYN floods, Slowloris), and application-layer attacks (HTTP floods, cache-busting requests) — often simultaneously — from botnets or rented "booter" services.\n\nVolumetric attacks exceeding 1 Tbps have been recorded against gaming, financial, and DNS providers, frequently leveraging misconfigured memcached, NTP, or CLDAP servers as amplifiers with ratios of 100x–5000x. Application-layer (Layer 7) attacks are stealthier, mimicking legitimate browser traffic and bypassing volumetric defenses.\n\nDefense combines always-on DDoS protection (Cloudflare, Akamai, AWS Shield), traffic scrubbing centers, rate-limiting, anycast network distribution, and adaptive WAF rules. Cloud-scale absorption is now table stakes for any internet-facing service of meaningful size.',
    example:
      'The 2016 Mirai DDoS against DNS provider Dyn took down Twitter, Spotify, Netflix, Reddit, and GitHub for several hours across much of the United States and Europe.',
    relatedTerms: ['firewall', 'ids-ips', 'botnet'],
  },
  {
    id: 'firewall',
    term: 'Firewall',
    category: 'Network',
    difficulty: 'Beginner',
    definition:
      'A network security device or software that enforces allow/deny rules on traffic based on source, destination, port, protocol, and application.',
    detailed:
      'A firewall is a perimeter or host-level control that filters network traffic according to a configured rule set. Firewalls evolved from simple packet filters (stateless, header-only inspection) through stateful inspection (tracking connection state) to next-generation firewalls (NGFW) that combine deep packet inspection, intrusion prevention, application awareness, and threat-intelligence feeds.\n\nModern deployments include network firewalls at trust boundaries, host-based firewalls on endpoints, cloud-native firewalls (AWS Network Firewall, Azure Firewall), and Web Application Firewalls (WAFs) that inspect HTTP/HTTPS traffic for OWASP Top 10 attacks. Zero Trust architectures shift the firewall from a perimeter-only model to one applied between every workload and identity.\n\nEffective firewall hygiene requires least-privilege rule design, periodic rule review and cleanup, default-deny posture, and integration with SIEM for visibility. "Any-any" rules and forgotten temporary rules are the most common source of firewall-driven risk.',
    example:
      'A properly configured WAF blocks SQL injection attempts by inspecting parameters for SQL keywords and metacharacters before they reach the application server.',
    relatedTerms: ['ids-ips', 'vpn', 'zero-trust', 'ddos'],
  },
  {
    id: 'ids-ips',
    term: 'IDS / IPS',
    category: 'Network',
    difficulty: 'Intermediate',
    aliases: ['Intrusion Detection System', 'Intrusion Prevention System'],
    definition:
      'Security systems that detect (IDS) or detect and block (IPS) malicious network traffic based on signatures, anomalies, or behavior.',
    detailed:
      'Intrusion Detection Systems (IDS) passively inspect network traffic and alert on matches to known attack signatures or anomalous behavior. Intrusion Prevention Systems (IPS) sit inline and can drop or reset offending connections in real time. The two are often combined in next-generation firewalls and dedicated network appliances.\n\nDetection methods fall into three categories: signature-based (matching traffic to known attack patterns, like Snort/Suricata rules), anomaly-based (deviations from learned baselines), and policy-based (violations of configured acceptable-use rules). Modern IPS integrates threat-intelligence feeds, sandboxing of suspicious payloads, and SSL/TLS decryption to inspect encrypted traffic.\n\nEffective operation requires careful tuning to minimize false positives (which desensitize analysts) and false negatives (which let attacks through). SIEM integration correlates IDS/IPS events with endpoint, identity, and cloud telemetry to surface true threats.',
    example:
      'A Snort IPS rule dropping traffic matching a known Apache Struts exploit attempt (CVE-2017-5638) blocks Equifax-style RCE before it reaches the web server.',
    relatedTerms: ['firewall', 'siem', 'edr'],
  },
  {
    id: 'vpn',
    term: 'VPN',
    category: 'Network',
    difficulty: 'Beginner',
    aliases: ['Virtual Private Network'],
    definition:
      'An encrypted tunnel that securely connects a remote user or site to a private network across an untrusted network such as the internet.',
    detailed:
      'A Virtual Private Network creates an encrypted tunnel between two endpoints so that traffic crossing an untrusted network cannot be read or modified by intermediaries. Enterprise VPNs come in two main flavors: remote-access VPNs (IPsec, SSL/TLS) connecting individual users to corporate resources, and site-to-site VPNs connecting entire offices or cloud VPCs.\n\nWhile VPNs provide strong confidentiality in transit, they are not a complete security solution. Once authenticated, a VPN user typically has broad L3/L4 reachability into the corporate network — a foothold for lateral movement. This is a primary driver of Zero Trust Network Access (ZTNA), which replaces flat VPN access with per-application, identity-scoped, least-privilege connectivity.\n\nOperational concerns include split-tunneling policy, endpoint posture checks, multi-factor authentication, certificate-based device identity, and monitoring for anomalous VPN logins (impossible travel, new geographies, off-hours access).',
    example:
      'A remote engineer connecting to corporate Jenkins via an SSL VPN with MFA receives a private 10.x.x.x address, but a ZTNA deployment would instead grant access only to the Jenkins URL after identity + device checks.',
    relatedTerms: ['firewall', 'mfa', 'zero-trust', 'ids-ips'],
  },
  {
    id: 'packet-sniffing',
    term: 'Packet Sniffing',
    category: 'Network',
    difficulty: 'Intermediate',
    aliases: ['Network sniffing', 'Wiretapping'],
    definition:
      'Capturing and inspecting raw network packets as they traverse a network segment, used legitimately for troubleshooting or maliciously for credential theft.',
    detailed:
      'Packet sniffing is the practice of intercepting network traffic at the data-link or network layer and decoding the captured frames for analysis. Tools such as Wireshark, tcpdump, and Zeek are essential for network operations, security analysis, and protocol debugging; the same capabilities are abused by attackers to harvest credentials, session cookies, and sensitive payloads from unencrypted traffic.\n\nOn switched Ethernet, promiscuous-mode sniffing only sees traffic destined to or from the sniffing host. Attackers use ARP spoofing, MAC flooding, or rogue DHCP to force traffic through their sniffing interface — techniques defeated by Dynamic ARP Inspection, port security, and 802.1X. On Wi-Fi, sniffing is trivial on open and WEP networks and possible against WPA2 with KRACK-style attacks; WPA3 mitigates several of these vectors.\n\nThe universal mitigation is end-to-end encryption (TLS 1.3, IPSec, WireGuard) so that sniffed packets reveal only metadata. Internal traffic segmentation and certificate-pinning for high-value apps further reduce exposure.',
    example:
      'Firesheep, a 2010 Firefox extension, performed packet sniffing on open Wi-Fi networks to hijack unencrypted Facebook, Twitter, and Google session cookies.',
    relatedTerms: ['vpn', 'firewall', 'ids-ips'],
  },

  // ─── Cryptography ────────────────────────────────────────────────────
  {
    id: 'aes',
    term: 'AES',
    category: 'Cryptography',
    difficulty: 'Intermediate',
    aliases: ['Advanced Encryption Standard', 'Rijndael'],
    definition:
      'A symmetric block cipher standardized by NIST in 2001 that encrypts 128-bit blocks using 128, 192, or 256-bit keys.',
    detailed:
      'The Advanced Encryption Standard (FIPS 197) is the dominant symmetric encryption algorithm in use today, selected by NIST in 2001 from the Rijndael submission after a five-year public competition. AES operates on a 4x4 byte state matrix through repeated rounds of SubBytes, ShiftRows, MixColumns, and AddRoundKey transformations — 10 rounds for AES-128, 12 for AES-192, and 14 for AES-256.\n\nAES is mathematically unbroken after more than two decades of cryptanalysis; weaknesses in real-world systems arise from mode misuse, key management, and side-channel attacks. The Galois/Counter Mode (GCM) is now the preferred authenticated encryption mode, providing confidentiality and integrity in a single pass. ECB mode must never be used because it leaks plaintext patterns.\n\nHardware acceleration (AES-NI on x86, ARM Cryptography Extension) makes AES-GCM performant enough for full-disk encryption, VPN tunnels, and TLS at 100+ Gbps. Post-quantum migration will eventually augment or replace AES-256, but for symmetric cryptography AES-256 is considered quantum-resistant (Grover\'s algorithm halves effective key length to 128 bits).',
    example:
      'BitLocker full-disk encryption on Windows uses AES-CBC with a 256-bit key by default, with the master key protected by the TPM and an optional recovery password.',
    relatedTerms: ['rsa', 'hash-function', 'digital-signature', 'pki'],
  },
  {
    id: 'rsa',
    term: 'RSA',
    category: 'Cryptography',
    difficulty: 'Intermediate',
    aliases: ['Rivest–Shamir–Adleman'],
    definition:
      'An asymmetric cryptosystem based on the difficulty of factoring the product of two large prime numbers, used for encryption and digital signatures.',
    detailed:
      'RSA, published in 1977, was the first practical public-key cryptosystem and remains the backbone of TLS certificates, PGP email, code signing, and SSH authentication. Security rests on the asymmetry between multiplying two large primes (easy) and factoring the resulting modulus (believed hard for classical computers). A 2048-bit RSA key provides roughly 112 bits of security; NIST recommends 3072-bit for protection beyond 2030.\n\nRSA is computationally expensive relative to elliptic-curve cryptography (ECC), which delivers equivalent security with 256-bit keys. For this reason TLS 1.3 uses RSA or ECC only to establish a symmetric key, then performs bulk encryption with AES. RSA encryption must use proper padding (OAEP) — textbook RSA is deterministic and leaks information; PKCS#1 v1.5 padding is vulnerable to Bleichenbacher oracle attacks.\n\nQuantum computers running Shor\'s algorithm will break RSA in polynomial time given a sufficiently large fault-tolerant machine, motivating NIST\'s post-quantum cryptography standardization (ML-KEM, ML-DSA) finalized in 2024.',
    example:
      'An SSH server presents its RSA public key on first connection; the client verifies the fingerprint out-of-band, then uses RSA to authenticate the session before negotiating a symmetric AES channel.',
    relatedTerms: ['aes', 'pki', 'digital-signature', 'hash-function'],
  },
  {
    id: 'hash-function',
    term: 'Hash Function',
    category: 'Cryptography',
    difficulty: 'Intermediate',
    definition:
      'A one-way cryptographic function that maps input of arbitrary size to a fixed-size digest, used for integrity verification and password storage.',
    detailed:
      'A cryptographic hash function takes arbitrary-length input and produces a fixed-size fingerprint (e.g., 256 bits for SHA-256) with three key properties: pre-image resistance (infeasible to recover input from digest), second pre-image resistance (infeasible to find a different input with the same digest), and collision resistance (infeasible to find any two inputs with the same digest).\n\nSHA-2 (SHA-256, SHA-384, SHA-512) is the current general-purpose standard, with SHA-3 (Keccak) available as a structurally different alternative. MD5 and SHA-1 are broken for collision resistance and must not be used for security-sensitive purposes. BLAKE3 is a modern high-performance choice for non-NIST use cases.\n\nFor password storage, plain hashing is insufficient — attackers can precompute "rainbow tables" or brute-force at billions of hashes per second on GPUs. The solution is a slow, salted key-derivation function such as bcrypt, scrypt, Argon2id (the PHC winner), or PBKDF2 with high iteration counts. File integrity monitoring, blockchain anchors, and HMAC message authentication all build on hash functions.',
    example:
      'Websites storing Argon2id(password, salt, memory=64MB) hashes ensure that a stolen database would take attackers years of GPU time per credential to crack.',
    relatedTerms: ['aes', 'digital-signature', 'pki'],
  },
  {
    id: 'digital-signature',
    term: 'Digital Signature',
    category: 'Cryptography',
    difficulty: 'Advanced',
    definition:
      'A cryptographic scheme that proves the authenticity, integrity, and non-repudiation of a message using the signer\'s private key.',
    detailed:
      'A digital signature is the asymmetric counterpart of a handwritten signature: the signer hashes the message and encrypts the digest with their private key, producing a signature that anyone can verify with the corresponding public key. Verification proves the message originated from the holder of the private key and was not modified in transit, and the signer cannot later deny signing (non-repudiation).\n\nCommon schemes include RSA-PSS, DSA, ECDSA (used in TLS, code signing, Bitcoin), and the newer Ed25519 (preferred for its speed, simplicity, and resistance to side-channel attacks). Post-quantum schemes standardized by NIST include ML-DSA (Dilithium) and SLH-DSA (SPHINCS+).\n\nThe trust model depends on a Public Key Infrastructure (PKI): a Certificate Authority binds identities to public keys via signed certificates, and a chain of trust leads back to a root CA pre-installed in operating systems or browsers. Code signing (Microsoft Authenticode, Apple notarization, Android APK signing) and EU eIDAS qualified signatures rely on this model to establish software provenance.',
    example:
      'A macOS application signed with an Apple Developer ID certificate displays "Apple has checked it for malicious software" — Gatekeeper verifies the signature against Apple\'s root CA before allowing execution.',
    relatedTerms: ['rsa', 'hash-function', 'pki'],
  },
  {
    id: 'pki',
    term: 'PKI',
    category: 'Cryptography',
    difficulty: 'Advanced',
    aliases: ['Public Key Infrastructure'],
    definition:
      'The framework of certificate authorities, registration authorities, and protocols that issues, manages, and validates digital certificates binding identities to public keys.',
    detailed:
      'Public Key Infrastructure is the system that makes asymmetric cryptography usable at scale. It comprises Certificate Authorities (CAs) that issue certificates, Registration Authorities (RAs) that verify identity, certificate repositories, and revocation mechanisms (CRL or OCSP). The X.509 standard defines the certificate format used by TLS, S/MIME, code signing, and IPsec.\n\nThe Web PKI is the global PKI underpinning HTTPS: hundreds of CAs trusted by browsers and operating systems, with the CA/Browser Forum Baseline Requirements setting the rules. Internal PKIs (Active Directory Certificate Services, HashiCorp Vault PKI, cert-manager for Kubernetes) issue private certificates for mTLS between microservices, smart-card authentication, and 802.1X network access.\n\nOperational challenges include certificate lifecycle automation (Let\'s Encrypt + ACME solved this at scale), revocation speed (OCSP must-staple addresses the soft-fail problem), key escrow, and quantum migration. Short-lived certificates (24–48 hours) are increasingly favored over long-lived ones to reduce blast radius from compromise.',
    example:
      'Let\'s Encrypt has issued over 5 billion free TLS certificates via the ACME protocol, fundamentally shifting Web PKI from manual paid certificates to automated short-lived ones.',
    relatedTerms: ['rsa', 'digital-signature', 'aes', 'hash-function'],
  },

  // ─── Web Security ─────────────────────────────────────────────────────
  {
    id: 'xss',
    term: 'XSS',
    category: 'Web Security',
    difficulty: 'Beginner',
    aliases: ['Cross-Site Scripting'],
    definition:
      'A vulnerability that allows an attacker to inject and execute malicious scripts in a victim\'s browser within the context of a trusted website.',
    detailed:
      'Cross-Site Scripting occurs when an application includes untrusted input in a web page without proper escaping or sanitization, allowing an attacker to execute arbitrary JavaScript in another user\'s session. XSS is consistently among the OWASP Top 10 and remains one of the most prevalent web vulnerabilities.\n\nThree main variants exist: Stored (Persistent) XSS, where the payload is persisted in the database and served to every viewer — the most impactful form; Reflected XSS, where the payload is embedded in the URL and executed when the victim clicks a crafted link; and DOM-based XSS, where the vulnerability lives entirely in client-side JavaScript that writes tainted data to the DOM.\n\nDefense in depth combines context-aware output encoding (HTML, attribute, JavaScript, URL, CSS contexts each need different handling), strict Content Security Policy (CSP) with nonces or hashes, HttpOnly and SameSite cookies to limit credential theft, modern frameworks (React, Vue) that auto-escape by default, and Trusted Types to enforce string sanitization at the DOM sink level.',
    example:
      'A support forum allowing raw HTML in post bodies could let an attacker embed a malicious <script> tag that exfiltrates every viewer\'s session cookie to an attacker-controlled domain.',
    relatedTerms: ['sql-injection', 'csrf', 'ssrf', 'clickjacking'],
  },
  {
    id: 'sql-injection',
    term: 'SQL Injection',
    category: 'Web Security',
    difficulty: 'Beginner',
    aliases: ['SQLi'],
    definition:
      'A vulnerability where untrusted input is concatenated into SQL queries, allowing an attacker to read, modify, or destroy database contents.',
    detailed:
      'SQL Injection has plagued web applications since the late 1990s and remains a top cause of major data breaches. It arises when user input is concatenated directly into a SQL string rather than being passed via parameterized queries, allowing attackers to alter query semantics — bypass authentication, dump entire tables, modify records, or in some cases execute OS commands via xp_cmdshell or COPY TO PROGRAM.\n\nVariants include in-band SQLi (UNION-based and error-based — easiest to exploit), blind boolean-based SQLi (inferring data bit by bit via true/false responses), and time-based blind SQLi (using SLEEP/BENCHMARK delays). Tools like sqlmap automate exploitation to the point that even unsophisticated attackers can extract databases in minutes.\n\nThe complete mitigation is parameterized queries (prepared statements) for all database access, including ORM layers that may expose raw query interfaces. Additional defenses include least-privilege database accounts, input validation (allow-lists not block-lists), WAF rules as a safety net, and database activity monitoring to detect anomalous query patterns.',
    example:
      'A login form that builds SQL as "SELECT * FROM users WHERE name=\'"+input+"\'" can be bypassed by entering admin\' -- , yielding access without a password.',
    relatedTerms: ['xss', 'csrf', 'ssrf'],
  },
  {
    id: 'csrf',
    term: 'CSRF',
    category: 'Web Security',
    difficulty: 'Intermediate',
    aliases: ['Cross-Site Request Forgery', 'XSRF', 'Sea Surf'],
    definition:
      'An attack that tricks an authenticated user\'s browser into sending an unwanted state-changing request to a vulnerable web application.',
    detailed:
      'Cross-Site Request Forgery exploits the browser\'s automatic inclusion of cookies on cross-origin requests. If a victim is logged into a vulnerable site, an attacker-hosted page can issue forged POST forms or fetch() calls that carry the victim\'s session cookie and execute actions on their behalf — transferring funds, changing email addresses, deleting data.\n\nUnlike XSS, CSRF does not require the attacker to read the response (which the Same-Origin Policy blocks); it only needs the request to be issued. The classical defense is an anti-CSRF token: a cryptographically random value rendered into the form and validated server-side. Modern defense relies primarily on the SameSite cookie attribute (Lax by default in Chrome, Strict for highest security), which prevents cookies from being sent on cross-site requests.\n\nFor state-changing operations, defense in depth combines SameSite=Strict cookies, per-session CSRF tokens, custom request headers (which cannot be sent cross-origin without CORS preflight), and requiring re-authentication for high-impact actions. Idempotent GET requests must never mutate server state.',
    example:
      'A banking site without CSRF protection could let a malicious page submit <form action="https://bank.com/transfer" method="POST"><input name="to" value="attacker"><input name="amount" value="10000"></form> on behalf of any logged-in user.',
    relatedTerms: ['xss', 'ssrf', 'clickjacking'],
  },
  {
    id: 'ssrf',
    term: 'SSRF',
    category: 'Web Security',
    difficulty: 'Advanced',
    aliases: ['Server-Side Request Forgery'],
    definition:
      'A vulnerability where a server fetches a user-supplied URL, allowing attackers to make requests from the server\'s network position to internal services.',
    detailed:
      'Server-Side Request Forgery turns a vulnerable server into an attacker\'s proxy: the application accepts a URL parameter, fetches the resource server-side, and (often) returns the response. This lets attackers reach internal services that should be unreachable from the internet — cloud metadata endpoints (169.254.169.254), localhost admin panels, internal APIs, databases, and files via file:// or gopher:// schemes.\n\nThe 2019 Capital One breach exposed 106 million customer records when an SSRF vulnerability in a misconfigured AWS WAF let the attacker query the EC2 instance metadata service, stealing IAM role credentials that were then used to access S3 buckets.\n\nMitigation requires an allow-list of permitted hostnames and schemes (HTTP/HTTPS only), DNS resolution that pins to verified IPs to prevent DNS rebinding, blocking of link-local and private address ranges (RFC 1918, RFC 6598, link-local, loopback), removal of unused URL schemes, and — most importantly — for cloud workloads, IMDSv2 which requires session-token PUT requests that cannot be triggered via SSRF.',
    example:
      'A web-hooks tester that fetches any URL can be abused to query http://169.254.169.254/latest/meta-data/iam/security-credentials/ on AWS EC2, exfiltrating IAM credentials.',
    relatedTerms: ['xss', 'csrf', 'sql-injection'],
  },
  {
    id: 'clickjacking',
    term: 'Clickjacking',
    category: 'Web Security',
    difficulty: 'Intermediate',
    aliases: ['UI Redressing', 'UI Redress Attack'],
    definition:
      'An attack that overlays a visible decoy UI on top of a hidden legitimate page, tricking users into clicking something other than what they perceive.',
    detailed:
      'Clickjacking loads the target site in a transparent iframe positioned beneath an attacker-controlled decoy. When the victim clicks a visible button ("Win a Free iPhone"), the click is routed to the invisible target page — perhaps enabling a permission grant, deleting an account, or transferring funds. Variants include likejacking (Facebook Like buttons), cursorjacking (swapping perceived and actual cursor positions), and drag-and-drop attacks that exfiltrate data across frames.\n\nThe primary defense is the X-Frame-Options header (DENY or SAMEORIGIN) or its modern successor, the Content Security Policy frame-ancestors directive. Either prevents the page from being framed by untrusted origins. Combining with `SameSite=Lax` cookies reduces the impact of successful clickjacking on authenticated actions.\n\nFor pages that must be framed, the `frame-ancestors` directive with an explicit origin allow-list is preferred. As an additional layer, JavaScript frame-busting (if (top !== self) top.location = self.location) can detect framing but is bypassable and should not be relied upon alone.',
    example:
      'An attacker page stacks a transparent "Delete Account" iframe over a visible "Click for Free Music" button; the victim\'s click deletes their account on the target site.',
    relatedTerms: ['xss', 'csrf'],
  },

  // ─── Social Engineering ───────────────────────────────────────────────
  {
    id: 'phishing',
    term: 'Phishing',
    category: 'Social Engineering',
    difficulty: 'Beginner',
    definition:
      'Fraudulent communications — usually email — that impersonate a trusted entity to trick victims into revealing credentials, payment data, or installing malware.',
    detailed:
      'Phishing is the most common and most damaging social-engineering attack vector, accounting for the majority of enterprise breaches. Mass-cast emails impersonate banks, delivery services, social networks, or internal IT, luring recipients to credential-harvesting landing pages or weaponized attachments. The volume of phishing has grown dramatically with generative AI lowering the language and design quality barrier that once distinguished phishes from legitimate mail.\n\nModern phishing-as-a-service kits such as EvilProxy and Tycoon 2FA include bypasses for MFA via adversary-in-the-middle (AiTM) reverse-proxy architecture: the victim authenticates to the real service through the attacker\'s proxy, which captures the session cookie and replays it to bypass MFA entirely.\n\nDefense combines technical controls (DMARC enforcement at p=reject, brand-aligned URL scanning, sandboxed attachment detonation, browser isolation for high-risk clicks) with human-layer controls (security awareness training, simulated phishing campaigns, easy-to-use report-phishing buttons). No single control is sufficient; layered defense with rapid incident response is required.',
    example:
      'A fake Microsoft 365 login page hosted at micros0ft-login[.]com captures a user\'s password and MFA code in real time, forwarding them to the real Microsoft login and harvesting the session cookie.',
    relatedTerms: ['spear-phishing', 'vishing', 'baiting', 'pretexting', 'mfa'],
  },
  {
    id: 'spear-phishing',
    term: 'Spear Phishing',
    category: 'Social Engineering',
    difficulty: 'Intermediate',
    definition:
      'Targeted phishing aimed at a specific individual or organization, using reconnaissance to craft a highly credible lure.',
    detailed:
      'Spear phishing contrasts with mass phishing by trading volume for precision. The attacker first performs reconnaissance — LinkedIn for job titles and reporting structure, GitHub for technical stack, corporate filings for vendor relationships, social media for hobbies and travel — to craft a message that passes the victim\'s plausibility check. A common pattern is the Business Email Compromise (BEC): a fake email from the CFO asking the controller to wire funds to a "new vendor" account.\n\nBecause the lures are tailored, generic detection heuristics (mass volume, suspicious link patterns) often fail. BEC alone caused $2.7 billion in reported losses in 2022 according to the FBI IC3, dwarfing ransomware extortion figures. The highest-impact variant is "whaling" — spear phishing aimed at executives or high-privilege administrators.\n\nMitigations include out-of-band verification for any financial or credential request, DMARC, banner warnings on external email, least-privilege financial controls (multi-person approval for wire transfers), and continuous training that targets high-risk roles. AI-powered BEG detection tools flag anomalous writing style, sender reputation, and request patterns.',
    example:
      'A "whaling" attack on Mattel\'s CFO in 2015 tricked an executive into wiring $3 million to a Chinese account impersonating a new vendor; rapid reporting and law-enforcement coordination recovered the funds.',
    relatedTerms: ['phishing', 'vishing', 'pretexting', 'mfa'],
  },
  {
    id: 'vishing',
    term: 'Vishing',
    category: 'Social Engineering',
    difficulty: 'Beginner',
    aliases: ['Voice Phishing'],
    definition:
      'Voice-call phishing that uses phone calls — often with caller-ID spoofing and now AI-generated voices — to extract credentials, money, or access.',
    detailed:
      'Voice phishing (vishing) takes the social-engineering playbook to the phone channel. Attackers call targets claiming to be from a bank\'s fraud department, tech support, the IRS, or IT helpdesk, manufacturing urgency ("your account is being drained right now") to pressure the victim into revealing credentials, MFA codes, or remote-access approvals. Caller-ID spoofing via VoIP makes the call appear to come from a legitimate number.\n\nA particularly effective pattern targets employees with fake IT support calls, persuading them to read MFA codes aloud or approve a Duo push after a fabricated "system maintenance" pretext. With deepfake audio tools available since 2023, attackers have cloned CEOs\' voices to authorize fraudulent wire transfers — the 2019 UK energy CEO case is an early high-profile example.\n\nDefense: never share MFA codes, never authenticate inbound calls (hang up and dial the official number on the back of the card), enable STIR/SHAKEN caller-ID authentication where available, and enforce push-number-matching or hardware MFA keys that resist real-time social manipulation.',
    example:
      'A 2024 attack on a UK engineering firm used a deepfake voice clone of the parent company\'s CEO on a conference call to authorize a $25 million transfer to five Hong Kong bank accounts.',
    relatedTerms: ['phishing', 'spear-phishing', 'baiting', 'mfa'],
  },
  {
    id: 'baiting',
    term: 'Baiting',
    category: 'Social Engineering',
    difficulty: 'Beginner',
    definition:
      'A social-engineering attack that lures victims with a desirable physical or digital object (USB stick, free download) containing malware.',
    detailed:
      'Baiting exploits curiosity and greed rather than authority or urgency. The classic physical attack is the infected USB stick dropped in a parking lot or lobby, labeled "Q4 Layoffs" or "Salary Adjustments 2025" — studies show 50%+ of such devices get plugged into corporate computers, triggering autorun payloads or malicious document macros.\n\nDigital baiting takes the form of "free" cracked software, pirated movies, or game cheats that bundle cryptominers, RATs, or ransomware. Software-piracy baiting is a major infection vector in regions with lower software-licensing compliance. USB charger baiting — modified public charging stations that install malware via USB data lines ("juice jacking") — has been documented but is less common in practice.\n\nMitigations: disable USB autorun, enforce endpoint USB device control (allow-listed serial numbers, read-only mode), employ Group Policy to block unknown USB storage classes, train users to never plug in found devices, and provide a documented process for handing in suspicious devices to IT for analysis in an isolated environment.',
    example:
      'A USB stick labeled "Confidential — 2025 Restructuring" dropped in a company lobby and plugged in by a curious employee installs a backdoor that exfiltrates documents for the next 14 months.',
    relatedTerms: ['phishing', 'trojan', 'pretexting'],
  },
  {
    id: 'pretexting',
    term: 'Pretexting',
    category: 'Social Engineering',
    difficulty: 'Intermediate',
    definition:
      'A social-engineering technique in which the attacker fabricates a scenario (pretext) to build trust and extract information or actions from the target.',
    detailed:
      'Pretexting is the foundational technique underlying most social engineering: the attacker constructs a believable scenario — a fake audit, a vendor onboarding call, an internal IT migration — that justifies the requested information or action. The pretext provides the narrative logic that lowers the victim\'s suspicion threshold and primes them for compliance.\n\nCommon pretexts include impersonating a new employee who needs system access, a regulator conducting an audit, a vendor verifying billing details, or a member of executive leadership requesting urgent assistance. Successful pretexting requires consistency: the attacker must maintain the persona across channels, dates, and follow-up contacts. The technique is especially powerful in BEC and vishing campaigns.\n\nDefense relies on procedural controls rather than technology: mandatory callback verification using numbers from official directories (not the ones provided by the caller), segregation of duties for any sensitive action, training that emphasizes the legitimacy of asking for verification, and a "trust but verify" culture where employees are rewarded rather than punished for slowing down suspicious requests.',
    example:
      'A caller impersonating a compliance auditor claims to be verifying internal controls for a fake SOC 2 audit, pressuring the target to read out access lists and recent access logs over the phone.',
    relatedTerms: ['phishing', 'spear-phishing', 'vishing', 'baiting'],
  },

  // ─── Authentication ───────────────────────────────────────────────────
  {
    id: 'mfa',
    term: 'MFA',
    category: 'Authentication',
    difficulty: 'Beginner',
    aliases: ['Multi-Factor Authentication', '2FA', 'Two-Factor Authentication'],
    definition:
      'An authentication scheme requiring two or more independent factors (knowledge, possession, inherence) to verify a user\'s identity.',
    detailed:
      'Multi-Factor Authentication strengthens authentication beyond passwords by requiring additional proof of identity from independent factor categories: something you know (password, PIN), something you have (phone, hardware token, smart card), and something you are (biometric). The factors must be independent — a code sent via SMS to a phone whose number is "known" is still possession factor, but SMS is a weak possession factor due to SIM-swap attacks.\n\nCommon implementations include TOTP authenticator apps (Google Authenticator, Authy), push-based approvals (Duo, Microsoft Authenticator), hardware tokens (YubiKey, Titan), platform biometrics (Windows Hello, Touch ID), and FIDO2/WebAuthn passkeys. FIDO2 with hardware-backed keys is the gold standard — phishing-resistant, replay-resistant, and tied to specific origins.\n\nMFA is not a panacea: AiTM phishing proxies steal session cookies after MFA, MFA fatigue attacks bombard users with push prompts until one is approved, and SIM-swap attacks defeat SMS-based MFA entirely. The current state of the art is phishing-resistant MFA (FIDO2 passkeys, hardware keys) combined with conditional access policies evaluating device posture, location, and risk signals.',
    example:
      'After enabling FIDO2 WebAuthn with a YubiKey on a Google account, an attacker who phishes the password cannot authenticate even with a perfect real-time AiTM proxy — the WebAuthn challenge is origin-bound.',
    relatedTerms: ['sso', 'oauth', 'passkeys', 'biometrics', 'phishing'],
  },
  {
    id: 'sso',
    term: 'SSO',
    category: 'Authentication',
    difficulty: 'Intermediate',
    aliases: ['Single Sign-On'],
    definition:
      'An authentication architecture that lets a user access multiple applications with one set of credentials after a single login.',
    detailed:
      'Single Sign-On centralizes authentication into an Identity Provider (IdP) that issues security tokens to participating applications (Service Providers). The user authenticates once to the IdP and is then granted access to all federated applications without re-entering credentials — improving both security (fewer passwords to phish) and user experience.\n\nProtocols include SAML 2.0 (enterprise mainstay, XML-based assertions), OpenID Connect / OAuth 2.0 (modern, JSON/REST, used by Google and Microsoft consumer identity), Kerberos (Active Directory internal), and WS-Federation (legacy enterprise). Microsoft Entra ID (formerly Azure AD), Okta, and Ping Identity are the dominant enterprise IdPs; Auth0 and Keycloak provide developer-friendly alternatives.\n\nSSO consolidates the attack surface into the IdP — a single compromise yields the keys to every connected application. MFA on the IdP is therefore mandatory, conditional access policies must enforce device posture and risk scoring, and break-glass accounts (separate from the IdP, stored offline) are required for recovery when the IdP itself is unavailable.',
    example:
      'A company using Okta as its IdP lets employees access Slack, Salesforce, GitHub, and 200 internal apps after one MFA-protected login at company.okta.com — no per-app passwords.',
    relatedTerms: ['mfa', 'oauth', 'passkeys'],
  },
  {
    id: 'oauth',
    term: 'OAuth',
    category: 'Authentication',
    difficulty: 'Advanced',
    aliases: ['OAuth 2.0', 'OpenID Connect'],
    definition:
      'An authorization framework that lets a user grant a third-party application limited access to their resources on another service without sharing credentials.',
    detailed:
      'OAuth 2.0 (RFC 6749) is the authorization framework powering "Log in with Google/Facebook/Apple" and most modern API access delegation. The user authenticates with the Authorization Server, which issues scoped access tokens (and optional refresh tokens) to the client application. The client presents these tokens to the Resource Server to access the user\'s data within the granted scopes.\n\nOpenID Connect (OIDC) layers authentication on top of OAuth 2.0, providing an ID Token (JWT) that asserts the user\'s identity. The two flows most relevant to web applications are Authorization Code Flow with PKCE (Proof Key for Code Exchange) for public clients (SPAs, mobile apps) and Client Credentials Flow for server-to-server access. Implicit Flow is deprecated due to security weaknesses.\n\nCommon pitfalls include overly broad scopes, redirect-URI validation flaws (token theft), confused-deputy attacks, and treating access tokens as identity proof without validating the ID Token signature. Token security best practices: short-lived access tokens (15 min), secure storage (httpOnly SameSite cookies for web, Keystore/Keychain for mobile), and refresh-token rotation with reuse detection.',
    example:
      'A photo-printing app asks for OAuth scope photos.readonly on Google Photos — the user grants access without ever sharing their Google password with the printing service.',
    relatedTerms: ['sso', 'mfa', 'passkeys'],
  },
  {
    id: 'biometrics',
    term: 'Biometrics',
    category: 'Authentication',
    difficulty: 'Intermediate',
    definition:
      'Authentication using unique physiological or behavioral characteristics — fingerprint, face, iris, voice — typically as a possession factor on a trusted device.',
    detailed:
      'Biometric authentication offers frictionless user experience by verifying identity through physiological (fingerprint, face, iris, palm vein) or behavioral (typing rhythm, gait) traits. Modern implementations on Apple, Android, and Windows platforms store biometric templates in a secure enclave (TPM, Secure Enclave) and never transmit raw biometric data; the device authenticates locally and then unlocks a cryptographic key used in subsequent authentication.\n\nAs a factor category, biometrics function as "something you are" but in practice behave as a possession factor of the device — the secure enclave is the actual secret. Biometrics cannot be revoked (you cannot change your fingerprint), so they should never be the sole factor for high-value authentication and should always be paired with a recoverable factor or PIN. False-positive and false-negative rates vary by modality; Face ID advertises 1-in-1,000,000 false positive vs Touch ID\'s 1-in-50,000.\n\nPrivacy and regulatory concerns are significant: Illinois BIPA and Texas CUBI require informed consent and forbid sale of biometric data. GDPR Article 9 treats biometrics as special-category personal data requiring explicit consent. Enterprise deployments should favor on-device matching with no central template storage.',
    example:
      'Windows Hello face unlock uses an IR camera to verify the user, then unlocks a TPM-backed private key that authenticates to Entra ID without a password — fully phishing-resistant FIDO2.',
    relatedTerms: ['mfa', 'passkeys', 'sso'],
  },
  {
    id: 'passkeys',
    term: 'Passkeys',
    category: 'Authentication',
    difficulty: 'Intermediate',
    aliases: ['FIDO2 Passkeys', 'WebAuthn Credentials'],
    definition:
      'Phishing-resistant FIDO2 credentials that replace passwords with a public-private key pair, synced across a user\'s devices via a cloud provider.',
    detailed:
      'Passkeys are the consumer-friendly packaging of FIDO2/WebAuthn credentials. A passkey is a public-private key pair: the public key registers with the service, the private key stays on the user\'s devices. Authentication is a challenge-response — the server sends a nonce, the device signs it with the private key after user verification (biometric or PIN), and the server verifies with the public key. Origin binding makes passkeys phishing-resistant: a fake site cannot trigger the credential because the WebAuthn origin check will fail.\n\nThe breakthrough innovation over earlier FIDO2 hardware keys is sync: Apple, Google, and Microsoft now sync passkeys across a user\'s devices via their respective ecosystems (iCloud Keychain, Google Password Manager, Microsoft Authenticator). This solves the "lost device = locked out" problem that hindered hardware-key adoption while preserving phishing resistance. Cross-ecosystem transfer is being standardized via the Credential Exchange Protocol (CXP).\n\nDeployment impact: passkeys eliminate the credential-stuffing attack surface entirely (no password to steal or reuse) and remove MFA push fatigue. Major services (Google, Apple, Microsoft, GitHub, Amazon) have rolled out passkey support since 2022. The remaining challenge is enterprise account-recovery and shared-account scenarios where sync fabric is not appropriate.',
    example:
      'A user signs in to GitHub with a passkey on their iPhone; Face ID verifies locally, the Secure Enclave signs the challenge, and GitHub verifies without a password or one-time code.',
    relatedTerms: ['mfa', 'sso', 'oauth', 'biometrics'],
  },

  // ─── Compliance ───────────────────────────────────────────────────────
  {
    id: 'gdpr',
    term: 'GDPR',
    category: 'Compliance',
    difficulty: 'Intermediate',
    aliases: ['General Data Protection Regulation', 'EU 2016/679'],
    definition:
      'EU regulation (effective 2018) governing the processing of personal data of EU residents, with extraterritorial reach and fines up to €20M or 4% of global revenue.',
    detailed:
      'The General Data Protection Regulation is the European Union\'s comprehensive data-protection law, in force since 25 May 2018. It grants individuals (data subjects) rights over their personal data: access, rectification, erasure ("right to be forgotten"), portability, objection, and rights related to automated decision-making. Organizations (controllers and processors) must demonstrate compliance via privacy-by-design, records of processing activities (RoPA), data protection impact assessments (DPIAs) for high-risk processing, and appoint a Data Protection Officer in many cases.\n\nGDPR applies to any organization processing personal data of EU residents regardless of where the organization is based — the "extraterritorial" reach that brought U.S. companies within its scope. Lawful bases for processing include consent, contract, legal obligation, vital interests, public task, and legitimate interests; consent must be freely given, specific, informed, and unambiguous, and withdrawal must be as easy as giving consent.\n\nBreach notification is required within 72 hours of becoming aware of a personal-data breach (where it poses risk to individuals). Fines have reached €1.2 billion (Meta, 2023) for unlawful EU-US data transfers. The Schrems II ruling invalidated Privacy Shield, leading to the EU-US Data Privacy Framework in 2023 as the current legitimate-transfer mechanism.',
    example:
      'A SaaS company processing EU customer data must offer GDPR-compliant data export, account-deletion workflows, a DPA with sub-processors, and Standard Contractual Clauses for any data leaving the EEA.',
    relatedTerms: ['hipaa', 'pci-dss', 'soc-2', 'iso-27001'],
  },
  {
    id: 'hipaa',
    term: 'HIPAA',
    category: 'Compliance',
    difficulty: 'Intermediate',
    aliases: ['Health Insurance Portability and Accountability Act'],
    definition:
      'U.S. federal law (1996) governing the privacy and security of protected health information (PHI) held by covered entities and their business associates.',
    detailed:
      'The Health Insurance Portability and Accountability Act established national standards for protection of individually identifiable health information. The Privacy Rule (45 CFR Part 160 and Subparts A and E of Part 164) governs uses and disclosures of PHI, while the Security Rule (45 CFR Part 160 and Subparts A and C of Part 164) specifies administrative, physical, and technical safeguards for electronic PHI (ePHI).\n\nCovered entities include health plans, healthcare clearinghouses, and healthcare providers that transmit health information electronically. Business associates — vendors handling PHI on their behalf — are directly liable under the HITECH Act amendments. The Breach Notification Rule requires notification of affected individuals, HHS, and (for breaches over 500 individuals) media within 60 days of discovery.\n\nRequired safeguards include risk analysis and management, workforce training, access controls with unique user IDs, audit logging, encryption (addressable but expected), transmission security, and business associate agreements. OCR enforcement has resulted in settlements exceeding $130 million since 2003; the largest single penalty was $16M against Anthem for a 2015 breach affecting 78.8 million individuals.',
    example:
      'A telemedicine vendor hosting video consultations must sign a BAA with the healthcare provider, encrypt ePHI at rest and in transit, audit access, and notify the provider within 60 days of any suspected breach.',
    relatedTerms: ['gdpr', 'pci-dss', 'soc-2', 'iso-27001'],
  },
  {
    id: 'pci-dss',
    term: 'PCI-DSS',
    category: 'Compliance',
    difficulty: 'Intermediate',
    aliases: ['Payment Card Industry Data Security Standard'],
    definition:
      'A proprietary standard mandated by the major card brands (Visa, Mastercard, AmEx, Discover, JCB) for any organization that stores, processes, or transmits cardholder data.',
    detailed:
      'The Payment Card Industry Data Security Standard is maintained by the PCI Security Standards Council, founded in 2006 by the major card brands. The current version (v4.0, effective March 2024) consists of 12 requirements organized into six goals: build and maintain a secure network, protect cardholder data, maintain a vulnerability management program, implement strong access control measures, regularly monitor and test networks, and maintain an information security policy.\n\nCompliance obligations scale with transaction volume: Level 1 (>6M transactions/year) requires annual on-site assessment by a Qualified Security Assessor (QSA); Level 2 (1M-6M) allows self-assessment; Levels 3-4 are progressively lighter. Tokenization and PCI-scoped network segmentation are widely used to reduce compliance scope — the PCI Council\'s P2PE standard allows merchants to handle encrypted card readers without entering scope for clear-text card data at all.\n\nNon-compliance fines range from $5,000 to $100,000 per month from the acquiring bank, and card brands can revoke processing privileges. The 2013 Target breach (40M cards) cost over $290M in settlements; the 2018 British Airways breach (380K cards) resulted in a £20M GDPR fine plus PCI penalties.',
    example:
      'An e-commerce site using Stripe Elements and the Payment Intents API never sees raw PAN data — cardholder-data scope is reduced to near-zero, simplifying PCI-DSS compliance to SAQ-A.',
    relatedTerms: ['gdpr', 'hipaa', 'soc-2', 'iso-27001'],
  },
  {
    id: 'soc-2',
    term: 'SOC 2',
    category: 'Compliance',
    difficulty: 'Intermediate',
    aliases: ['SOC 2', 'AICPA SOC 2', 'System and Organization Controls 2'],
    definition:
      'An AICPA attestation framework auditing service organizations against the five Trust Services Criteria: Security, Availability, Processing Integrity, Confidentiality, Privacy.',
    detailed:
      'SOC 2 is the dominant third-party assurance report used in B2B SaaS vendor risk management. Audits are performed by licensed CPA firms over a 6–12 month observation window and result in one of two report types: SOC 2 Type I (point-in-time control design) and SOC 2 Type II (operating effectiveness over time — the one customers actually want).\n\nThe five Trust Services Criteria (TSC) are: Security (Common Criteria — required for any SOC 2), Availability, Processing Integrity, Confidentiality, and Privacy. The Common Criteria (CC1-CC9) cover control environment, communication, risk assessment, monitoring, logical and physical access controls, system operations, change management, and risk mitigation. Additional criteria are optional based on the service\'s commitments.\n\nReports are restricted distribution — they cannot be shared publicly and must be requested under NDA. Many SaaS companies publish SOC 2 Type II reports to streamline enterprise procurement. Achieving SOC 2 typically requires 3–6 months of control maturation, with frameworks like Drata, Vanta, or Secureframe automating continuous evidence collection. ISO 27001 is often pursued in parallel because of overlapping controls.',
    example:
      'A SaaS analytics vendor undergoes an annual SOC 2 Type II audit covering Security + Availability + Confidentiality, sharing the report with enterprise customers via a Trust Center under NDA.',
    relatedTerms: ['iso-27001', 'gdpr', 'hipaa', 'pci-dss'],
  },
  {
    id: 'iso-27001',
    term: 'ISO 27001',
    category: 'Compliance',
    difficulty: 'Intermediate',
    aliases: ['ISO/IEC 27001', 'ISMS Standard'],
    definition:
      'International standard specifying requirements for establishing, implementing, maintaining, and continually improving an Information Security Management System (ISMS).',
    detailed:
      'ISO/IEC 27001 is the leading global information security management standard, published jointly by ISO and IEC. It defines a risk-based management system (the ISMS) rather than a prescriptive control checklist: organizations identify their risks, select controls to treat them, and continually improve. Certification is granted by accredited certification bodies (e.g., BSI, DNV, Bureau Veritas) after a two-stage audit, with annual surveillance audits and three-year recertification cycles.\n\nThe standard consists of Clause 4-10 (management system requirements, mirroring ISO\'s Annex SL high-level structure) and Annex A, listing 93 controls in the 2022 revision organized into four themes: Organizational (37), People (8), Physical (14), and Technological (34). The 2022 revision replaced the previous 114-control Annex A from 2013.\n\nISO 27001 certification is widely recognized in Europe, Asia, and regulated industries; it pairs naturally with SOC 2 (most controls map between the two). It is required or strongly preferred by EU public-sector procurement, financial institutions, and large enterprises. Unlike SOC 2, the certificate itself can be publicly stated and listed on marketing materials.',
    example:
      'A European fintech obtains ISO 27001:2022 certification to satisfy PSD2 regulatory expectations and accelerate enterprise procurement with EU banks and public-sector clients.',
    relatedTerms: ['soc-2', 'gdpr', 'hipaa', 'pci-dss'],
  },

  // ─── Infrastructure ───────────────────────────────────────────────────
  {
    id: 'zero-trust',
    term: 'Zero Trust',
    category: 'Infrastructure',
    difficulty: 'Advanced',
    aliases: ['Zero Trust Architecture', 'ZTA', 'ZTNA'],
    definition:
      'A security model that assumes no implicit trust based on network location, requiring continuous verification of identity, device, and context for every access request.',
    detailed:
      'Zero Trust, formalized in NIST SP 800-207 (2020), replaces the perimeter-based "trust but verify" model with "never trust, always verify." Core principles: all resources are accessed securely regardless of network location, all access is granted on a per-session basis, access is dynamic and driven by policy evaluating identity, device posture, and behavioral signals, and the integrity of all assets is continuously monitored.\n\nArchitecturally, Zero Trust separates the control plane (Policy Engine + Policy Administrator) from the data plane, with every access request brokered through a Policy Enforcement Point. In practice, this manifests as Zero Trust Network Access (ZTNA) replacing VPNs for remote access, micro-segmentation in data centers, service-to-service mTLS in Kubernetes, and device-trust signals feeding conditional access policies in identity providers.\n\nThe transition is multi-year and cultural as much as technical. NIST defines maturity stages: Traditional → Initial → Advanced → Optimal. Common pitfalls include treating ZTNA as a drop-in VPN replacement (loses most of the value), focusing on identity without device trust, and failing to migrate away from flat L3 networks. The 2021 U.S. Executive Order 14028 mandated Zero Trust adoption across federal agencies, accelerating private-sector adoption.',
    example:
      'A remote employee accessing an internal Jenkins instance via ZTNA: after SSO + device-posture check + risk scoring, they receive a per-session mTLS tunnel to that single application — no broader network access.',
    relatedTerms: ['siem', 'edr', 'firewall', 'vpn', 'mfa'],
  },
  {
    id: 'siem',
    term: 'SIEM',
    category: 'Infrastructure',
    difficulty: 'Advanced',
    aliases: ['Security Information and Event Management'],
    definition:
      'A platform that aggregates log and event data from across the IT environment, applies correlation rules and analytics, and surfaces security incidents for analyst response.',
    detailed:
      'Security Information and Event Management platforms are the operational backbone of a Security Operations Center (SOC). A SIEM ingests logs from endpoints, network devices, identity systems, cloud services, and applications; normalizes them into a common schema; applies correlation rules to detect attack patterns; and presents prioritized alerts to analysts via dashboards and case management workflows.\n\nMajor SIEM vendors include Splunk Enterprise Security, Microsoft Sentinel, IBM QRadar, Google Chronicle (now part of Mandiant), Exabeam, and the open-source Wazuh. Modern SIEMs incorporate user and entity behavior analytics (UEBA), threat-intelligence enrichment, SOAR automation for response, and increasingly ML-based anomaly detection to surface novel attacks that rule-based correlation misses.\n\nThe hardest SIEM challenges are tuning (a poorly-tuned SIEM drowns analysts in false positives) and cost (cloud-native SIEMs charge per GB ingested, leading to seven-figure bills at enterprise scale). Best practices include focused data source selection, retention tiering (hot 30d / cold 1y), risk-based alerting, and integration with EDR and threat intelligence for automated enrichment. The current architecture trend is toward data-lake-backed analytics (Snowflake, Databricks) feeding SIEM presentation layers.',
    example:
      'A SIEM correlates a phishing email click (Proofpoint TAP) + unusual PowerShell execution on the user\'s endpoint (EDR) + outbound connection to a known C2 domain (firewall) into a single high-priority incident alert.',
    relatedTerms: ['edr', 'ids-ips', 'zero-trust', 'firewall'],
  },
  {
    id: 'edr',
    term: 'EDR',
    category: 'Infrastructure',
    difficulty: 'Intermediate',
    aliases: ['Endpoint Detection and Response', 'XDR', 'MDR'],
    definition:
      'Endpoint security software that continuously monitors and records endpoint activity, detecting and responding to threats using behavioral analytics and threat intelligence.',
    detailed:
      'Endpoint Detection and Response (Gartner coined the term in 2013) represents the evolution of antivirus from signature-based file scanning to behavioral endpoint telemetry. An EDR agent records process trees, file modifications, registry changes, network connections, and script executions into a searchable timeline; applies behavioral analytics and threat-intelligence matching; and provides response capabilities including process termination, file quarantine, host isolation, and remote shell for incident response.\n\nLeading EDR vendors include CrowdStrike Falcon, Microsoft Defender for Endpoint, SentinelOne, Sophos Intercept X, and Carbon Black. The market is converging toward Extended Detection and Response (XDR), which correlates endpoint, network, identity, email, and cloud telemetry into a unified detection plane. Managed Detection and Response (MDR) services wrap human analysts around EDR/XDR for organizations lacking 24/7 SOC capability.\n\nEffectiveness depends on coverage (every endpoint enrolled), tuning (avoid alert fatigue), and response workflows. A common blind spot is the OT/IoT estate, where agents cannot be installed. Cloud workloads require specialized workload protection (CWPP) rather than traditional endpoint agents. EDR is now considered table stakes for enterprise security.',
    example:
      'CrowdStrike Falcon detects a Word document spawning PowerShell with an encoded command, blocks the process, isolates the host from the network, and creates an incident for SOC review — all within 500ms of execution.',
    relatedTerms: ['siem', 'ids-ips', 'ransomware', 'rootkit', 'zero-trust'],
  },
  {
    id: 'container-security',
    term: 'Container Security',
    category: 'Infrastructure',
    difficulty: 'Advanced',
    definition:
      'The practices and tooling that secure container images, registries, orchestration platforms (Kubernetes), and runtime workloads across the CI/CD pipeline and production.',
    detailed:
      'Container security spans the full lifecycle: build (image scanning for vulnerabilities, secrets, and misconfigurations in the Dockerfile), ship (registry scanning, signing via cosign/sigstore, admission control), and run (runtime workload protection, network policies, RBAC). Kubernetes introduces its own attack surface — the API server, etcd, kubelet, and pod security — that requires dedicated hardening.\n\nImage scanning tools (Trivy, Snyk, Aqua, Prisma Cloud) detect CVEs in OS packages, language libraries, and base images. CIS Kubernetes Benchmark and kube-bench validate cluster configuration. Admission controllers (Kyverno, OPA Gatekeeper, Pod Security Admission) enforce policies like "no privileged pods" or "images must be signed." Service mesh (Istio, Linkerd) provides mTLS between workloads and zero-trust networking inside the cluster.\n\nCommon production failures: overly permissive RBAC (default ClusterRoleBindings), exposed kubelet API (10250/TCP without authn), secrets in plaintext etcd (enable encryption at rest), unbounded resource limits enabling noisy-neighbor and cryptojacking, and CI/CD pipelines with cluster-admin credentials. Cloud-native runtime threat detection is provided by Falco, Aqua, and EDR-for-cloud platforms.',
    example:
      'A CI pipeline using Trivy + cosign + Kyverno: scans the image for HIGH/CRITICAL CVEs, signs it with a Sigstore key, and Kyverno rejects unsigned images or those containing critical vulnerabilities at deploy time.',
    relatedTerms: ['edr', 'siem', 'zero-trust', 'firewall'],
  },
  {
    id: 'ics',
    term: 'ICS',
    category: 'Infrastructure',
    difficulty: 'Advanced',
    aliases: ['Industrial Control Systems', 'SCADA', 'OT Security'],
    definition:
      'Systems and networks that operate industrial processes — power grids, water plants, factories — with security requirements distinct from enterprise IT.',
    detailed:
      'Industrial Control Systems (ICS) include Supervisory Control and Data Acquisition (SCADA) systems, Distributed Control Systems (DCS), and Programmable Logic Controllers (PLC). They monitor and control physical processes — electricity generation, water treatment, oil pipelines, manufacturing lines — where availability and safety trump the CIA triad\'s confidentiality and integrity.\n\nICS security differs fundamentally from enterprise IT. Protocols (Modbus, DNP3, OPC UA, Profinet) often lack authentication or encryption. Lifecycles span 15–30 years (vs 3–5 for enterprise systems), making patching rare. Real-time requirements (millisecond control loops) preclude many enterprise security controls. The Purdue Enterprise Reference Architecture segments ICS networks into levels (0: physical, 1: basic control, 2: supervisory, 3: site operations, 3.5: DMZ, 4: enterprise IT) to limit lateral movement.\n\nNotable incidents include Stuxnet (2010, Iran centrifuges), Ukraine power grid (2015, BlackEnergy), Triton/Trisis (2017, Saudi petrochemical safety instrumented systems), and Colonial Pipeline (2021, ransomware on IT systems forced OT shutdown). Defense combines network segmentation, asset inventory, jump hosts, OT-aware IDS (Nozomi, Claroty, Dragos), and rigorous change management. The ISA/IEC 62443 standards series is the primary ICS security framework.',
    example:
      'A water utility\'s SCADA network with air-gapped Level 3 (site operations) and a one-way data diode to Level 4 (enterprise IT) prevents a ransomware infection on the business network from reaching pump controllers.',
    relatedTerms: ['zero-trust', 'firewall', 'ids-ips', 'siem'],
  },
]

// ============================================================================
// Helper functions
// ============================================================================

function getTermById(id: string): GlossaryTerm | undefined {
  return GLOSSARY_TERMS.find((t) => t.id === id)
}

function getCategoryCount(category: GlossaryCategory): number {
  return GLOSSARY_TERMS.filter((t) => t.category === category).length
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

// ============================================================================
// Section 1: Page Header
// ============================================================================

function PageHeader() {
  return (
    <motion.section variants={itemVariants} className="text-center sm:text-left">
      <div className="inline-flex items-center gap-3 mb-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan/10 border border-cyan/20 glow-cyan">
          <BookOpen className="h-6 w-6 text-cyan" />
        </div>
        <Badge variant="outline" className="border-cyan/40 text-cyan bg-cyan/5 px-3 py-1">
          <span className="inline-block h-2 w-2 rounded-full bg-cyan mr-2 animate-pulse-glow" />
          CYBERSECURITY ENCYCLOPEDIA
        </Badge>
      </div>
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
        <span className="gradient-text">Security Glossary</span>
      </h1>
      <p className="mt-3 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto sm:mx-0">
        Your comprehensive reference for cybersecurity terminology. Search, filter, and explore 40+ essential security concepts.
      </p>

      {/* Mini-stats row */}
      <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-3 justify-center sm:justify-start">
        <span className="badge-cyber">
          <BookOpen className="h-3 w-3" />
          40+ Terms
        </span>
        <span className="badge-cyber">
          <Layers className="h-3 w-3" />
          8 Categories
        </span>
        <span className="badge-cyber">
          <Sparkles className="h-3 w-3" />
          3 Levels
        </span>
        <span className="badge-cyber">
          <Tag className="h-3 w-3" />
          Updated 2025
        </span>
      </div>
    </motion.section>
  )
}

// ============================================================================
// Section 5: Category Overview Cards
// ============================================================================

interface CategoryOverviewProps {
  onBrowse: (category: GlossaryCategory) => void
}

function CategoryOverview({ onBrowse }: CategoryOverviewProps) {
  return (
    <motion.section variants={itemVariants} aria-label="Glossary categories">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Layers className="h-6 w-6 text-cyan" />
            Browse by Category
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Eight core domains of cybersecurity, each curated with foundational terms.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {CATEGORY_META.map((meta) => {
          const Icon = meta.icon
          const count = getCategoryCount(meta.id)
          return (
            <motion.button
              key={meta.id}
              variants={cardStaggerItem}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onBrowse(meta.id)}
              className={cn(
                'group text-left rounded-xl p-4 glass card-accent card-lift border',
                meta.borderClass,
              )}
              aria-label={`Browse ${meta.label} category, ${count} terms`}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-lg',
                    meta.bgClass,
                    'border',
                    meta.borderClass,
                  )}
                >
                  <Icon className={cn('h-5 w-5', meta.textClass)} />
                </div>
                <span
                  className={cn(
                    'inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium',
                    meta.bgClass,
                    meta.textClass,
                  )}
                >
                  {count}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-foreground mb-1">{meta.label}</h3>
              <div className="flex items-center justify-between mt-2">
                <span className={cn('text-xs font-medium', meta.textClass)}>Browse</span>
                <ArrowRight
                  className={cn(
                    'h-3.5 w-3.5 transition-transform group-hover:translate-x-1',
                    meta.textClass,
                  )}
                />
              </div>
            </motion.button>
          )
        })}
      </div>
    </motion.section>
  )
}

// ============================================================================
// Section 6: Popular Terms Strip
// ============================================================================

interface PopularTermsStripProps {
  onSelect: (id: string) => void
}

function PopularTermsStrip({ onSelect }: PopularTermsStripProps) {
  const popularTerms = POPULAR_TERM_IDS
    .map((id) => getTermById(id))
    .filter((t): t is GlossaryTerm => t !== undefined)

  return (
    <motion.section variants={itemVariants} aria-label="Popular terms">
      <div className="mb-4">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-cyan" />
          Popular Terms
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          The most commonly looked-up security concepts.
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {popularTerms.map((term) => {
          const meta = CATEGORY_LOOKUP[term.category]
          return (
            <motion.button
              key={term.id}
              variants={cardStaggerItem}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(term.id)}
              className="group text-left rounded-lg p-3 glass card-lift hover-scale-105 border border-cyan/10"
              aria-label={`Open definition for ${term.term}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="inline-block h-2 w-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: meta.hex }}
                />
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground truncate">
                  {meta.label}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-foreground group-hover:text-cyan transition-colors truncate">
                {term.term}
              </h3>
            </motion.button>
          )
        })}
      </div>
    </motion.section>
  )
}

// ============================================================================
// Section 2: Search & Filter Bar (sticky)
// ============================================================================

interface SearchFilterBarProps {
  query: string
  onQueryChange: (q: string) => void
  category: CategoryFilter
  onCategoryChange: (c: CategoryFilter) => void
  difficulty: DifficultyFilter
  onDifficultyChange: (d: DifficultyFilter) => void
  azSort: boolean
  onAzSortToggle: () => void
  resultCount: number
  totalCount: number
}

const CATEGORY_FILTERS: CategoryFilter[] = [
  'All',
  'Malware',
  'Network',
  'Cryptography',
  'Web Security',
  'Social Engineering',
  'Authentication',
  'Compliance',
  'Infrastructure',
]

const DIFFICULTY_FILTERS: DifficultyFilter[] = ['All', 'Beginner', 'Intermediate', 'Advanced']

function SearchFilterBar({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  difficulty,
  onDifficultyChange,
  azSort,
  onAzSortToggle,
  resultCount,
  totalCount,
}: SearchFilterBarProps) {
  return (
    <motion.div
      variants={itemVariants}
      className="sticky top-20 z-30 glass-strong rounded-xl p-4 border border-cyan/15 shadow-lg shadow-black/20"
    >
      {/* Search input */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search terms, definitions, or categories..."
          className="pl-10 pr-4 h-11 bg-background/50 border-cyan/20 focus-visible:border-cyan/50"
          aria-label="Search glossary terms"
        />
      </div>

      {/* Category pills */}
      <nav aria-label="Category filter" className="mb-2">
        <div className="flex items-center gap-2 mb-1.5">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs uppercase tracking-wider text-muted-foreground">Category</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_FILTERS.map((c) => {
            const isActive = category === c
            const meta = c !== 'All' ? CATEGORY_LOOKUP[c] : null
            const colorStyle = meta && isActive ? { borderColor: meta.hex, color: meta.hex } : undefined
            return (
              <button
                key={c}
                type="button"
                onClick={() => onCategoryChange(c)}
                aria-pressed={isActive}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200 focus-glow',
                  isActive
                    ? 'bg-white/5 border-cyan/40 text-cyan'
                    : 'border-cyan/10 text-muted-foreground hover:text-foreground hover:border-cyan/30',
                )}
                style={colorStyle}
              >
                {c}
              </button>
            )
          })}
        </div>
      </nav>

      {/* Difficulty + Sort + Count row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav aria-label="Difficulty filter" className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs uppercase tracking-wider text-muted-foreground mr-1">Level:</span>
          {DIFFICULTY_FILTERS.map((d) => {
            const isActive = difficulty === d
            return (
              <button
                key={d}
                type="button"
                onClick={() => onDifficultyChange(d)}
                aria-pressed={isActive}
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs font-medium border transition-all duration-200 focus-glow',
                  isActive
                    ? 'bg-purple-500/15 border-purple-500/40 text-purple-400'
                    : 'border-cyan/10 text-muted-foreground hover:text-foreground hover:border-cyan/30',
                )}
              >
                {d}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAzSortToggle}
            aria-pressed={azSort}
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all duration-200 focus-glow',
              azSort
                ? 'bg-cyan/15 border-cyan/40 text-cyan glow-cyan'
                : 'border-cyan/10 text-muted-foreground hover:text-foreground hover:border-cyan/30',
            )}
            aria-label="Toggle alphabetical sorting"
          >
            <ArrowDownAZ className="h-3.5 w-3.5" />
            A-Z
          </button>
          <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
            Showing <span className="text-cyan font-medium">{resultCount}</span> of {totalCount} terms
          </span>
        </div>
      </div>
    </motion.div>
  )
}

// ============================================================================
// Section 3a: Term Card (Grid view)
// ============================================================================

interface TermCardProps {
  term: GlossaryTerm
  onSelect: (id: string) => void
}

function TermCard({ term, onSelect }: TermCardProps) {
  const meta = CATEGORY_LOOKUP[term.category]
  const diff = DIFFICULTY_META[term.difficulty]
  const Icon = meta.icon

  const handleActivate = useCallback(() => {
    onSelect(term.id)
  }, [onSelect, term.id])

  return (
    <motion.article
      variants={cardStaggerItem}
      className={cn(
        'group relative rounded-xl p-5 glass card-accent card-lift card-shine border bg-card/40 cursor-pointer',
        'focus-glow',
      )}
      style={{ borderLeft: `3px solid ${meta.hex}` }}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleActivate()
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open definition for ${term.term}`}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0 border',
              meta.bgClass,
              meta.borderClass,
            )}
          >
            <Icon className={cn('h-4 w-4', meta.textClass)} />
          </div>
          <h3 className="text-lg font-semibold text-foreground group-hover:text-cyan transition-colors truncate">
            {term.term}
          </h3>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border whitespace-nowrap',
            diff.className,
          )}
        >
          <span className={cn('inline-block h-1.5 w-1.5 rounded-full', diff.dot)} />
          {term.difficulty}
        </span>
      </div>

      {term.aliases && term.aliases.length > 0 && (
        <p className="text-xs text-muted-foreground mb-2 truncate">
          <span className="opacity-70">Also: </span>
          {term.aliases.join(', ')}
        </p>
      )}

      <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{term.definition}</p>

      <div className="flex items-center justify-between">
        <span
          className={cn(
            'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider border',
            meta.bgClass,
            meta.borderClass,
            meta.textClass,
          )}
        >
          <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.hex }} />
          {meta.label}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan group-hover:gap-2 transition-all">
          Learn more
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </motion.article>
  )
}

// ============================================================================
// Section 3b: Terms Grid
// ============================================================================

interface TermsGridProps {
  terms: GlossaryTerm[]
  onSelect: (id: string) => void
}

function TermsGrid({ terms, onSelect }: TermsGridProps) {
  if (terms.length === 0) {
    return (
      <div className="rounded-xl glass border border-cyan/10 p-10 text-center">
        <Search className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No terms found</h3>
        <p className="text-sm text-muted-foreground">
          Try adjusting your search query or filters to find what you&apos;re looking for.
        </p>
      </div>
    )
  }

  return (
    <motion.div
      variants={cardStaggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 lg:grid-cols-2 gap-4"
    >
      {terms.map((term) => (
        <TermCard key={term.id} term={term} onSelect={onSelect} />
      ))}
    </motion.div>
  )
}

// ============================================================================
// Section 3c: Alphabetical Index View
// ============================================================================

interface AlphabeticalIndexProps {
  terms: GlossaryTerm[]
  onSelect: (id: string) => void
}

function AlphabeticalIndex({ terms, onSelect }: AlphabeticalIndexProps) {
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({})

  // Group terms by first letter
  const grouped = useMemo(() => {
    const map: Record<string, GlossaryTerm[]> = {}
    terms.forEach((t) => {
      const letter = t.term[0].toUpperCase()
      if (!ALPHABET.includes(letter)) return
      if (!map[letter]) map[letter] = []
      map[letter].push(t)
    })
    ALPHABET.forEach((l) => {
      if (map[l]) {
        map[l].sort((a, b) => a.term.localeCompare(b.term))
      }
    })
    return map
  }, [terms])

  const activeLetters = useMemo(() => ALPHABET.filter((l) => grouped[l]?.length), [grouped])

  const handleLetterClick = useCallback((letter: string) => {
    const el = sectionRefs.current[letter]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  if (terms.length === 0) {
    return (
      <div className="rounded-xl glass border border-cyan/10 p-10 text-center">
        <Search className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No terms found</h3>
        <p className="text-sm text-muted-foreground">
          Try adjusting your search query or filters to find what you&apos;re looking for.
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* A-Z strip */}
      <nav aria-label="Alphabetical index" className="sticky top-[260px] z-20 mb-4">
        <div className="flex flex-wrap gap-1 glass-strong rounded-lg p-2 border border-cyan/15">
          {ALPHABET.map((letter) => {
            const hasTerms = !!grouped[letter]?.length
            return (
              <button
                key={letter}
                type="button"
                onClick={() => handleLetterClick(letter)}
                disabled={!hasTerms}
                aria-label={`Jump to letter ${letter}${hasTerms ? '' : ' (no terms)'}`}
                className={cn(
                  'h-7 w-7 inline-flex items-center justify-center rounded text-xs font-mono font-semibold transition-all focus-glow',
                  hasTerms
                    ? 'text-cyan hover:bg-cyan/15 hover:text-cyan cursor-pointer'
                    : 'text-muted-foreground/40 cursor-not-allowed',
                )}
              >
                {letter}
              </button>
            )
          })}
        </div>
      </nav>

      {/* Letter groups */}
      <div className="flex flex-col gap-6">
        {activeLetters.map((letter) => (
          <section
            key={letter}
            ref={(el) => {
              sectionRefs.current[letter] = el
            }}
            className="scroll-mt-32"
            aria-label={`Terms starting with letter ${letter}`}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan/10 border border-cyan/30 text-cyan font-mono font-bold text-lg">
                {letter}
              </span>
              <Separator className="flex-1 bg-cyan/10" />
              <span className="text-xs text-muted-foreground tabular-nums">
                {grouped[letter].length} {grouped[letter].length === 1 ? 'term' : 'terms'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {grouped[letter].map((term) => {
                const meta = CATEGORY_LOOKUP[term.category]
                return (
                  <button
                    key={term.id}
                    type="button"
                    onClick={() => onSelect(term.id)}
                    className="group text-left rounded-lg p-3 glass card-lift hover-scale-105 border border-cyan/10 focus-glow"
                    aria-label={`Open definition for ${term.term}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="inline-block h-2 w-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: meta.hex }}
                      />
                      <h3 className="text-sm font-semibold text-foreground group-hover:text-cyan transition-colors truncate">
                        {term.term}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {term.definition}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span
                        className={cn(
                          'text-[10px] uppercase tracking-wider',
                          meta.textClass,
                        )}
                      >
                        {meta.label}
                      </span>
                      <ChevronRight className="h-3 w-3 text-muted-foreground group-hover:text-cyan group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

// ============================================================================
// Section 4: Term Detail Dialog
// ============================================================================

interface TermDetailDialogProps {
  term: GlossaryTerm | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectRelated: (id: string) => void
}

function TermDetailDialog({ term, open, onOpenChange, onSelectRelated }: TermDetailDialogProps) {
  // Feedback state is local to this dialog instance. The parent remounts this
  // component via the `key={selectedTermId}` prop whenever the selected term
  // changes, so this state automatically resets per-term without an effect.
  const [feedback, setFeedback] = useState<'yes' | 'no' | null>(null)

  if (!term) return null

  const meta = CATEGORY_LOOKUP[term.category]
  const diff = DIFFICULTY_META[term.difficulty]
  const Icon = meta.icon
  const detailedParagraphs = term.detailed.split('\n\n')

  const handleRelatedClick = (relatedId: string) => {
    onSelectRelated(relatedId)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-strong border-cyan/20 max-w-2xl max-h-[85vh] overflow-y-auto scrollbar-thin">
        <DialogHeader>
          <div className="flex items-start gap-3 pr-8">
            <div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-xl border flex-shrink-0',
                meta.bgClass,
                meta.borderClass,
              )}
            >
              <Icon className={cn('h-6 w-6', meta.textClass)} />
            </div>
            <div className="min-w-0">
              <DialogTitle asChild>
                <h2 className="text-2xl font-bold tracking-tight text-foreground leading-tight">
                  {term.term}
                </h2>
              </DialogTitle>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider border',
                    meta.bgClass,
                    meta.borderClass,
                    meta.textClass,
                  )}
                >
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: meta.hex }}
                  />
                  {meta.label}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border',
                    diff.className,
                  )}
                >
                  <span className={cn('inline-block h-1.5 w-1.5 rounded-full', diff.dot)} />
                  {term.difficulty}
                </span>
              </div>
            </div>
          </div>
        </DialogHeader>

        {term.aliases && term.aliases.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Aliases:</span>
            {term.aliases.map((alias) => (
              <span
                key={alias}
                className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-cyan/5 border border-cyan/15 text-cyan"
              >
                {alias}
              </span>
            ))}
          </div>
        )}

        <DialogDescription asChild>
          <p className="text-base text-foreground/90 leading-relaxed font-medium border-l-2 border-cyan/40 pl-3">
            {term.definition}
          </p>
        </DialogDescription>

        <Separator className="bg-cyan/10" />

        {/* Detailed explanation */}
        <div>
          <h3 className="text-sm font-semibold text-cyan uppercase tracking-wider mb-3 flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Detailed Explanation
          </h3>
          <div className="flex flex-col gap-3">
            {detailedParagraphs.map((paragraph, idx) => (
              <p key={idx} className="text-sm text-muted-foreground leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Example */}
        {term.example && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
            <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              Real-World Example
            </h3>
            <p className="text-sm text-foreground/90 leading-relaxed">{term.example}</p>
          </div>
        )}

        {/* Related terms */}
        {term.relatedTerms && term.relatedTerms.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-cyan uppercase tracking-wider mb-3 flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Related Terms
            </h3>
            <div className="flex flex-wrap gap-2">
              {term.relatedTerms.map((relatedId) => {
                const related = getTermById(relatedId)
                if (!related) return null
                const rMeta = CATEGORY_LOOKUP[related.category]
                return (
                  <button
                    key={relatedId}
                    type="button"
                    onClick={() => handleRelatedClick(relatedId)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all hover:scale-105 focus-glow"
                    style={{ borderColor: rMeta.hex, color: rMeta.hex }}
                    aria-label={`View related term: ${related.term}`}
                  >
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: rMeta.hex }}
                    />
                    {related.term}
                    <ChevronRight className="h-3 w-3" />
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <Separator className="bg-cyan/10" />

        {/* Feedback */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">Was this helpful?</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFeedback('yes')}
              aria-pressed={feedback === 'yes'}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all focus-glow',
                feedback === 'yes'
                  ? 'border-green-500/50 bg-green-500/15 text-green-400'
                  : 'border-cyan/10 text-muted-foreground hover:text-foreground hover:border-cyan/30',
              )}
              aria-label="Mark as helpful"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              Yes
            </button>
            <button
              type="button"
              onClick={() => setFeedback('no')}
              aria-pressed={feedback === 'no'}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all focus-glow',
                feedback === 'no'
                  ? 'border-red-500/50 bg-red-500/15 text-red-400'
                  : 'border-cyan/10 text-muted-foreground hover:text-foreground hover:border-cyan/30',
              )}
              aria-label="Mark as not helpful"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
              No
            </button>
            {feedback && (
              <span className="text-xs text-muted-foreground animate-bounce-in">Thanks for your feedback!</span>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================================
// Section 7: Footer CTA
// ============================================================================

function FooterCTA() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)

  return (
    <motion.section variants={itemVariants} aria-label="Call to action">
      <Card className="glass-strong border-cyan/20 card-accent overflow-hidden relative">
        <div className="absolute inset-0 bg-radial-cyan opacity-50 pointer-events-none" />
        <CardContent className="relative p-6 sm:p-8 text-center">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-cyan/10 border border-cyan/30 glow-cyan mb-4">
            <GraduationCap className="h-7 w-7 text-cyan" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
            Ready to test your knowledge?
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto mb-6">
            Take a cybersecurity quiz to see how well you understand these concepts, or dive deeper into the Learning Hub for structured courses.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              onClick={() => setCurrentPage('quiz')}
              className="bg-gradient-to-r from-cyan to-cyber-teal text-slate-950 font-semibold hover:shadow-lg hover:shadow-cyan/20"
            >
              Take a Quiz
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              onClick={() => setCurrentPage('learn')}
              className="border-cyan/30 text-cyan hover:bg-cyan/10 hover:text-cyan"
            >
              <BookOpen className="h-4 w-4" />
              Explore Learning Hub
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  )
}

// ============================================================================
// Main Component
// ============================================================================

export default function GlossaryPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All')
  const [azSort, setAzSort] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const selectedTerm = selectedTermId ? getTermById(selectedTermId) ?? null : null

  // Apply filters + search
  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase()
    let result = GLOSSARY_TERMS.filter((t) => {
      if (category !== 'All' && t.category !== category) return false
      if (difficulty !== 'All' && t.difficulty !== difficulty) return false
      if (q) {
        const haystack = [
          t.term,
          t.definition,
          t.detailed,
          t.category,
          ...(t.aliases ?? []),
        ].join(' ').toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })

    if (azSort) {
      result = [...result].sort((a, b) => a.term.localeCompare(b.term))
    }

    return result
  }, [query, category, difficulty, azSort])

  const handleSelectTerm = useCallback((id: string) => {
    setSelectedTermId(id)
    setDialogOpen(true)
  }, [])

  const handleRelatedSelect = useCallback((id: string) => {
    setSelectedTermId(id)
    // keep dialog open; the content swaps in
  }, [])

  const handleBrowseCategory = useCallback((c: GlossaryCategory) => {
    setCategory(c)
    setViewMode('grid')
    // Scroll the user to the search bar so they see the applied filter
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 320, behavior: 'smooth' })
    }
  }, [])

  const handleDialogChange = useCallback((open: boolean) => {
    setDialogOpen(open)
    if (!open) {
      window.setTimeout(() => setSelectedTermId(null), 200)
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
          {/* Section 1: Header */}
          <PageHeader />

          {/* Section 5: Category Overview (intentionally before search) */}
          <CategoryOverview onBrowse={handleBrowseCategory} />

          {/* Section 6: Popular Terms */}
          <PopularTermsStrip onSelect={handleSelectTerm} />

          {/* Section 2: Search & Filter Bar (sticky) */}
          <SearchFilterBar
            query={query}
            onQueryChange={setQuery}
            category={category}
            onCategoryChange={setCategory}
            difficulty={difficulty}
            onDifficultyChange={setDifficulty}
            azSort={azSort}
            onAzSortToggle={() => setAzSort((s) => !s)}
            resultCount={filteredTerms.length}
            totalCount={GLOSSARY_TERMS.length}
          />

          {/* Section 3: Terms Display (Grid or Alphabetical Index) */}
          <motion.section variants={itemVariants} aria-label="Glossary terms">
            {/* Section header with view toggle */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                  <BookOpen className="h-6 w-6 text-cyan" />
                  {viewMode === 'grid' ? 'All Terms' : 'Alphabetical Index'}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {viewMode === 'grid'
                    ? 'Browse all glossary terms as cards.'
                    : 'Jump to a letter to find terms grouped alphabetically.'}
                </p>
              </div>
              <div
                role="group"
                aria-label="View mode toggle"
                className="inline-flex items-center gap-1 p-1 rounded-lg glass border border-cyan/10"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  aria-label="Grid view"
                  className={cn(
                    'inline-flex items-center justify-center h-8 w-8 rounded-md transition-all focus-glow',
                    viewMode === 'grid'
                      ? 'bg-cyan/15 text-cyan'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('index')}
                  aria-pressed={viewMode === 'index'}
                  aria-label="Alphabetical index view"
                  className={cn(
                    'inline-flex items-center justify-center h-8 w-8 rounded-md transition-all focus-glow',
                    viewMode === 'index'
                      ? 'bg-cyan/15 text-cyan'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

            {viewMode === 'grid' ? (
              <TermsGrid terms={filteredTerms} onSelect={handleSelectTerm} />
            ) : (
              <AlphabeticalIndex terms={filteredTerms} onSelect={handleSelectTerm} />
            )}
          </motion.section>

          {/* Section 7: Footer CTA */}
          <FooterCTA />
        </motion.div>
      </div>

      {/* Section 4: Term Detail Dialog (remounts per term via key → resets local state) */}
      <TermDetailDialog
        key={selectedTermId ?? 'none'}
        term={selectedTerm}
        open={dialogOpen}
        onOpenChange={handleDialogChange}
        onSelectRelated={handleRelatedSelect}
      />
    </div>
  )
}
