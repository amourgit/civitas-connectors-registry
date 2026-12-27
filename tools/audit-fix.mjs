#!/usr/bin/env node
// Corrige les vulnérabilités connues par montée de version dans la même version majeure :
//  - dépendance directe d'un paquet du dépôt -> version exacte relevée dans son package.json ;
//  - dépendance transitive -> entrée `overrides` du package.json racine.
// Ne touche jamais à une version majeure : les cas qui l'exigent sont listés pour traitement manuel.
//   node tools/audit-fix.mjs [--dry]
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dry = process.argv.includes('--dry')
const semver = createRequire(join(root, 'packages/registry/package.json'))('semver')
const audit = JSON.parse(spawnSync('bun', ['audit', '--json'], { cwd: root, encoding: 'utf8', timeout: 180_000 }).stdout)
const lock = JSON.parse(readFileSync(join(root, 'bun.lock'), 'utf8').replace(/,(\s*[}\]])/g, '$1'))

// versions installées vulnérables
const vulnerable = new Map() // nom -> Set(versions)
for (const entry of Object.values(lock.packages)) {
  const name = entry[0].slice(0, entry[0].lastIndexOf('@')), version = entry[0].slice(entry[0].lastIndexOf('@') + 1)
  const list = audit[name]
  if (list && list.some((a) => { try { return semver.satisfies(version, a.vulnerable_versions, { includePrerelease: true }) } catch { return false } })) {
    ;(vulnerable.get(name) ?? vulnerable.set(name, new Set()).get(name)).add(version)
  }
}
const latestSameMajor = (name, version) => {
  const out = spawnSync('npm', ['view', name, 'versions', '--json'], { encoding: 'utf8', timeout: 60_000 })
  try {
    const all = JSON.parse(out.stdout).filter((v) => !semver.prerelease(v) && semver.major(v) === semver.major(version))
    const best = all.sort(semver.rcompare)[0]
    const fixed = best && !(audit[name] ?? []).some((a) => { try { return semver.satisfies(best, a.vulnerable_versions) } catch { return false } })
    return fixed ? best : undefined
  } catch { return undefined }
}

const manifests = Object.keys(lock.workspaces).filter(Boolean).map((ws) => ({ ws, file: join(root, ws, 'package.json') })).filter((m) => existsSync(m.file))
const edits = []
const overrides = {}
const manual = []
for (const [name, versions] of vulnerable) {
  for (const version of versions) {
    const target = latestSameMajor(name, version)
    if (!target) { manual.push(`${name}@${version} (aucune version corrigée dans la même majeure)`); continue }
    let direct = false
    for (const m of manifests) {
      const pkg = JSON.parse(readFileSync(m.file, 'utf8'))
      for (const sec of ['dependencies', 'devDependencies', 'optionalDependencies']) {
        if (pkg[sec]?.[name] === version) { edits.push({ file: m.file, sec, name, from: version, to: target }); direct = true }
      }
    }
    if (!direct) overrides[name] = target
  }
}
const files = new Map()
for (const e of edits) {
  const pkg = files.get(e.file) ?? JSON.parse(readFileSync(e.file, 'utf8'))
  pkg[e.sec][e.name] = e.to
  files.set(e.file, pkg)
}
console.log(`${vulnerable.size} paquets vulnérables ; ${edits.length} montées directes dans ${files.size} manifestes ; ${Object.keys(overrides).length} overrides ; ${manual.length} cas manuels`)
if (manual.length) console.log('Manuel :\n  ' + manual.join('\n  '))
if (dry) process.exit(0)
for (const [file, pkg] of files) writeFileSync(file, JSON.stringify(pkg, null, 2) + '\n')
const rootFile = join(root, 'package.json')
const rootPkg = JSON.parse(readFileSync(rootFile, 'utf8'))
rootPkg.overrides = { ...(rootPkg.overrides ?? {}), ...overrides }
writeFileSync(rootFile, JSON.stringify(rootPkg, null, 2) + '\n')
