#!/usr/bin/env node
// Contrôle des licences des dépendances installées : échoue si une licence interdite (copyleft fort) est présente.
//   node tools/licenses.mjs [--report fichier.json]
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const FORBIDDEN = /\b(AGPL|GPL-[23]|SSPL|BUSL|Commons-Clause)\b/i
const store = join(root, 'node_modules', '.bun')
const found = new Map()
for (const dir of existsSync(store) ? readdirSync(store) : []) {
  const base = join(store, dir, 'node_modules')
  if (!existsSync(base)) continue
  for (const name of readdirSync(base)) {
    const pkgDirs = name.startsWith('@') ? readdirSync(join(base, name)).map((n) => join(base, name, n)) : [join(base, name)]
    for (const p of pkgDirs) {
      const file = join(p, 'package.json')
      if (!existsSync(file)) continue
      try {
        const pkg = JSON.parse(readFileSync(file, 'utf8'))
        const lic = typeof pkg.license === 'string' ? pkg.license : pkg.license?.type ?? (pkg.licenses ?? []).map((l) => l.type).join(' OR ') ?? 'INCONNUE'
        found.set(`${pkg.name}@${pkg.version}`, lic || 'INCONNUE')
      } catch { /* paquet illisible : ignoré */ }
    }
  }
}
const byLicense = {}
for (const [pkg, lic] of found) (byLicense[lic] ??= []).push(pkg)
// Une expression SPDX « A OR B » est acceptable si au moins une alternative est autorisée.
const acceptable = (lic) => lic.replace(/[()]/g, '').split(/\s+OR\s+/i).some((alt) => !FORBIDDEN.test(alt))
const bad = [...found].filter(([pkg, lic]) => !acceptable(lic) && !pkg.startsWith('@civitas/'))
const unknown = [...found].filter(([, lic]) => lic === 'INCONNUE' || lic === 'UNLICENSED')
console.log(`${found.size} paquets ; licences : ${Object.entries(byLicense).sort((a, b) => b[1].length - a[1].length).slice(0, 8).map(([l, v]) => `${l} ${v.length}`).join(', ')}`)
if (unknown.length) console.log(`Sans licence déclarée (${unknown.length}) : ${unknown.slice(0, 5).map(([p]) => p).join(', ')}${unknown.length > 5 ? '…' : ''}`)
const reportIdx = process.argv.indexOf('--report')
if (reportIdx > 0) writeFileSync(process.argv[reportIdx + 1], JSON.stringify({ total: found.size, byLicense, forbidden: bad.map(([p, l]) => `${p} (${l})`) }, null, 2))
if (bad.length) { console.error('Licences interdites :\n' + bad.map(([p, l]) => `  ${p} — ${l}`).join('\n')); process.exit(1) }
console.log('Aucune licence interdite')
