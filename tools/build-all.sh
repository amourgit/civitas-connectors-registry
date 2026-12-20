#!/usr/bin/env bash
# Compile tous les connecteurs par lots (mémoire bornée).  Usage: tools/build-all.sh [taille-de-lot]
set -eu
cd "$(dirname "$0")/.."
BATCH=${1:-40}
TOTAL=$(ls -d connectors/core/* connectors/community/* connectors/custom/*/ 2>/dev/null | sed "s:/$::" | wc -l)
for ((s=0; s<TOTAL; s+=BATCH)); do tools/build-batch.sh "$s" "$BATCH"; echo "build $((s+BATCH > TOTAL ? TOTAL : s+BATCH))/$TOTAL"; done
