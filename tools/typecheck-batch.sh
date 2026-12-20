#!/usr/bin/env bash
# Usage: tools/typecheck-batch.sh <start> <count>  — typecheck a slice of connectors (strict) via node_modules resolution (built base packages)
set -u
cd "$(dirname "$0")/.."
START=${1:-0}; COUNT=${2:-40}
DIRS=$(ls -d connectors/core/* connectors/community/* connectors/custom/*/ 2>/dev/null | sed "s:/$::" | sed -n "$((START+1)),$((START+COUNT))p")
INC=$(for d in $DIRS; do echo "\"$PWD/$d/src/**/*.ts\","; done | sed '$ s/,$//')
cat > /tmp/tsconfig.batch.json <<JSON
{ "extends": "$PWD/tsconfig.base.json",
  "compilerOptions": { "module":"commonjs","moduleResolution":"node","strict":true,"noImplicitReturns":true,"noFallthroughCasesInSwitch":true,"noEmit":true,"baseUrl":"$PWD","paths":{},"types":["node"],"typeRoots":["$PWD/node_modules/@types"],"rootDir":"$PWD","skipLibCheck":true,"resolveJsonModule":true },
  "include": [ $INC ],
  "exclude": ["$PWD/**/*.test.ts","$PWD/**/*.spec.ts","$PWD/**/__tests__/**","$PWD/**/node_modules"] }
JSON
NODE_OPTIONS=--max-old-space-size=2600 node_modules/.bin/tsc -p /tmp/tsconfig.batch.json
