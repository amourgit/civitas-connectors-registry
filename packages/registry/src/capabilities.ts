import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Capability } from '@civitas/connector-sdk'

const RULES: Array<[Capability, RegExp]> = [
  ['kv', /context\.store\b|\.store\.(get|put|delete)\(|ctx\.store\b/],
  ['files', /context\.files\b|ctx\.files\b|files\.(write|upload)\(/],
  ['public-url', /server\.publicUrl|\bwebhookUrl\b/],
  ['identity:oidc', /mintOidcToken/],
  ['legacy:host-api', /server\.(apiUrl|token)\b/],
]

function sources(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'test', '__tests__', 'i18n'].includes(e.name)) continue
    const p = join(dir, e.name)
    if (e.isDirectory()) sources(p, out)
    else if (/\.ts$/.test(e.name) && !/\.(test|spec)\.ts$/.test(e.name)) out.push(p)
  }
  return out
}

/** Déduit les capacités d'hôte utilisées par un connecteur (analyse statique de `src/`). */
export function inferCapabilities(connectorDirectory: string): Capability[] {
  const src = join(connectorDirectory, 'src')
  if (!existsSync(src)) return []
  const text = sources(src).map((f) => readFileSync(f, 'utf8')).join('\n')
  return RULES.filter(([, re]) => re.test(text)).map(([cap]) => cap)
}
