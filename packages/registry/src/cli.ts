#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { loadTelemetry } from './adapters'
import { authConfigFromEnv, createAuthenticator } from './auth'
import { buildRegistries, loadRegistryConfig, type RegistryConfig, type RegistryHandle } from './config'
import { createLock, generateSigningKeys, IntegrityGuard, loadLock, signLock, verifyLockSignature, writeLock } from './integrity'
import { egressFromEnv, limitsFromEnv } from './limits'
import { createMetrics } from './metrics'
import { PolicyEnforcer } from './policy'
import { createRegistryServer } from './server'

const [command = 'help', ...rest] = process.argv.slice(2)
const flag = (name: string) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : undefined }
const root = resolve(process.env['CONNECTORS_ROOT'] ?? process.cwd())
const development = process.env['MODE'] === 'development'

/** Configuration : fichier `--config` / REGISTRY_CONFIG, sinon un registre unique à partir de `connectors/` dans CONNECTORS_ROOT. */
function loadConfig(): { config: RegistryConfig; baseDir: string } {
  const file = flag('config') ?? process.env['REGISTRY_CONFIG']
  if (file) return loadRegistryConfig(resolve(file))
  const publicUrl = process.env['REGISTRY_PUBLIC_URL']
  return {
    baseDir: root,
    config: { registries: [{
      id: process.env['REGISTRY_ID'] ?? 'default', default: true,
      sources: [{ type: 'directory', path: existsSync(join(root, 'connectors')) ? 'connectors' : '.' }],
      policy: {}, limits: limitsFromEnv(), egress: egressFromEnv(),
      assets: { baseUrl: process.env['CONNECTORS_ASSETS_BASE_URL'], dir: process.env['CONNECTORS_ASSETS_DIR'] },
      catalog: existsSync(join(root, 'catalog', 'index.json')) ? 'catalog' : undefined,
      publicUrl,
    }] },
  }
}

function open(metrics?: ReturnType<typeof createMetrics>): RegistryHandle[] {
  const { config, baseDir } = loadConfig()
  return buildRegistries(config, { baseDir, isolate: process.env['EXEC_MODE'] !== 'inline', metrics, development })
}

function pickHandle(handles: RegistryHandle[]): RegistryHandle {
  const id = flag('registry')
  const h = id ? handles.find((x) => x.id === id) : (handles.find((x) => x.default) ?? handles[0])
  if (!h) throw new Error(`Registre inconnu : ${id}`)
  return h
}

async function main(): Promise<void> {
  if (command === 'list') {
    const h = pickHandle(open())
    for (const e of h.registry.listAll()) console.log(`${e.name}\t${e.version}\t${e.group}`)
    console.error(`${h.registry.size} connecteurs (${h.registry.listAll().length} versions) — registre ${h.id}`)
  } else if (command === 'describe' && rest[0]) {
    console.log(JSON.stringify(await pickHandle(open()).registry.describe(rest[0]), null, 2))
  } else if (command === 'serve') {
    const port = Number(process.env['PORT'] ?? 4100)
    const inline = process.env['EXEC_MODE'] === 'inline'
    const metrics = createMetrics()
    if (inline) console.error('ATTENTION : EXEC_MODE=inline — les connecteurs s\'exécutent sans isolation (développement uniquement)')
    const { config, baseDir } = loadConfig()
    const telemetry = config.telemetry ? loadTelemetry(config.telemetry, baseDir) : undefined
    const handles = open(metrics)
    const authenticator = createAuthenticator(authConfigFromEnv(), { development })
    if (development && process.env['AUTH_MODE'] !== 'jwt') console.error('ATTENTION : authentification de développement (MODE=development) — ne pas utiliser en production')
    const server = createRegistryServer(handles, {
      authenticator,
      policy: process.env['POLICY_FILE'] ? PolicyEnforcer.fromFile(process.env['POLICY_FILE']) : undefined,
      metrics,
      assetsDir: process.env['CONNECTORS_ASSETS_DIR'] ?? resolve(root, 'assets'),
    })
    server.listen(port, process.env['HOST'] ?? '0.0.0.0', () => console.error(`connector-registry : ${handles.map((h) => `${h.id}(${h.registry.size})`).join(', ')} sur :${port}`))
    for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => server.close(() => {
      // Les dernières traces partent avant l'arrêt ; un collecteur muet ne le bloque pas.
      void Promise.race([telemetry?.shutdown(), new Promise((r) => setTimeout(r, 3000))]).finally(() => process.exit(0))
    }))
  } else if (command === 'lock') {
    const [sub = ''] = rest
    const file = resolve(flag('out') ?? flag('lock') ?? 'registry.lock.json')
    if (sub === 'keygen') {
      const dir = resolve(flag('out') ?? 'keys')
      mkdirSync(dir, { recursive: true })
      const k = generateSigningKeys()
      writeFileSync(join(dir, 'lock.pub'), k.publicKeyPem)
      writeFileSync(join(dir, 'lock.key'), k.privateKeyPem, { mode: 0o600 })
      console.log(`Clés Ed25519 écrites dans ${dir} (conserver lock.key hors du dépôt)`)
    } else if (sub === 'create') {
      const h = pickHandle(open())
      const lock = createLock(h.registry, h.id)
      writeLock(file, lock)
      console.log(`${file} : ${lock.connectors.length} connecteurs (registre ${h.id})`)
    } else if (sub === 'sign') {
      const key = flag('key')
      if (!key) throw new Error('--key <clé privée PEM> requis')
      writeFileSync(`${file}.sig`, signLock(readFileSync(file), readFileSync(resolve(key), 'utf8')) + '\n')
      console.log(`${file}.sig écrit`)
    } else if (sub === 'verify') {
      const pub = flag('pub')
      const bytes = readFileSync(file)
      if (pub) {
        const ok = existsSync(`${file}.sig`) && verifyLockSignature(bytes, readFileSync(`${file}.sig`, 'utf8'), readFileSync(resolve(pub), 'utf8'))
        console.log(ok ? 'Signature valide' : 'SIGNATURE INVALIDE')
        if (!ok) process.exitCode = 1
      }
      const h = pickHandle(open())
      const problems = new IntegrityGuard(loadLock({ file })).verifyAll(h.registry)
      problems.forEach((p) => console.error(p))
      console.log(problems.length ? `${problems.length} écart(s)` : 'Intégrité conforme au manifeste')
      if (problems.length) process.exitCode = 1
    } else {
      console.error('Usage: lock <keygen|create|sign|verify> [--config f] [--registry id] [--out f] [--key f] [--pub f]')
      process.exitCode = 1
    }
  } else {
    console.error('Usage: connector-registry <list | describe <nom[@plage]> | serve | lock …>   [--config registry.yaml] (voir README)')
    process.exitCode = command === 'help' ? 0 : 1
  }
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1) })
