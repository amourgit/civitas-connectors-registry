#!/usr/bin/env node
// SBOM CycloneDX 1.5 à partir de bun.lock : une composante par paquet résolu (nom, version, purl, empreinte d'intégrité).
//   node tools/sbom.mjs [sortie.json]      (défaut : sbom.cdx.json)
import { createHash, randomUUID } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = process.argv[2] ?? join(root, 'sbom.cdx.json')
// bun.lock est du JSONC : virgules finales autorisées
const lock = JSON.parse(readFileSync(join(root, 'bun.lock'), 'utf8').replace(/,(\s*[}\]])/g, '$1'))
const components = []
for (const [key, entry] of Object.entries(lock.packages)) {
  const ident = entry[0]                                  // nom@version
  const at = ident.lastIndexOf('@')
  const name = ident.slice(0, at), version = ident.slice(at + 1)
  if (version.startsWith('workspace:')) continue          // paquets du dépôt (décrits en métadonnées)
  const integrity = entry[3]
  const component = { type: 'library', 'bom-ref': `${key}|${ident}`, name, version, purl: `pkg:npm/${name.replace('@', '%40')}@${version}` }
  if (typeof integrity === 'string' && integrity.startsWith('sha512-')) {
    component.hashes = [{ alg: 'SHA-512', content: Buffer.from(integrity.slice(7), 'base64').toString('hex') }]
  }
  components.push(component)
}
const unique = [...new Map(components.map((c) => [c.purl, c])).values()].sort((a, b) => a.purl.localeCompare(b.purl))
const bom = {
  bomFormat: 'CycloneDX', specVersion: '1.5', serialNumber: `urn:uuid:${randomUUID()}`, version: 1,
  metadata: { timestamp: new Date().toISOString(), component: { type: 'application', name: 'civitas-connectors-registry', version: JSON.parse(readFileSync(join(root, 'packages/registry/package.json'), 'utf8')).version },
    tools: { components: [{ type: 'application', name: 'tools/sbom.mjs' }] } },
  components: unique,
}
writeFileSync(out, JSON.stringify(bom, null, 2) + '\n')
console.log(`${out} : ${unique.length} composantes (sha256 du fichier : ${createHash('sha256').update(readFileSync(out)).digest('hex').slice(0, 16)}…)`)
