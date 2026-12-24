#!/usr/bin/env node
// Télécharge les logos référencés (`asset:logos/<fichier>`) depuis la source d'origine vers assets/logos/.
// À exécuter une fois, depuis une machine ayant accès au réseau, puis committer ou publier assets/ sur votre CDN.
//   LOGO_SOURCE=<url de base des logos d'origine> node tools/fetch-logos.mjs
// Les logos sont des marques de tiers : vérifiez les droits d'usage avant diffusion (voir docs/reforme).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = (process.env.LOGO_SOURCE ?? '').replace(/\/$/, '')
if (!source) { console.error('Définir LOGO_SOURCE (URL de base des logos d\'origine).'); process.exit(1) }
const index = JSON.parse(readFileSync(join(root, 'catalog/index.json'), 'utf8'))
const out = join(root, 'assets/logos')
mkdirSync(out, { recursive: true })
const failed = []
let ok = 0
for (const item of index.items) {
  const m = /^asset:logos\/(.+)$/.exec(item.logoUrl ?? '')
  if (!m) continue
  const dest = join(out, m[1])
  if (existsSync(dest)) { ok++; continue }
  try {
    const res = await fetch(`${source}/${m[1]}`)
    if (!res.ok) throw new Error(String(res.status))
    mkdirSync(dirname(dest), { recursive: true })
    writeFileSync(dest, Buffer.from(await res.arrayBuffer()))
    ok++
  } catch (e) { failed.push(`${item.name}: ${m[1]} (${e.message})`) }
}
console.log(`${ok} logos présents, ${failed.length} échecs`)
if (failed.length) writeFileSync(join(root, 'assets/missing-logos.txt'), failed.join('\n') + '\n')
