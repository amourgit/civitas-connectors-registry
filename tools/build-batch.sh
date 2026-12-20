#!/usr/bin/env bash
# Compile un lot de connecteurs (tsc CommonJS strict) vers <connecteur>/dist.  Usage: tools/build-batch.sh <start> <count>
# Prérequis : paquets de base compilés (bun run build:base).
set -eu
cd "$(dirname "$0")/.."
START=${1:-0}; COUNT=${2:-40}
OUT=$(mktemp -d)
DIRS=$(ls -d connectors/core/* connectors/community/* connectors/custom/*/ 2>/dev/null | sed "s:/$::" | sed -n "$((START+1)),$((START+COUNT))p")
[ -n "$DIRS" ] || exit 0
INC=$(for d in $DIRS; do echo "\"$PWD/$d/src/**/*.ts\","; done | sed '$ s/,$//')
cat > "$OUT/tsconfig.json" <<JSON
{ "extends": "$PWD/tsconfig.base.json",
  "compilerOptions": { "module":"commonjs","moduleResolution":"node","strict":true,"noImplicitReturns":true,"noFallthroughCasesInSwitch":true,"declaration":true,"sourceMap":false,"outDir":"$OUT/out","baseUrl":"$PWD","paths":{},"types":["node"],"typeRoots":["$PWD/node_modules/@types"],"rootDir":"$PWD","skipLibCheck":true,"resolveJsonModule":true,"importHelpers":true },
  "include": [ $INC ],
  "exclude": ["$PWD/**/*.test.ts","$PWD/**/*.spec.ts","$PWD/**/__tests__/**","$PWD/**/node_modules"] }
JSON
NODE_OPTIONS=--max-old-space-size=2600 node_modules/.bin/tsc -p "$OUT/tsconfig.json"
for d in $DIRS; do
  rm -rf "$d/dist"; mkdir -p "$d/dist"
  [ -d "$OUT/out/$d/src" ] && cp -r "$OUT/out/$d/src" "$d/dist/src"
  cp "$d/package.json" "$d/dist/package.json"
done
rm -rf "$OUT"
