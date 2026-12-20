#!/usr/bin/env node
// P1 — Inventaire et classification des connecteurs. Sortie : docs/reforme/inventaire-connecteurs.csv
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const RETIRED = new Set(['approval', 'connections', 'delay', 'forms', 'manual-trigger', 'schedule', 'store', 'subflows', 'tables', 'tags', 'webhook', 'flow-helper', 'mcp', 'activepieces'])
const ADAPT = new Set(['ai'])
function walk(d, out = []) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'test', '__tests__', 'i18n'].includes(e.name)) continue
    const p = join(d, e.name)
    e.isDirectory() ? walk(p, out) : /\.ts$/.test(e.name) && !/\.(test|spec)\.ts$/.test(e.name) && out.push(p)
  }
  return out
}
const caps = {
  serverApi: /server\.apiUrl/, serverToken: /server\.token/, oidc: /mintOidcToken/, files: /(context|ctx)\.files\b|files\.(write|upload)/,
  store: /context\.store\b|\.store\.(get|put|delete)/, flows: /context\.flows\b/, run: /context\.run\./, tags: /context\.tags\b/,
  agent: /context\.agent\b/, project: /context\.project\b/, publicUrl: /server\.publicUrl|webhookUrl/, waitpoint: /[Ww]aitpoint/,
}
const rows = []
for (const group of ['core', 'community', 'custom']) {
  const gd = join(root, 'connectors', group)
  if (!existsSync(gd)) continue
  for (const name of readdirSync(gd).sort()) {
    const dir = join(gd, name)
    if (!existsSync(join(dir, 'package.json'))) continue
    const files = walk(join(dir, 'src'))
    const text = files.map((f) => readFileSync(f, 'utf8')).join('\n')
    const hit = Object.fromEntries(Object.entries(caps).map(([k, re]) => [k, re.test(text)]))
    const apMentions = (text.match(/activepieces/gi) ?? []).length
    const remoteLogo = /logoUrl:\s*['"`]https?:\/\//.test(text)
    const hasTests = existsSync(join(dir, 'vitest.config.ts')) && (existsSync(join(dir, 'test')) || files.length >= 0)
    const engine = hit.flows || hit.run || hit.tags || hit.agent || hit.project || hit.waitpoint
    const ports = hit.files || hit.store || hit.publicUrl || hit.oidc || hit.serverApi || hit.serverToken
    let cat
    if (RETIRED.has(name)) cat = 'D'
    else if (ADAPT.has(name)) cat = 'C'
    else if (engine) cat = 'E'
    else if (ports) cat = 'B'
    else cat = 'A'
    rows.push({ name, group, cat, ...Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, v ? 1 : 0])), apMentions, remoteLogo: remoteLogo ? 1 : 0, tests: existsSync(join(dir, 'vitest.config.ts')) ? 1 : 0 })
  }
}
const cols = Object.keys(rows[0])
writeFileSync(join(root, 'docs/reforme/inventaire-connecteurs.csv'), [cols.join(','), ...rows.map((r) => cols.map((c) => r[c]).join(','))].join('\n') + '\n')
const by = {}
for (const r of rows) (by[r.cat] ??= []).push(r.name)
for (const [c, l] of Object.entries(by).sort()) console.log(c, l.length, c === 'A' || c === 'B' ? '' : l.join(' '))
