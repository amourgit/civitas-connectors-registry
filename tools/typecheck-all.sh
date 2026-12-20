#!/usr/bin/env bash
# Typecheck strict de tous les connecteurs par lots. Prérequis : bun run build:base
set -eu
cd "$(dirname "$0")/.."
BATCH=${1:-40}
TOTAL=$(ls -d connectors/core/* connectors/community/* connectors/custom/*/ 2>/dev/null | wc -l)
for ((s=0; s<TOTAL; s+=BATCH)); do tools/typecheck-batch.sh "$s" "$BATCH"; done
echo "typecheck OK ($TOTAL connecteurs)"
