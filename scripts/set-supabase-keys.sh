#!/usr/bin/env bash
#
# scripts/set-supabase-keys.sh
#
# Securely configure the Supabase environment variables ThreatZero needs for
# authentication, scan-history persistence, and Cyber SOS progress sync.
#
# Reads TWO values from the terminal WITHOUT echoing them:
#   • NEXT_PUBLIC_SUPABASE_URL              (e.g. https://<ref>.supabase.co)
#   • NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY  (the "anon public" key — safe for the browser)
#
# ── Security properties ────────────────────────────────────────────────────
#   • Both values are read with `read -rs` (raw + silent) so they are never
#     echoed to the terminal or captured in shell history.
#   • Values are never printed. Only a masked preview (first 4 chars + the
#     length) is shown for confirmation.
#   • .env.local is rewritten atomically via a temp file + mv, with permissions
#     set to 0600 (owner read/write only).
#   • .env.local is already covered by `.gitignore` (.env*), so the keys are
#     excluded from version control.
#   • All other variables already present in .env.local (DATABASE_URL,
#     GOOGLE_SAFE_BROWSING_API_KEY, etc.) are preserved verbatim.
#   • The publishable key carries the NEXT_PUBLIC_ prefix intentionally — it is
#     designed to be embedded in client-side code and is protected by Row Level
#     Security on the database. NEVER put a service_role key here.
#
# Usage:
#   bash scripts/set-supabase-keys.sh
#
# To overwrite existing values, run the script again.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$PROJECT_ROOT/.env.local"

URL_VAR="NEXT_PUBLIC_SUPABASE_URL"
KEY_VAR="NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"

# ── Preflight: need an interactive TTY to read silently ────────────────────
if [ ! -t 0 ] && [ ! -e /dev/tty ]; then
  echo "✗ No interactive terminal available." >&2
  echo "  This script reads values silently from a TTY." >&2
  echo "  Run it in your own terminal:  bash scripts/set-supabase-keys.sh" >&2
  exit 1
fi

# ── Create .env.local if it doesn't exist yet ───────────────────────────────
if [ ! -f "$ENV_FILE" ]; then
  echo "ℹ .env.local not found — creating a new one at: $ENV_FILE"
  echo "# ThreatZero — local environment (NEVER commit; .gitignore covers .env*)" > "$ENV_FILE"
  chmod 600 "$ENV_FILE"
fi

# ── Helper: read a value silently, strip whitespace/quotes ─────────────────
read_silent() {
  local prompt="$1"
  printf "%s" "$prompt"
  if [ -e /dev/tty ]; then
    read -rs VALUE < /dev/tty
  else
    read -rs VALUE
  fi
  echo
  # strip leading/trailing whitespace + surrounding quotes
  VALUE="$(printf '%s' "$VALUE" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//")"
}

echo "── Supabase configuration ──────────────────────────────────────────────"
echo "  Values are HIDDEN (not echoed, not saved to history)."
echo "  Press Enter after each, or Ctrl+C to abort."
echo

read_silent "  Supabase Project URL (e.g. https://xxxx.supabase.co): "
URL="$VALUE"
if [ -z "$URL" ]; then
  echo "✗ Empty URL. Aborting — nothing was changed." >&2
  exit 1
fi

echo
read_silent "  Supabase Publishable / anon key: "
KEY="$VALUE"
if [ -z "$KEY" ]; then
  echo "✗ Empty key. Aborting — nothing was changed." >&2
  exit 1
fi
echo

# ── Rewrite .env.local atomically ───────────────────────────────────────────
# Drop any existing lines that set our two variables, then append the new
# values. Every other line (DATABASE_URL, GOOGLE_SAFE_BROWSING_API_KEY,
# comments) is preserved verbatim.
TMP_FILE="$(mktemp "${ENV_FILE}.XXXXXX")"
grep -v -e "^${URL_VAR}=" -e "^${KEY_VAR}=" "$ENV_FILE" > "$TMP_FILE" || true
{
  echo ""
  echo "# Supabase — configured $(date -u +%Y-%m-%dT%H:%M:%SZ) by set-supabase-keys.sh"
  echo "${URL_VAR}=${URL}"
  echo "${KEY_VAR}=${KEY}"
} >> "$TMP_FILE"

mv "$TMP_FILE" "$ENV_FILE"
chmod 600 "$ENV_FILE"

# ── Wipe values from shell memory ──────────────────────────────────────────
URL=""
KEY=""

# ─── Masked confirmation (never the full value) ─────────────────────────────
mask() {
  local val="$1"
  local len="${#val}"
  if [ "$len" -ge 8 ]; then
    printf '%s%*s' "${val:0:4}" "$((len - 4))" '' | tr ' ' '*'
  else
    printf '****'
  fi
}

STORED_URL="$(grep "^${URL_VAR}=" "$ENV_FILE" | head -n1 | cut -d= -f2-)"
STORED_KEY="$(grep "^${KEY_VAR}=" "$ENV_FILE" | head -n1 | cut -d= -f2-)"

echo "✓ Supabase variables written to .env.local"
echo "    ${URL_VAR}  : $(mask "$STORED_URL")  (${#STORED_URL} chars)"
echo "    ${KEY_VAR}: $(mask "$STORED_KEY")  (${#STORED_KEY} chars)"
echo "    file perm : $(stat -c '%a' "$ENV_FILE" 2>/dev/null || stat -f '%Lp' "$ENV_FILE")"
echo
echo "  Other variables preserved:"
echo "    - DATABASE_URL present          : $(grep -c '^DATABASE_URL=' "$ENV_FILE" || true)"
echo "    - GOOGLE_SAFE_BROWSING_API_KEY  : $(grep -c '^GOOGLE_SAFE_BROWSING_API_KEY=' "$ENV_FILE" || true)"
echo
echo "  .gitignore covers .env* → excluded from version control."
echo
echo "Next steps:"
echo "  1. Restart the dev server so NEXT_PUBLIC_* vars are inlined:"
echo "       pkill -f 'next dev'; sleep 2; bun run dev"
echo "  2. Verify the connection:"
echo "       curl -s http://localhost:3000/api/health/supabase | python3 -m json.tool"
echo "     (expect ok=true, urlSet=true, keySet=true)"
echo "  3. Open the Sign In dialog — it should now show the email/password form"
echo "     instead of the 'auth not available' message."
