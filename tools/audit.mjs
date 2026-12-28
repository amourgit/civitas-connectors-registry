#!/usr/bin/env node
// Audit des vulnérabilités connues (bun audit) rattaché aux paquets du dépôt.
// Échoue si une vulnérabilité de gravité >= `--fail-on` (défaut : high) atteint un paquet de base (packages/*) ;
// les vulnérabilités qui n'atteignent que des connecteurs sont listées par connecteur (à traiter par montée de version).
//   node tools/audit.mjs [--fail-on critical|high|moderate] [--report fichier.json]
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d }
const ORDER = ['low', 'moderate', 'high', 'critical']
const failOn = arg('fail-on', 'high')

const run = spawnSync('bun', ['audit', '--json'], { cwd: root, encoding: 'utf8', timeout: 180_000 })
let advisories
try { advisories = JSON.parse(run.stdout) } catch { console.error('bun audit indisponible (réseau ?) :', (run.stderr || run.stdout).slice(0, 300)); process.exit(2) }

import { createRequire } from 'node:module'
const semver = createRequire(join(root, 'packages/registry/package.json'))('semver')
const lock = JSON.parse(readFileSync(join(root, 'bun.lock'), 'utf8').replace(/,(\s*[}\]])/g, '$1'))

// Résolution à la manière de Node : `parent/enfant` imbriqué d'abord, puis remontée vers la racine du dépôt de paquets.
const resolveKey = (from, name) => {
  let path = from
  for (;;) {
    const key = path ? `${path}/${name}` : name
    if (lock.packages[key]) return key
    if (!path) return undefined
    path = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : ''
    // les clés de paquets scopés contiennent un « / » interne (@scope/nom) : remonter d'un cran supplémentaire
    if (path.startsWith('@') && !path.includes('/')) path = ''
  }
}
const info = (key) => {
  const entry = lock.packages[key]
  const ident = entry[0]
  const meta = entry[2] && typeof entry[2] === 'object' ? entry[2] : {}
  return { name: ident.slice(0, ident.lastIndexOf('@')), version: ident.slice(ident.lastIndexOf('@') + 1), deps: Object.keys({ ...(meta.dependencies ?? {}), ...(meta.optionalDependencies ?? {}) }) }
}
const reach = (ws) => {
  const seen = new Set()
  // Un paquet du dépôt dont une dépendance diffère de la version hoistée est imbriqué sous son nom (`@civitas/connector-sdk/zod`).
  const own = lock.workspaces[ws].name ?? ''
  const stack = Object.keys({ ...(lock.workspaces[ws].dependencies ?? {}), ...(lock.workspaces[ws].optionalDependencies ?? {}) }).map((n) => resolveKey(own, n)).filter(Boolean)
  while (stack.length) {
    const key = stack.pop()
    if (seen.has(key)) continue
    seen.add(key)
    for (const d of info(key).deps) { const k = resolveKey(key, d); if (k) stack.push(k) }
  }
  return seen
}
const vulnerableIn = (keys) => {
  const hits = {}
  for (const key of keys) {
    const { name, version } = info(key)
    const list = advisories[name]
    if (!list || version.startsWith('workspace:')) continue
    const matching = list.filter((a) => { try { return semver.satisfies(version, a.vulnerable_versions, { includePrerelease: true }) } catch { return true } })
    if (matching.length) hits[`${name}@${version}`] = matching
  }
  return hits
}
const worst = (list) => list.map((a) => ORDER.indexOf(a.severity)).reduce((m, v) => Math.max(m, v), -1)
const byWorkspace = {}
for (const ws of Object.keys(lock.workspaces)) {
  if (!ws) continue
  const hits = Object.entries(vulnerableIn(reach(ws)))
  if (hits.length) byWorkspace[ws] = hits.map(([pkg, list]) => ({ package: pkg, severity: ORDER[worst(list)], advisories: list.map((a) => a.title) }))
}
const base = Object.entries(byWorkspace).filter(([ws]) => ws.startsWith('packages/'))
const blocking = base.flatMap(([ws, hits]) => hits.filter((h) => ORDER.indexOf(h.severity) >= ORDER.indexOf(failOn)).map((h) => `${ws} -> ${h.package} (${h.severity})`))
const counts = {}
for (const list of Object.values(advisories)) for (const a of list) counts[a.severity] = (counts[a.severity] ?? 0) + 1
const connectorHits = Object.entries(byWorkspace).filter(([ws]) => ws.startsWith('connectors/'))
console.log(`Avis : ${JSON.stringify(counts)} sur ${Object.keys(advisories).length} paquets ; paquets de base touchés : ${base.length} ; connecteurs touchés : ${connectorHits.length}`)
const perPackage = {}
for (const [ws, hits] of connectorHits) for (const h of hits) (perPackage[h.package] ??= { severity: h.severity, connectors: [] }).connectors.push(ws.split('/').pop())
for (const [pkg, v] of Object.entries(perPackage).sort((a, b) => ORDER.indexOf(b[1].severity) - ORDER.indexOf(a[1].severity)).slice(0, 12)) {
  console.log(`  ${v.severity.padEnd(8)} ${pkg} <- ${v.connectors.length} connecteur(s) : ${v.connectors.slice(0, 4).join(', ')}${v.connectors.length > 4 ? '…' : ''}`)
}
if (arg('report')) writeFileSync(arg('report'), JSON.stringify({ counts, byWorkspace, blocking }, null, 2))
if (blocking.length) { console.error(`Vulnérabilités >= ${failOn} atteignant les paquets de base :\n  ${blocking.join('\n  ')}`); process.exit(1) }
console.log(`Aucune vulnérabilité >= ${failOn} dans les paquets de base`)
// Aucune critique n'est tolérée, même limitée à un connecteur.
const critical = connectorHits.flatMap(([ws, hits]) => hits.filter((h) => h.severity === 'critical').map((h) => `${ws} -> ${h.package}`))
if (critical.length) { console.error(`Vulnérabilités critiques :\n  ${critical.join('\n  ')}`); process.exit(1) }
