#!/usr/bin/env node
// Génère un nouveau connecteur conforme au contrat du registre.
//   node tools/create-connector.mjs <nom-en-kebab> [--group custom|community|core] [--display "Nom affiché"]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const name = args.find((a) => !a.startsWith('--'))
const opt = (flag, def) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : def }
if (!name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) { console.error('Usage: create-connector <nom-kebab> [--group custom] [--display "Nom"]'); process.exit(1) }
const group = opt('--group', 'custom')
if (!['custom', 'community', 'core'].includes(group)) { console.error('--group doit valoir custom, community ou core'); process.exit(1) }
const dir = join(root, 'connectors', group, name)
if (existsSync(dir)) { console.error(`Existe déjà : ${dir}`); process.exit(1) }
const camel = name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
const display = opt('--display', name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '))
const write = (rel, content) => { const f = join(dir, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, content) }

write('package.json', JSON.stringify({
  name: `@civitas/connector-${name}`, version: '0.0.1', main: './dist/src/index.js', types: './dist/src/index.d.ts',
  dependencies: { '@civitas/connector-common': 'workspace:*', '@civitas/connector-sdk': 'workspace:*', '@civitas/connector-types': 'workspace:*', '@civitas/connector-utils': 'workspace:*', tslib: '2.6.2' },
  devDependencies: { vitest: '5.0.5' },
  scripts: { build: 'tsc -p tsconfig.lib.json && cp package.json dist/', test: 'vitest run --passWithNoTests' },
}, null, 2) + '\n')
write('tsconfig.json', `{
  "extends": "../../../tsconfig.base.json",
  "files": [],
  "include": [],
  "references": [{ "path": "./tsconfig.lib.json" }],
  "compilerOptions": { "forceConsistentCasingInFileNames": true, "strict": true, "noImplicitReturns": true, "noFallthroughCasesInSwitch": true }
}
`)
write('tsconfig.lib.json', `{
  "extends": "./tsconfig.json",
  "compilerOptions": { "module": "commonjs", "rootDir": ".", "baseUrl": ".", "paths": {}, "outDir": "./dist", "declaration": true, "declarationMap": true, "types": ["node"] },
  "exclude": ["src/**/*.spec.ts", "src/**/*.test.ts"],
  "include": ["src/**/*.ts"]
}
`)
write('vitest.config.ts', `import path from 'path'
import { defineConfig } from 'vitest/config'

const repoRoot = path.resolve(__dirname, '../../..')

export default defineConfig({
  test: { globals: true, environment: 'node' },
  resolve: {
    alias: {
      '@civitas/connector-sdk': path.resolve(repoRoot, 'packages/sdk/src/index.ts'),
      '@civitas/connector-common': path.resolve(repoRoot, 'packages/common/src/index.ts'),
      '@civitas/connector-types': path.resolve(repoRoot, 'packages/types/src/index.ts'),
      '@civitas/connector-utils': path.resolve(repoRoot, 'packages/utils/src/index.ts'),
    },
  },
})
`)
// L'authentification vit dans lib/auth.ts : jamais d'import depuis index.ts (évite les dépendances circulaires).
write('src/lib/auth.ts', `import { ConnectorAuth } from '@civitas/connector-sdk'

export const ${camel}Auth = ConnectorAuth.SecretText({
  displayName: 'Clé API',
  description: 'Clé API du service ${display}.',
  required: true,
})
`)
write('src/lib/common/client.ts', `import { httpClient, HttpMethod } from '@civitas/connector-common'

export const BASE_URL = 'https://api.example.com/v1'

export async function api<T>(params: { token: string; method: HttpMethod; path: string; body?: unknown; query?: Record<string, string> }): Promise<T> {
  const res = await httpClient.sendRequest<T>({
    method: params.method,
    url: BASE_URL + params.path,
    headers: { Authorization: \`Bearer \${params.token}\` },
    body: params.body,
    queryParams: params.query,
  })
  return res.body
}
`)
write('src/lib/actions/ping.ts', `import { createAction } from '@civitas/connector-sdk'
import { ${camel}Auth } from '../auth'

export const ping = createAction({
  auth: ${camel}Auth,
  name: 'ping',
  displayName: 'Ping',
  description: 'Action d\\'exemple : renvoie "pong".',
  props: {},
  async run() {
    return { message: 'pong' }
  },
})
`)
write('src/index.ts', `import { createConnector, ConnectorCategory } from '@civitas/connector-sdk'
import { ping } from './lib/actions/ping'
import { ${camel}Auth } from './lib/auth'

export { ${camel}Auth }

export const ${camel} = createConnector({
  displayName: '${display}',
  description: 'Connecteur ${display}.',
  auth: ${camel}Auth,
  logoUrl: 'https://cdn.activepieces.com/pieces/${name}.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: [],
  actions: [ping],
  triggers: [],
})
`)
write('test/ping.test.ts', `import { createMockActionContext } from '@civitas/connector-sdk'
import { ping } from '../src/lib/actions/ping'

describe('${display} / ping', () => {
  it('renvoie pong', async () => {
    const result = await ping.run(createMockActionContext({ propsValue: {} }) as never)
    expect(result).toEqual({ message: 'pong' })
  })
})
`)
write('README.md', `# ${display}

Connecteur \`@civitas/connector-${name}\` du registre.

- Authentification : \`src/lib/auth.ts\`
- Actions : \`src/lib/actions/\` (un fichier par action)
- Triggers : \`src/lib/triggers/\`
- Appels HTTP : \`src/lib/common/\` (utiliser \`httpClient\` de \`@civitas/connector-common\`)
`)
console.log(`Connecteur créé : connectors/${group}/${name}\nEnsuite : bun install && node tools/sync-paths.mjs && bun run --cwd connectors/${group}/${name} build`)
