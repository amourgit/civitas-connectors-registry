#!/usr/bin/env bash
# Lance les tests vitest des connecteurs qui en possèdent.  Usage: tools/test-connectors.sh [start] [count]
cd "$(dirname "$0")/.."
START=${1:-0}; COUNT=${2:-100000}; FAIL=0
for d in $(ls -d connectors/*/*/ | sed 's:/$::' | while read x; do [ -f $x/vitest.config.ts ] && [[ ! " ${SKIP:-} " =~ " $(basename $x) " ]] && echo $x; done | sed -n "$((START+1)),$((START+COUNT))p"); do
  if ! out=$(cd $d && timeout ${TEST_TIMEOUT:-120} ../../../node_modules/.bin/vitest run --passWithNoTests 2>&1 | sed 's/\x1b\[[0-9;]*m//g'; exit ${PIPESTATUS[0]}); then
    echo "FAIL $d"; echo "$out" | grep -E "FAIL|Error:|AssertionError" | head -3; FAIL=$((FAIL+1))
  fi
done
echo "lot $START: $FAIL connecteur(s) en échec"
