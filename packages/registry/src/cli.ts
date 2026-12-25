#!/usr/bin/env node
import { resolve } from 'node:path'
import { ConnectorRegistry } from './registry'
import { ConnectorRuntime } from './runtime'
import { createRegistryServer } from './server'
import { Executor } from './executor'
import { egressFromEnv, limitsFromEnv } from './limits'
import { createMetrics } from './metrics'
import { authConfigFromEnv, createAuthenticator } from './auth'
import { PolicyEnforcer } from './policy'

const [command = 'help', ...rest] = process.argv.slice(2)
const root = resolve(process.env['CONNECTORS_ROOT'] ?? process.cwd())
const publicUrl = process.env['REGISTRY_PUBLIC_URL']
const registry = ConnectorRegistry.fromRepositoryRoot(root, {
  assetsBaseUrl: process.env['CONNECTORS_ASSETS_BASE_URL'] ?? (publicUrl ? `${publicUrl.replace(/\/$/, '')}/assets` : undefined),
})

async function main(): Promise<void> {
  if (command === 'list') {
    for (const e of registry.list()) console.log(`${e.name}\t${e.version}\t${e.group}`)
    console.error(`${registry.size} connecteurs`)
  } else if (command === 'describe' && rest[0]) {
    console.log(JSON.stringify(await registry.describe(rest[0]), null, 2))
  } else if (command === 'serve') {
    const port = Number(process.env['PORT'] ?? 4100)
    const inline = process.env['EXEC_MODE'] === 'inline'
    const executor = inline ? undefined : new Executor({ limits: limitsFromEnv(), egress: egressFromEnv(), onMetric: (e) => metrics.observe(e) })
    const metrics = createMetrics(executor)
    if (inline) console.error('ATTENTION : EXEC_MODE=inline — les connecteurs s\'exécutent sans isolation (développement uniquement)')
    const runtime = new ConnectorRuntime(registry, undefined, { executor, onMetric: (e) => metrics.observe(e) })
    const development = process.env['MODE'] === 'development'
    const authenticator = createAuthenticator(authConfigFromEnv(), { development })
    if (development && process.env['AUTH_MODE'] !== 'jwt') console.error('ATTENTION : authentification de développement (MODE=development) — ne pas utiliser en production')
    const server = createRegistryServer(runtime, {
      registryId: process.env['REGISTRY_ID'] ?? 'default',
      authenticator,
      policy: process.env['POLICY_FILE'] ? PolicyEnforcer.fromFile(process.env['POLICY_FILE']) : undefined,
      metrics,
      assetsDir: process.env['CONNECTORS_ASSETS_DIR'] ?? resolve(root, 'assets'),
    })
    server.listen(port, process.env['HOST'] ?? '0.0.0.0', () => console.error(`connector-registry : ${registry.size} connecteurs sur :${port}`))
    for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => server.close(() => process.exit(0)))
  } else {
    console.error('Usage: connector-registry <list | describe <nom> | serve>   (voir README : CONNECTORS_ROOT, PORT, AUTH_*, REGISTRY_ID, POLICY_FILE, EXEC_*)')
    process.exitCode = command === 'help' ? 0 : 1
  }
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1) })
