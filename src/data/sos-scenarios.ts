/**
 * Cyber SOS — incident recovery scenario content.
 *
 * ── Content safety rules (enforced here by convention) ────────────────────
 *   • Steps NEVER ask the user to share, enter, or read out passwords, OTPs,
 *     banking PINs, CVV, or any other secret. Where a password change is
 *     advised, it is always "from a safe device" and never "tell us X".
 *   • Steps NEVER promise that completing the checklist fully recovers the
 *     account or device. Every scenario carries explicit completion notes
 *     and warnings stating residual risk.
 *   • Resources are official (government / vendor) links only. India-focused
 *     where relevant: cybercrime.gov.in, helpline 1930, CERT-In, CEIR,
 *     Sancharsaathi, RBI ombudsman.
 *
 * Scenario ids are stable strings — they are the `scenario_id` column value
 * persisted in the `sos_progress` table and localStorage. Never rename one
 * without a migration; step ids follow the same rule.
 */

import type { SosScenario } from '@/lib/sos/types'

// Official Indian reporting resources reused across scenarios.
const RESOURCES = {
  cybercrimePortal: {
    label: 'National Cyber Crime Reporting Portal',
    description: 'File a cybercrime complaint online (works for fraud, hacking, malware). Keep the acknowledgement number for follow-up.',
    action: 'Visit cybercrime.gov.in',
    url: 'https://www.cybercrime.gov.in/',
  },
  helpline1930: {
    label: 'Cyber Fraud Helpline 1930',
    description: 'Call 1930 within the golden hour to freeze fraudulent transactions across banks/UPI. Available 24×7, multiple languages.',
    action: 'Call 1930',
  },
  certIn: {
    label: 'CERT-In (Indian Computer Emergency Response Team)',
    description: 'India\'s national incident-response agency. Report significant incidents and find security advisories.',
    action: 'Visit cert-in.org.in',
    url: 'https://www.cert-in.org.in/',
  },
  chakshu: {
    label: 'Chakshu — Sanchar Saathi',
    description: 'Report fraudulent calls, SMS, and WhatsApp messages received on Indian numbers. Helps block the sender for everyone.',
    action: 'Visit sancharsaathi.gov.in',
    url: 'https://sancharsaathi.gov.in/',
  },
  ceir: {
    label: 'CEIR — Block Stolen/Lost Phone',
    description: 'Block a lost or stolen device\'s IMEI across Indian carriers so it cannot be used on any network.',
    action: 'Visit ceir.gov.in',
    url: 'https://www.ceir.gov.in/',
  },
  rbiOmbudsman: {
    label: 'RBI Integrated Ombudsman',
    description: 'If your bank does not resolve a fraud complaint within 30 days (or rejects it), escalate to the RBI Ombudsman free of charge.',
    action: 'Visit cms.rbi.org.in',
    url: 'https://cms.rbi.org.in/',
  },
} as const

export const SOS_SCENARIOS: SosScenario[] = [
  // ── 1. Shared OTP or password ────────────────────────────────────────────
  {
    id: 'otp-shared',
    title: 'Shared OTP or Password',
    tagline: 'You gave a code/password to someone — or typed it on a fake page',
    description:
      'A caller, chat, or website tricked you into sharing an OTP, password, or PIN. Attackers move fast once they have a code — act in the next few minutes.',
    severity: 'critical',
    timeCritical: 'Act within minutes',
    steps: [
      {
        id: 'otp-1',
        title: 'Stop all contact with the requester',
        detail:
          'End the call/chat. Do NOT share any further codes, even if they call back claiming to be your bank, a delivery service, or the police. Real institutions NEVER ask for OTPs.',
        urgent: true,
      },
      {
        id: 'otp-2',
        title: 'Call 1930 immediately if money or a payment app is involved',
        detail:
          'The 1930 helpline can freeze the fraudulent transaction chain while the money is still moving. Note the time, amount, and the number/app used.',
        urgent: true,
        link: { label: 'Also file on cybercrime.gov.in', url: 'https://www.cybercrime.gov.in/' },
      },
      {
        id: 'otp-3',
        title: 'Change the affected password from a safe device',
        detail:
          'Open the service\'s official app or type its known address yourself — never a link from the call/chat. Choose a new, unique password you have never used anywhere else.',
        urgent: true,
      },
      {
        id: 'otp-4',
        title: 'Sign out all other sessions',
        detail:
          'In the account\'s security settings, use "Sign out of all devices / sessions". This kicks out anyone already logged in with the stolen password.',
      },
      {
        id: 'otp-5',
        title: 'Turn on two-factor authentication (app-based)',
        detail:
          'Prefer an authenticator app or passkey over SMS where possible. This blocks logins even if the password leaks again. Avoid approving push prompts you did not initiate.',
      },
      {
        id: 'otp-6',
        title: 'Check recent activity and transactions',
        detail:
          'Review login history, linked devices, payment apps, and bank/UPI statements for anything you did not do. Report unknown transactions to your bank right away.',
      },
      {
        id: 'otp-7',
        title: 'Warn your contacts if messages were sent from your account',
        detail:
          'If the attacker used your WhatsApp/SMS/email to reach others, tell them to ignore requests for money or codes coming from you.',
      },
      {
        id: 'otp-8',
        title: 'Report the scam number/Chat',
        detail:
          'Report the caller/Chat on Chakshu (Sanchar Saathi) and on the platform (Truecaller, WhatsApp) so others get warned.',
        link: { label: 'Chakshu — Sanchar Saathi', url: 'https://sancharsaathi.gov.in/' },
      },
    ],
    resources: [RESOURCES.helpline1930, RESOURCES.cybercrimePortal, RESOURCES.chakshu],
    warnings: [
      'Changing the password does NOT undo a transaction that already went through — call 1930 and your bank immediately.',
      'Never re-enter an OTP to "reverse" a fraud. That is the second stage of the scam.',
      'Completing this checklist reduces risk but cannot guarantee the attacker never had access — keep monitoring the account.',
    ],
    completionNote:
      'You have completed the immediate-response checklist. Keep monitoring statements and logins for at least 30 days, and consider re-running this if anything looks off.',
  },

  // ── 2. Financial fraud / money lost ──────────────────────────────────────
  {
    id: 'financial-fraud',
    title: 'Financial Fraud or Money Lost',
    tagline: 'Unauthorized transaction, UPI fraud, or a scam payment',
    description:
      'Money left your account without your consent — via UPI, card, net-banking, or a scam. The first hour ("golden hour") decides how much can be frozen and recovered.',
    severity: 'critical',
    timeCritical: 'Golden hour — call 1930 now',
    steps: [
      {
        id: 'fin-1',
        title: 'Call 1930 within the golden hour',
        detail:
          'Dial 1930 immediately. Give the transaction ID (UTR), amount, time, and the payee account/UPI handle. The system can freeze the money in the receiving account.',
        urgent: true,
      },
      {
        id: 'fin-2',
        title: 'Notify your bank through official channels',
        detail:
          'Use the number printed on your card or the official app — never a number from a SMS/email about the fraud. Ask for a written acknowledgment of your complaint.',
        urgent: true,
      },
      {
        id: 'fin-3',
        title: 'File a complaint on cybercrime.gov.in',
        detail:
          'Register the FIR-equivalent complaint online. Save the acknowledgement number — banks and the ombudsman will ask for it.',
        urgent: true,
        link: { label: 'cybercrime.gov.in', url: 'https://www.cybercrime.gov.in/' },
      },
      {
        id: 'fin-4',
        title: 'Freeze or block the compromised instrument',
        detail:
          'Block the card/UPI ID/net-banking access in your banking app, or ask the bank to freeze the account temporarily. Change the net-banking password from a safe device.',
      },
      {
        id: 'fin-5',
        title: 'Preserve the evidence',
        detail:
          'Screenshot the transaction, SMS, chat, and the fraudster\'s number/UPI ID. Do not delete the Chat — you may need it for the bank, police, and ombudsman.',
      },
      {
        id: 'fin-6',
        title: 'Check for linked compromises',
        detail:
          'If you typed card details or net-banking credentials on a suspicious site, treat every account that shares that password as compromised and change those passwords too.',
      },
      {
        id: 'fin-7',
        title: 'Follow up in writing with the bank',
        detail:
          'Banks must respond to fraud disputes within a set timeline. If unresolved in 30 days (or rejected), escalate free of charge to the RBI Ombudsman.',
        link: { label: 'RBI Ombudsman', url: 'https://cms.rbi.org.in/' },
      },
      {
        id: 'fin-8',
        title: 'Report the fraudster\'s contact details',
        detail:
          'Submit the phone number, UPI handle, and account details on Chakshu / Sanchar Saathi so the mule account gets flagged.',
        link: { label: 'Sanchar Saathi', url: 'https://sancharsaathi.gov.in/' },
      },
    ],
    resources: [RESOURCES.helpline1930, RESOURCES.cybercrimePortal, RESOURCES.rbiOmbudsman, RESOURCES.chakshu],
    warnings: [
      'No legitimate bank, RBI, or police official will EVER ask for your OTP, PIN, or a "verification payment" to reverse fraud. Anyone who does is a scammer.',
      'Recovery is not guaranteed — freezing depends on how fast the money trail is reported. This is why the golden hour matters.',
      'Completing this checklist is not a guarantee of reimbursement — outcomes depend on your bank\'s investigation and timelines.',
    ],
    completionNote:
      'Immediate steps done. Track your complaint with the acknowledgement number, follow up with the bank in writing, and escalate to the RBI Ombudsman if it stalls.',
  },

  // ── 3. Suspicious link clicked ───────────────────────────────────────────
  {
    id: 'link-clicked',
    title: 'Suspicious Link Clicked',
    tagline: 'You opened a phishing link — nothing entered yet, or you are unsure',
    description:
      'You tapped a link from a message or email and something felt wrong. Risk depends on what happened next: just opened, credentials entered, or a file downloaded.',
    severity: 'high',
    timeCritical: 'Minutes matter',
    steps: [
      {
        id: 'lnk-1',
        title: 'Disconnect if you downloaded and ran a file',
        detail:
          'If you downloaded AND opened an attachment/Installer, turn off Wi-Fi/mobile data until you have run a malware scan (see the "Malware" scenario). A plain visited website cannot infect your phone by itself.',
        urgent: true,
      },
      {
        id: 'lnk-2',
        title: 'Did you type a password? Change it now from a different device',
        detail:
          'If you entered credentials on the linked page, change that password immediately from a device you trust, and sign out all sessions in the account settings.',
        urgent: true,
      },
      {
        id: 'lnk-3',
        title: 'Did you enter card/bank details? Call 1930',
        detail:
          'If payment data or net-banking credentials were entered, call 1930 and your bank now — freezing works best in the first hour.',
        urgent: true,
      },
      {
        id: 'lnk-4',
        title: 'Check the URL you actually landed on',
        detail:
          'Look at the address bar: misspelled brands, odd domains (.xyz/.top), or long redirect chains are phishing markers. You can paste the URL into the Phishing Detector tool on this site for a heuristic + Safe Browsing check.',
      },
      {
        id: 'lnk-5',
        title: 'Run a malware scan on the device',
        detail:
          'Use your device\'s built-in protection (Google Play Protect on Android, safety check on iPhone/Windows Defender/Mac XProtect) or a reputable scanner. Do not install random "cleaner" apps pushed by the site.',
      },
      {
        id: 'lnk-6',
        title: 'Report and delete the message',
        detail:
          'Report the Chat as phishing in the app (WhatsApp/Email/Gmail "Report phishing"), then submit it on Chakshu. Do not forward it to others.',
        link: { label: 'Chakshu — Sanchar Saathi', url: 'https://sancharsaathi.gov.in/' },
      },
      {
        id: 'lnk-7',
        title: 'Watch for follow-up scams for a few weeks',
        detail:
          'Fraudsters who harvested your data often follow up with "bank security calls". Expect them; verify every request independently.',
      },
    ],
    resources: [RESOURCES.helpline1930, RESOURCES.cybercrimePortal, RESOURCES.chakshu],
    warnings: [
      'Simply opening most links does not hack your phone — the danger is what you typed or installed afterwards. Focus on credentials and downloads.',
      'Never install any app, "security patch", or screen-sharing tool (AnyDesk, TeamViewer) that a caller asks you to open.',
      'A clean scan does not guarantee nothing happened — keep watching accounts for unusual logins.',
    ],
    completionNote:
      'Checklist complete. Stay alert for follow-up calls claiming to be your bank — that is the most common second wave after a clicked link.',
  },

  // ── 4. Suspicious APK / app installed ────────────────────────────────────
  {
    id: 'apk-installed',
    title: 'Suspicious App / APK Installed',
    tagline: 'You installed an app outside the official store, or one that misbehaves',
    description:
      'A sideloaded APK, a fake "bank update", or a screen-sharing app (AnyDesk/TeamViewer style) was installed on your phone. These can read SMS/OTP and control your screen.',
    severity: 'critical',
    timeCritical: 'Isolate the device now',
    steps: [
      {
        id: 'apk-1',
        title: 'Put the phone in airplane mode',
        detail:
          'This cuts the app\'s ability to receive commands or read incoming OTP SMS while you work. Use another device for the remaining steps where possible.',
        urgent: true,
      },
      {
        id: 'apk-2',
        title: 'Do not open banking or payment apps on this device',
        detail:
          'Until the app is removed and the phone is verified clean, use a different device (or a computer) for banking. Assume SMS OTPs on this phone can be read.',
        urgent: true,
      },
      {
        id: 'apk-3',
        title: 'Revoke the app\'s permissions before removing it',
        detail:
          'Settings → Apps → [the app] → Permissions → remove everything (especially SMS, Accessibility, Notifications, Device admin). Also remove it from Device admin apps.',
      },
      {
        id: 'apk-4',
        title: 'Uninstall the app',
        detail:
          'If uninstall is greyed out, first remove it from Device admin / Accessibility services. On iPhone delete any configuration profiles you did not add (Settings → General → VPN & Device Management).',
      },
      {
        id: 'apk-5',
        title: 'Change critical passwords from a DIFFERENT device',
        detail:
          'Bank, email, and UPI-linked email first. Email is the master key — with it an attacker can reset everything else.',
        urgent: true,
      },
      {
        id: 'apk-6',
        title: 'Call 1930 if any money moved or OTPs were read',
        detail:
          'Screen-sharing and SMS-reader apps are used for UPI fraud. Report immediately and tell the bank the device was compromised.',
      },
      {
        id: 'apk-7',
        title: 'Run Play Protect / a full device scan',
        detail:
          'Google Play Protect → Scan. Consider a factory reset if the device still misbehaves — back up photos/contacts first, but NOT app data or backups made while infected.',
        link: { label: 'CERT-In guidance', url: 'https://www.cert-in.org.in/' },
      },
      {
        id: 'apk-8',
        title: 'Report the source of the APK',
        detail:
          'Report the Chat/website that distributed the app on Chakshu and to the platform so others are protected.',
        link: { label: 'Chakshu — Sanchar Saathi', url: 'https://sancharsaathi.gov.in/' },
      },
    ],
    resources: [RESOURCES.helpline1930, RESOURCES.cybercrimePortal, RESOURCES.certIn, RESOURCES.chakshu],
    warnings: [
      'If the app had Accessibility or Device-admin rights, treat every password typed on that device as compromised.',
      'A factory reset is the only way to be certain on Android — but restore only personal files, never the infected app or its backups.',
      'Never let a remote "support agent" guide you to install anything — that IS the scam.',
    ],
    completionNote:
      'Device triage complete. Watch bank/UPI activity closely for 30 days and re-run the "Financial Fraud" scenario if anything unauthorized appears.',
  },

  // ── 5. Hacked social media account ───────────────────────────────────────
  {
    id: 'social-hacked',
    title: 'Social Media Account Hacked',
    tagline: 'Locked out, or messages/posts you did not send',
    description:
      'Your Instagram/Facebook/WhatsApp/X account was taken over — password changed, unknown logins, or scam messages sent to your contacts. Recovery is a race against the attacker changing recovery info.',
    severity: 'high',
    timeCritical: 'Before recovery info is changed',
    steps: [
      {
        id: 'soc-1',
        title: 'Use the platform\'s official account-recovery flow',
        detail:
          'Go to the login page → "Forgot password" → follow identity verification. For Instagram/Facebook use the "Get help logging in" flow; for WhatsApp use in-app "Log out of all computers" via your phone.',
        urgent: true,
      },
      {
        id: 'soc-2',
        title: 'Check if your EMAIL was the entry point',
        detail:
          'If your mail account shares a password, secure the email FIRST — it controls password resets for everything else. Change it from a safe device and sign out all sessions.',
        urgent: true,
      },
      {
        id: 'soc-3',
        title: 'Remove attacker-controlled recovery info once back in',
        detail:
          'In account settings, check email/phone/linked accounts. Remove anything you did not add, then change the password again.',
      },
      {
        id: 'soc-4',
        title: 'Sign out all sessions and revoke third-party app access',
        detail:
          'Security settings → "Where you\'re logged in" → log out unknown devices. Remove suspicious connected apps (they keep access even after a password change).',
      },
      {
        id: 'soc-5',
        title: 'Turn on two-factor authentication',
        detail:
          'Use an authenticator app or passkey — not SMS alone (SIM-swap risk). Save backup codes offline.',
      },
      {
        id: 'soc-6',
        title: 'Warn your contacts about scam messages',
        detail:
          'Post on another channel / tell close contacts: messages asking for money, codes, or "urgent help" were not from you.',
      },
      {
        id: 'soc-7',
        title: 'Report impersonation and scam messages',
        detail:
          'If the attacker is messaging people as you, report the account via the platform\'s "impersonation" flow and submit the details on Chakshu.',
        link: { label: 'Chakshu — Sanchar Saathi', url: 'https://sancharsaathi.gov.in/' },
      },
      {
        id: 'soc-8',
        title: 'If recovery fails, use the platform\'s hacked-account form',
        detail:
          'Meta has a dedicated www.facebook.com/hacked flow; X/Google have their own. A government-issued ID may be requested for verification — that is official platform flow, not a chat request.',
        link: { label: 'Facebook hacked flow', url: 'https://www.facebook.com/hacked' },
      },
    ],
    resources: [RESOURCES.cybercrimePortal, RESOURCES.chakshu, RESOURCES.certIn],
    warnings: [
      'Nobody can "recover" your account for a fee. Any service or person offering paid Instagram/Facebook recovery is a scam.',
      'Completing recovery does not erase what the attacker did while inside — review sent messages and connected apps.',
      'If the attacker enabled 2FA on their own device, platform identity verification is your path — be patient, it can take days.',
    ],
    completionNote:
      'Checklist complete. Keep 2FA on, re-check recovery info weekly for a while, and remind contacts to ignore money requests "from you".',
  },

  // ── 6. Suspected malware infection ───────────────────────────────────────
  {
    id: 'malware-infection',
    title: 'Suspected Malware Infection',
    tagline: 'Pop-ups, slowdowns, unknown apps, or ransom messages',
    description:
      'Your computer or phone shows signs of infection — unknown programs, browser redirects, disabled antivirus, or a ransom note. Isolate first, clean second, recover third.',
    severity: 'high',
    timeCritical: 'Isolate before cleaning',
    steps: [
      {
        id: 'mal-1',
        title: 'Disconnect the device from the network',
        detail:
          'Unplug the ethernet cable / turn off Wi-Fi and Bluetooth. This stops data theft and ransomware spreading to shared drives and other devices.',
        urgent: true,
      },
      {
        id: 'mal-2',
        title: 'Do NOT pay a ransom and do NOT call the number on screen',
        detail:
          'Paying funds crime and rarely restores data. Fake "Microsoft support" pop-up numbers are scammers. If files are encrypted, incident responders (CERT-In / professionals) are the right channel.',
        urgent: true,
        link: { label: 'CERT-In', url: 'https://www.cert-in.org.in/' },
      },
      {
        id: 'mal-3',
        title: 'Assume credentials typed on it are stolen',
        detail:
          'From a DIFFERENT device, change passwords for email, banking, and work accounts — starting with whatever was used on the infected machine.',
        urgent: true,
      },
      {
        id: 'mal-4',
        title: 'Boot to safe mode and run full scans',
        detail:
          'Windows: Safe Mode + Windows Defender full/offline scan + a second-opinion scanner. Mac: run a reputable on-demand scanner. Phone: Play Protect scan; if it persists, back up files and factory reset.',
      },
      {
        id: 'mal-5',
        title: 'Remove unknown programs and browser extensions',
        detail:
          'Uninstall apps you do not recognize, reset the browser (homepage, search engine, extensions), and clear cached data.',
      },
      {
        id: 'mal-6',
        title: 'Update everything before reconnecting',
        detail:
          'Install OS, browser, and app updates — most infections exploit known, already-patched holes. Only reconnect after updates and scans are clean.',
      },
      {
        id: 'mal-7',
        title: 'Check bank and payment activity',
        detail:
          'Review statements for unauthorized transactions. If found, follow the "Financial Fraud" scenario — 1930 first.',
      },
      {
        id: 'mal-8',
        title: 'Report significant infections',
        detail:
          'Ransomware, or malware hitting work systems, should be reported on cybercrime.gov.in and to CERT-In. Include screenshots and any ransom note (do not delete evidence).',
        link: { label: 'File on cybercrime.gov.in', url: 'https://www.cybercrime.gov.in/' },
      },
    ],
    resources: [RESOURCES.certIn, RESOURCES.cybercrimePortal, RESOURCES.helpline1930],
    warnings: [
      'A clean scan does not prove the device is safe — sophisticated malware hides. When in doubt, back up files and reinstall the OS.',
      'Restoring from a backup made WHILE infected re-infects the device. Use the oldest known-clean backup.',
      'Completing cleanup does not guarantee stolen data was not already uploaded — rotate passwords and monitor accounts.',
    ],
    completionNote:
      'Triage complete. Keep watching for re-infection signs for a few weeks, and keep automatic updates ON — that is the best long-term defense.',
  },
]

/** All valid scenario ids — used for server-side request validation. */
export const SOS_SCENARIO_IDS: ReadonlySet<string> = new Set(
  SOS_SCENARIOS.map((s) => s.id)
)

/** Find a scenario by id (type-safe lookup for the page). */
export function getSosScenario(id: string): SosScenario | undefined {
  return SOS_SCENARIOS.find((s) => s.id === id)
}
