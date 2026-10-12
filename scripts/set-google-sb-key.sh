#!/usr/bin/env bash
#
# scripts/set-google-sb-key.sh
#
# Securely read the Google Safe Browsing API key from the terminal WITHOUT
# echoing it, then write it into .env.local — preserving every other line
# (including all Supabase variables).
#
# ── Security properties ────────────────────────────────────────────────────
#   • The key is read with `read -rs` (raw + silent) so it is never echoed
#     to the terminal or captured in shell history.
#   • The key is never printed by this script. Only a masked preview
#     (first 4 chars + asterisks + length) is shown for confirmation.
#   · .env.local is rewritten atomically via a temp file + mv, and its
#     permissions are set to 0600 (owner read/write only).
#   · .env.local is already covered by `.gitignore` (.env*), so the key is
#     excluded from version control.
#   · The variable name GOOGLE_SAFE_BROWSING_API_KEY has NO NEXT_PUBLIC_
#     prefix, so Next.js never inlines it into client bundles.
#
# Usage:
#   bash scripts/set-google-sb-key.sh
#
# To overwrite an existing key, just run the script again.

set -euo pipefail

# Resolve the project root from the script location so it works from any CWD.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$PROJECT_ROOT/.env.local"
KEY_VAR="GOOGLE_SAFE_BROWSING_API_KEY"

# ── Preflight checks ────────────────────────────────────────────────────────
if [ ! -f "$ENV_FILE" ]; then
  echo "✗ .env.local not found at: $ENV_FILE" >&2
  echo "  Run this script from the project root, or create .env.local first." >&2
  exit 1
fi

if [ ! -t 0 ] && [ ! -e /dev/tty ]; then
  echo "✗ No interactive terminal available." >&2
  echo "  This script reads the key silently from a TTY." >&2
  echo "  Run it in your own terminal:  bash scripts/set-google-sb-key.sh" >&2
  exit 1
fi

# ── Prompt & read (silent — no echo, no history) ────────────────────────────
echo "── Google Safe Browsing API Key ──────────────────────────────────────────"
echo "  Paste your key below. Input is HIDDEN (not echoed, not saved to history)."
echo "  Press Enter when done, or Ctrl+C to abort."
echo
printf "  API key: "

# Read from /dev/tty so it works even if stdin is piped. -r = no backslash
# processing, -s = silent (no echo).
if [ -e /dev/tty ]; then
  read -rs KEY < /dev/tty
else
  read -rs KEY
fi
echo
echo

# ── Validate input ───────────────────────────────────────────────────────────
if [ -z "${KEY:-}" ]; then
  echo "✗ Empty key. Aborting — nothing was changed." >&2
  exit 1
fi

# Strip any accidental surrounding whitespace / quotes.
KEY="$(printf '%s' "$KEY" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//")"

if [ -z "$KEY" ]; then
  echo "✗ Key was only whitespace/quotes. Aborting." >&2
  exit 1
fi

KEY_LEN="${#KEY}"

# ── Rewrite .env.local atomically ────────────────────────────────────────────
# Drop any existing line that sets GOOGLE_SAFE_BROWSING_API_KEY (including the
# empty placeholder), then append the new value. Every other line — Supabase
# vars, comments — is preserved verbatim.
TMP_FILE="$(mktemp "${ENV_FILE}.XXXXXX")"
# grep -v with a literal match on the var name + '='; exit 1 from grep (no
# matches) is fine, so we guard with || true.
grep -v "^${KEY_VAR}=" "$ENV_FILE" > "$TMP_FILE" || true
echo "${KEY_VAR}=${KEY}" >> "$TMP_FILE"

# Atomically replace the original.
mv "$TMP_FILE" "$ENV_FILE"
chmod 600 "$ENV_FILE"

# ── Wipe the key from this shell's memory ────────────────────────────────────
KEY=""

# ── Confirm (masked — never the full value) ──────────────────────────────────
STORED="$(grep "^${KEY_VAR}=" "$ENV_FILE" | head -n1 | cut -d= -f2-)"
STORED_LEN="${#STORED}"
# Show first 4 chars + asterisks so the user can sanity-check the prefix
# without the full key being revealed.
if [ "$STORED_LEN" -ge 8 ]; then
  PREFIX="${STORED:0:4}"
  MASKED="${PREFIX}$(printf '%*s' $((STORED_LEN - 4)) '' | tr ' ' '*')"
else
  MASKED="****"
fi

echo "✓ Key written to .env.local"
echo "    variable : $KEY_VAR  (server-side only — no NEXT_PUBLIC_ prefix)"
echo "    length   : ${STORED_LEN} characters"
echo "    masked   : $MASKED"
echo "    file perm: $(stat -c '%a' "$ENV_FILE" 2>/dev/null || stat -f '%Lp' "$ENV_FILE")"
echo
echo "  Supabase variables preserved:"
grep -c "^NEXT_PUBLIC_SUPABASE" "$ENV_FILE" | sed 's/^/    - NEXT_PUBLIC_SUPABASE_* lines kept: /'
echo
echo "  .gitignore covers .env* → key excluded from version control."
echo
echo "Next steps:"
echo "  1. Restart the dev server (see README or run: bun run dev)"
echo "  2. Test with Google's documented Safe Browsing test URL:"
echo "     https://testsafebrowsing.appspot.com/"
