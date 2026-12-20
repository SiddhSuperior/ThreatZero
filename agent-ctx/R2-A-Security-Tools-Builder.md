# Task ID: R2-A — Security Tools Builder

**Agent:** Security Tools Builder
**Task:** Build a brand-new self-contained "Security Tools" page (`/components/pages/security-tools-page.tsx`) for the ThreatZero SPA, with 4 client-side mock cybersecurity tools, plus wiring the new `'tools'` page ID into the app.

## Work Log

### 1. Wiring the new `'tools'` page ID into the SPA
- **`src/store/app-store.ts`** — extended the `PageId` union type with `'tools'`.
- **`src/app/page.tsx`** — imported `SecurityToolsPage` (default export) and registered it under the `tools` key in the `pages` map of `PageRenderer`.
- **`src/components/navbar.tsx`** — added a new `{ id: 'tools', label: 'Security Tools' }` entry to `navLinks` so the page is reachable from both the desktop nav and the mobile Sheet.

### 2. Created `src/components/pages/security-tools-page.tsx` (1477 lines)
A single-file React component (default export `SecurityToolsPage`) containing:

**Shared infrastructure**
- `CopyButton` reusable component with inline "Copied!" feedback state (1.5s timeout), `navigator.clipboard.writeText` with a `document.execCommand('copy')` fallback for older browsers / insecure contexts.

**Tool 1 — Breach Checker**
- 10-record breach database (LinkedIn 2021, Adobe 2013, Yahoo 2014, Dropbox 2016, MyFitnessPal 2018, Marriott 2018, Adobe 2019, Canva 2019, Twitter 2022, Trello 2023) with name, year, affected-record count, and a list of possible compromised data types.
- Deterministic pseudo-random selection via DJB2 hash of the (normalized) email → seeded LCG (LCG constants 1664525 / 1013904223). Same email always yields the same breach set; 0–7 hits.
- Per-hit, the LCG also decides which data types are exposed.
- Strict email-format regex validation; inline error message with `aria-invalid` / `aria-describedby`.
- Severity badge: Safe (0) / Moderate (1–2) / High (3–4) / Critical (5+) with color-coded `SeverityIcon`.
- "Check Another" button to reset state. 700 ms simulated scan delay with spinner.

**Tool 2 — Hash Generator**
- Multi-select via shadcn `ToggleGroup type="multiple"` for MD5, SHA-1, SHA-256, SHA-512.
- **Web Crypto API** (`crypto.subtle.digest`) for SHA-1 / SHA-256 / SHA-512.
- **Inline dependency-free MD5** implementation (RFC 1321): UTF-8 input via `TextEncoder`, correct padding with 64-bit LE length, all 64 K constants and per-phase shift schedule, output as 32-char lowercase hex.
- Each hash shown in a monospace `<pre>` block with its char length as a `Badge`, plus a per-row `CopyButton`.
- Results are sorted in canonical algo order (MD5 → SHA-1 → SHA-256 → SHA-512).

**Tool 3 — URL Scanner**
- `tryParseUrl` prepends `http://` if no scheme present, returns `null` for invalid input.
- 7 heuristic checks, each contributing a weighted risk score:
  1. Raw IPv4 in hostname (regex) — 25 pts
  2. Suspicious TLDs (`.tk .ml .ga .cf .gq .top .xyz .click .country`) — 20 pts
  3. Excessive subdomains (> 3 dots) — 15 pts
  4. `@` symbol / credentials in URL — 22 pts (high) or 12 pts (medium)
  5. URL shorteners (bit.ly, tinyurl.com, t.co, goo.gl, ow.ly, is.gd, buff.ly) — 12 pts
  6. Insecure `http://` (no TLS) — 10 pts
  7. Suspicious keywords (login, verify, account, secure, update, signin, wallet) — 10 or 18 pts depending on count
- Positive indicator ("HTTPS — encrypted transport" / "No heuristic red flags detected") shown when applicable (0 pts).
- Conic-gradient risk gauge (0–100), verdict badge: Safe ≤30, Suspicious 31–65, Dangerous >65, with green/amber/red color + matching `glow-*` ring.
- `IndicatorRow` with severity icons (`CheckCircle2` / `AlertTriangle` / `XCircle`).
- "Scan Another" button to reset.

**Tool 4 — Random Security Token Generator**
- 4 token types via `ToggleGroup type="single"`: Hex, Base64 (URL-safe), Alphanumeric (62-char alphabet), UUID v4.
- All randomness from `crypto.getRandomValues`:
  - Hex: `ceil(length/2)` random bytes → hex string sliced to length.
  - Base64: `ceil(length*3/4)` random bytes → URL-safe base64 (`+`→`-`, `/`→`_`, padding stripped), sliced to length.
  - Alphanumeric: rejection-sampling against `256 - (256 % 62)` to eliminate modulo bias.
  - UUID v4: 16 random bytes with version (0x40) and variant (0x80) bits set, formatted as `xxxxxxxx-xxxx-4xxx-[89ab]xxx-xxxxxxxxxxxx`.
- Length slider (8–64) via shadcn `Slider`; hidden when UUID is selected (UUID is always 36 chars).
- Live entropy display in bits: hex = L·4, base64 = L·6, alphanumeric = L·log2(62) ≈ L·5.95, UUID = 122 bits. Strength rating: Weak (<50) / Moderate (<80) / Strong (<128) / Excellent (≥128).
- "Hide / Reveal" toggle (Eye/EyeOff icon) and `CopyButton`.
- Token is generated **lazily** on mount via `useState(() => generateToken(...))` (no `useEffect` — avoids the `react-hooks/set-state-in-effect` lint error) and re-generated synchronously on type change (via `onValueChange`) and on slider change.

**Page layout**
- `pt-24` page wrapper to clear the sticky navbar.
- Page header: cyan icon badge (`ShieldCheck` inside a glowing rounded square), `Sparkles`-prefixed "ThreatZero Toolkit" outline badge, large `gradient-text` "Security Toolkit" title, descriptive subtitle.
- Global `Tabs` (one TabsList with 4 triggers) inside a `Card` with `card-accent` and `card-lift`. TabsList is `grid-cols-2 sm:grid-cols-4` so it stacks 2×2 on mobile and 1×4 on desktop. Each trigger shows the tool icon + short label.
- Each `TabsContent` shows the tool's `CardTitle` + `CardDescription` then the tool's interactive UI.
- Framer Motion: parent `containerVariants` with `staggerChildren: 0.12` and child `itemVariants` (opacity + y: 20 → 0) — staggered entrance for header, tools card, and footer CTA.
- Per-result entrance animations (motion.div with `initial`/`animate`, sometimes with `delay: idx * 0.07` for staggered list items) in breach list, hash results, URL indicators, and token output.
- Footer CTA card with a `Lock` icon, "Want to learn more?" copy, and a "Back to Home" button that calls `setCurrentPage('home')`.

### 3. Type safety & quality
- Full TypeScript strict typing throughout. No `any` types.
- Explicit union types: `Severity`, `HashAlgo`, `UrlVerdict`, `TokenType`, `UrlIndicator` (with `severity: 'low' | 'medium' | 'high'`).
- All async functions properly typed; `Record<Exclude<HashAlgo, 'md5'>, string>` mapping for `crypto.subtle.digest` algorithm names.
- All interactive elements keyboard accessible: `onKeyDown` Enter handlers on inputs, proper `aria-label`s on icon buttons, `aria-invalid` / `aria-describedby` on the email input.
- Mobile responsive: tested mentally at 375 px — flex-col stacks, TabsList goes 2×2, gauges and indicator lists stack vertically below `md:`.

### 4. Verification
- `bun run lint` → 0 errors, 0 warnings (after fixing the initial `react-hooks/set-state-in-effect` error in TokenGenerator by removing the `useEffect` and switching to lazy `useState` + `onValueChange`-driven regeneration).
- Dev server: `GET / 200`, no compile errors in `dev.log`.
- File: `src/components/pages/security-tools-page.tsx` — 1477 lines.

## Stage Summary
- New page `'tools'` fully wired into the SPA (store, navbar, page renderer).
- Security Tools page delivers 4 production-quality, fully client-side, dependency-free utilities with deterministic behavior, accessible interactions, responsive layouts, and Framer Motion animations.
- Lint passes clean. Dev server serves 200.
