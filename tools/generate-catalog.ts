/**
 * Génère le catalogue statique des connecteurs (métadonnées JSON) en chargeant chaque connecteur compilé (dist, chemin de production).
 *   tsx --tsconfig tsconfig.base.json tools/generate-catalog.ts <start> <count>   -> catalog/connectors/<nom>.json
 *   tsx --tsconfig tsconfig.base.json tools/generate-catalog.ts merge             -> catalog/index.json
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { ConnectorRegistry, isConnector } from '../packages/registry/src'

const root = resolve(__dirname, '..')
const outDir = join(root, 'catalog')
const perDir = join(outDir, 'connectors')
mkdirSync(perDir, { recursive: true })

async function main() {
  if (process.argv[2] === 'merge') {
    const files = readdirSync(perDir).filter((f) => f.endsWith('.json')).sort()
    const items = files.map((f) => {
      const d = JSON.parse(readFileSync(join(perDir, f), 'utf8'))
      return { name: d.name, displayName: d.displayName, description: d.description, logoUrl: d.logoUrl, categories: d.categories, version: d.version, group: d.group, requires: d.requires ?? [], actions: d.actions.length, triggers: d.triggers.length, auth: d.auth ? (Array.isArray(d.auth) ? d.auth.map((a: { type: string }) => a.type) : [d.auth.type]) : [] }
    })
    writeFileSync(join(outDir, 'index.json'), JSON.stringify({ total: items.length, generatedFrom: 'connectors/', items }, null, 1))
    mkdirSync(join(root, 'docs'), { recursive: true })
    const rows = items.map((i) => `| \`${i.name}\` | ${i.displayName} | ${i.group} | ${i.actions} | ${i.triggers} |`)
    writeFileSync(join(root, 'docs', 'CONNECTORS.md'), `# Catalogue des connecteurs\n\nGénéré par \`bun run catalog\` — ${items.length} connecteurs.\n\n| Nom | Affichage | Groupe | Actions | Triggers |\n|---|---|---|---|---|\n${rows.join('\n')}\n`)
    console.log(`index.json : ${items.length} connecteurs, ${items.reduce((n, i) => n + i.actions, 0)} actions, ${items.reduce((n, i) => n + i.triggers, 0)} triggers`)
    return
  }
  const start = Number(process.argv[2] ?? 0)
  const count = Number(process.argv[3] ?? 50)
  const registry = ConnectorRegistry.fromRepositoryRoot(root)
  const entries = registry.list().slice(start, start + count)
  const errors: Record<string, string> = existsSync(join(outDir, 'errors.json')) ? JSON.parse(readFileSync(join(outDir, 'errors.json'), 'utf8')) : {}
  for (const e of entries) {
    try {
      writeFileSync(join(perDir, `${e.name}.json`), JSON.stringify(await registry.describeLive(e.name, { resolveAssets: false })))
      delete errors[e.name]
    } catch (err) {
      errors[e.name] = err instanceof Error ? err.message.slice(0, 300) : String(err)
      console.error(`ECHEC ${e.name}: ${errors[e.name]}`)
    }
  }
  writeFileSync(join(outDir, 'errors.json'), JSON.stringify(errors, null, 1))
  console.log(`batch ${start}-${start + entries.length} ok`)
}
main().catch((e) => { console.error(e); process.exit(1) })
