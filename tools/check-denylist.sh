#!/usr/bin/env bash
# Porte « sans Activepieces » : échoue si un terme interdit apparaît hors exceptions (tools/denylist.allow + chemins ci-dessous).
cd "$(dirname "$0")/.."
PATTERN=$(paste -sd'|' tools/denylist.txt)
ALLOW=$(grep -vE '^\s*(#|$)' tools/denylist.allow | paste -sd'|')
HITS=$(git ls-files -z | xargs -0 grep -IinE "$PATTERN" 2>/dev/null \
  | grep -vE '^(LICENSE|NOTICE\.md|docs/reforme/|docs/PORTAGE\.md|tools/codemods/|tools/denylist\.|tools/audit-activepieces\.sh|tools/check-denylist\.sh|bun\.lock)[^:]*:' \
  | grep -vE "^(${ALLOW})[^:]*:" )
if [ -n "$HITS" ]; then echo "$HITS" | cut -c1-200 | head -40; echo "TOTAL: $(echo "$HITS" | wc -l) occurrence(s) interdite(s)"; exit 1; fi
echo "Porte sans Activepieces : OK"
