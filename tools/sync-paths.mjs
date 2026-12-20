#!/usr/bin/env node
// Régénère les alias "paths" de tsconfig.base.json à partir des connecteurs présents.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const file = join(root, 'tsconfig.base.json')
const base = JSON.parse(readFileSync(file, 'utf8'))
const paths = {}
for (const p of ['sdk', 'common', 'utils', 'types', 'registry']) paths[`@civitas/connector-${p}`] = [`packages/${p}/src/index.ts`]
let n = 0
for (const g of ['core', 'community', 'custom']) {
  const gd = join(root, 'connectors', g)
  if (!existsSync(gd)) continue
  for (const d of readdirSync(gd).sort()) {
    const pj = join(gd, d, 'package.json')
    if (!existsSync(pj)) continue
    paths[JSON.parse(readFileSync(pj, 'utf8')).name] = [`connectors/${g}/${d}/src/index.ts`]
    n++
  }
}
base.compilerOptions.paths = paths
writeFileSync(file, JSON.stringify(base, null, 2) + '\n')
console.log(`${n} connecteurs référencés dans tsconfig.base.json`)
