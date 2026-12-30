#!/usr/bin/env bash
# Typecheck strict des tests de NOTRE code (paquets, adaptateurs, connecteurs maison et tests écrits ici).
# Les tests de connecteurs hérités ne sont pas couverts (milliers d'erreurs de mocks : voir ETAT-ET-REPRISE.md).
# Paquets de base construits et connecteurs concernés requis.
set -eu
cd "$(dirname "$0")/.."
DIRS="$(ls -d packages/* adapters/* connectors/custom/*) connectors/community/jira-cloud connectors/community/mongodb connectors/community/qdrant"
INC=$(for d in $DIRS; do printf '"%s/%s/test/**/*.ts","%s/%s/src/**/*.ts",' "$PWD" "$d" "$PWD" "$d"; done; printf '"%s/connectors/core/text-helper/declarations.d.ts",' "$PWD")
cat > .tsconfig.tests.json <<JSON
{ "extends": "$PWD/tsconfig.base.json",
  "compilerOptions": { "module": "commonjs", "moduleResolution": "node", "target": "es2022", "strict": true, "noEmit": true, "baseUrl": "$PWD",
    "paths": {
      "@civitas/connector-sdk": ["packages/sdk/src/index.ts"],
      "@civitas/connector-common": ["packages/common/src/index.ts"],
      "@civitas/connector-types": ["packages/types/src/index.ts"],
      "@civitas/connector-utils": ["packages/utils/src/index.ts"],
      "@civitas/connector-text-helper": ["connectors/core/text-helper/src/index.ts"],
      "@civitas/connector-math-helper": ["connectors/core/math-helper/src/index.ts"]
    }, "types": ["node", "vitest/globals"], "rootDir": "$PWD", "skipLibCheck": true, "resolveJsonModule": true },
  "include": [ ${INC%,} ],
  "exclude": ["$PWD/**/node_modules", "$PWD/packages/registry/test/fixtures"] }
JSON
NODE_OPTIONS=--max-old-space-size=2600 node_modules/.bin/tsc -p .tsconfig.tests.json
