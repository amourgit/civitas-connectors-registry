import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  ApiKeyAuthenticator, buildRegistries, ConnectorRegistry, ConnectorRuntime, createLock, createRegistryServer, generateSigningKeys,
  hashConnector, IntegrityGuard, loadLock, loadRegistryConfig, signLock, verifyLockSignature, writeLock, type RegistryHandle,
} from '../src'

// Les connecteurs générés vivent sous le paquet pour résoudre `@civitas/connector-sdk` depuis ses dépendances.
const work = join(__dirname, 'fixtures', 'generated')
const workerEntry = join(__dirname, '..', 'dist', 'src', 'worker.js')

function makeConnector(root: string, dirName: string, name: string, version: string, extra = '') {
  const dir = join(root, dirName)
  mkdirSync(join(dir, 'dist', 'src'), { recursive: true })
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: `@civitas/connector-${name}`, version, main: './dist/src/index.js' }))
  writeFileSync(join(dir, 'dist', 'src', 'index.js'), `
const { createConnector, createAction, Property } = require('@civitas/connector-sdk')
const hello = createAction({ name: 'hello', displayName: 'Hello', description: 'salue', props: {}, async run() { return { who: '${name}', version: '${version}' ${extra} } } })
exports.c = createConnector({ displayName: '${name}', logoUrl: 'asset:logos/x.png', authors: [], auth: undefined, actions: [hello], triggers: [] })
`)
  return dir
}

let root = ''
beforeAll(() => { mkdirSync(work, { recursive: true }); root = mkdtempSync(join(work, 'run-')) })
afterAll(() => rmSync(root, { recursive: true, force: true }))

describe('versions de connecteurs côte à côte', () => {
  it('résout la dernière stable, une plage semver ou une version exacte', async () => {
    const src = join(root, 'versions')
    makeConnector(src, 'multi-1.0', 'multi', '1.0.0')
    makeConnector(src, 'multi-1.5', 'multi', '1.5.0')
    makeConnector(src, 'multi-2.0', 'multi', '2.0.0')
    makeConnector(src, 'multi-2.1b', 'multi', '2.1.0-beta.1')
    const registry = ConnectorRegistry.fromDirectories([src])
    expect(registry.size).toBe(1)
    expect(registry.versionsOf('multi')).toEqual(['2.1.0-beta.1', '2.0.0', '1.5.0', '1.0.0'])
    expect(registry.resolve('multi').version).toBe('2.0.0')
    expect(registry.resolve('multi@^1').version).toBe('1.5.0')
    expect(registry.resolve('multi@1.0.0').version).toBe('1.0.0')
    expect(registry.resolve('multi@2.1.0-beta.1').version).toBe('2.1.0-beta.1')
    expect(() => registry.resolve('multi@^3')).toThrowError(/Aucune version/)
    expect(() => registry.resolve('multi@pas-une-plage')).toThrowError(/invalide/)
    const runtime = new ConnectorRuntime(registry)
    expect((await runtime.executeAction({ connector: 'multi@^1', action: 'hello' })).output).toMatchObject({ version: '1.5.0' })
    expect((await runtime.executeAction({ connector: 'multi', action: 'hello' })).output).toMatchObject({ version: '2.0.0' })
  })
})

describe('plusieurs registres dans un même binaire', () => {
  let handles: RegistryHandle[] = []
  let base = ''
  let server: ReturnType<typeof createRegistryServer>
  const h = { 'x-api-key': 'k', 'content-type': 'application/json' }
  const get = (path: string) => fetch(`${base}${path}`, { headers: h })

  beforeAll(async () => {
    const dir = join(root, 'multi')
    makeConnector(join(dir, 'core'), 'alpha', 'alpha', '1.0.0')
    makeConnector(join(dir, 'core'), 'beta', 'beta', '1.0.0')
    makeConnector(join(dir, 'edu'), 'beta', 'beta', '2.0.0')
    makeConnector(join(dir, 'edu'), 'gamma', 'gamma', '1.0.0')
    writeFileSync(join(dir, 'registry.yaml'), `
registries:
  - id: civitas-core
    default: true
    sources: [{ type: directory, path: core }]
    policy: { deny: ["beta"] }
  - id: egen-edu
    sources: [{ type: directory, path: edu }]
    limits: { timeoutMs: 5000 }
`)
    const { config, baseDir } = loadRegistryConfig(join(dir, 'registry.yaml'))
    handles = buildRegistries(config, { baseDir, isolate: false, development: true })
    server = createRegistryServer(handles, { authenticator: new ApiKeyAuthenticator('k'), audit: () => undefined })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())))

  it('sert des catalogues et des politiques distincts', async () => {
    const regs = await (await get('/v1/registries')).json() as { items: Array<{ id: string; default: boolean; connectors: number }> }
    expect(regs.items).toEqual([{ id: 'civitas-core', default: true, connectors: 1, versions: 1 }, { id: 'egen-edu', default: false, connectors: 2, versions: 2 }])
    const names = async (p: string) => ((await (await get(p)).json()) as { items: Array<{ name: string }> }).items.map((i) => i.name)
    expect(await names('/v1/connectors')).toEqual(['alpha'])
    expect(await names('/v1/registries/civitas-core/connectors')).toEqual(['alpha'])
    expect(await names('/v1/registries/egen-edu/connectors')).toEqual(['beta', 'gamma'])
    expect((await get('/v1/registries/civitas-core/connectors/beta')).status).toBe(404)
    expect((await get('/v1/registries/inconnu/connectors')).status).toBe(404)
  })

  it("exécute dans le registre demandé (même nom, versions différentes selon le registre)", async () => {
    const r = await fetch(`${base}/v1/registries/egen-edu/connectors/beta/actions/hello:run`, { method: 'POST', headers: h, body: '{}' })
    expect(((await r.json()) as { output: { version: string } }).output.version).toBe('2.0.0')
  })

  it('recharge les sources sans redémarrer (admin) et prend en compte une nouvelle version', async () => {
    makeConnector(join(root, 'multi', 'edu'), 'gamma2', 'gamma', '1.1.0')
    expect(await (await get('/v1/registries/egen-edu/connectors/gamma')).json()).toMatchObject({ version: '1.0.0' })
    const res = await fetch(`${base}/v1/registries/egen-edu:reload`, { method: 'POST', headers: h, body: '{}' })
    expect(await res.json()).toMatchObject({ id: 'egen-edu', connectors: 2, versions: 3 })
    expect(await (await get('/v1/registries/egen-edu/connectors/gamma')).json()).toMatchObject({ version: '1.1.0', versions: ['1.1.0', '1.0.0'] })
    expect((await get('/v1/registries/egen-edu/connectors/gamma@%5E1.0.0')).status).toBe(200)
  })

  it('refuse une configuration invalide', () => {
    const bad = join(root, 'bad.yaml')
    writeFileSync(bad, 'registries:\n  - { id: "Pas Valide", sources: [] }\n')
    expect(() => loadRegistryConfig(bad)).toThrowError(/Configuration invalide/)
    writeFileSync(bad, 'registries:\n  - { id: a, sources: [{type: directory, path: x}] }\n  - { id: a, sources: [{type: directory, path: y}] }\n')
    expect(() => loadRegistryConfig(bad)).toThrowError(/double/)
  })
})

describe('manifeste figé, intégrité et signature', () => {
  it('signe, vérifie, refuse la falsification', () => {
    const dir = join(root, 'lock1')
    makeConnector(dir, 'one', 'one', '1.0.0')
    const registry = ConnectorRegistry.fromDirectories([dir])
    const lockFile = join(dir, 'registry.lock.json')
    const bytes = writeLock(lockFile, createLock(registry, 'demo'))
    const keys = generateSigningKeys()
    const sig = signLock(bytes, keys.privateKeyPem)
    expect(verifyLockSignature(bytes, sig, keys.publicKeyPem)).toBe(true)
    expect(verifyLockSignature(Buffer.concat([bytes, Buffer.from(' ')]), sig, keys.publicKeyPem)).toBe(false)
    expect(verifyLockSignature(bytes, sig, generateSigningKeys().publicKeyPem)).toBe(false)
    writeFileSync(`${lockFile}.sig`, sig)
    expect(loadLock({ file: lockFile, publicKey: keys.publicKeyPem }).connectors).toHaveLength(1)
    expect(() => loadLock({ file: lockFile, publicKey: generateSigningKeys().publicKeyPem })).toThrowError(/invalide/)
    rmSync(`${lockFile}.sig`)
    expect(() => loadLock({ file: lockFile, publicKey: keys.publicKeyPem })).toThrowError(/absente/)
    expect(() => loadLock({ file: lockFile, requireSignature: true })).toThrowError(/clé publique/)
    expect(loadLock({ file: lockFile }).registry).toBe('demo')
  })

  it("n'admet que les connecteurs du manifeste et refuse un code modifié, même via un worker isolé", async () => {
    const dir = join(root, 'lock2')
    makeConnector(dir, 'listed', 'listed', '1.0.0')
    const first = ConnectorRegistry.fromDirectories([dir])
    const lock = createLock(first, 'demo')
    makeConnector(dir, 'intruder', 'intruder', '1.0.0') // ajouté après la génération du manifeste
    const guard = new IntegrityGuard(lock)
    const registry = new ConnectorRegistry({ admit: guard.admit, beforeLoad: guard.check })
    registry.scan(dir)
    expect(registry.has('listed')).toBe(true)
    expect(registry.has('intruder')).toBe(false)

    const { Executor } = await import('../src')
    const runtime = new ConnectorRuntime(registry, undefined, { executor: new Executor({ workerEntry }) })
    expect((await runtime.executeAction({ connector: 'listed', action: 'hello' })).output).toMatchObject({ who: 'listed' })
    expect(guard.verifyAll(registry)).toEqual([])

    // falsification du code compilé après la signature du manifeste
    const tampered = new IntegrityGuard(lock)
    const registry2 = new ConnectorRegistry({ admit: tampered.admit, beforeLoad: tampered.check })
    registry2.scan(dir)
    const before = hashConnector(join(dir, 'listed'))
    writeFileSync(join(dir, 'listed', 'dist', 'src', 'index.js'), "exports.c = require('child_process') && null\n")
    expect(hashConnector(join(dir, 'listed'))).not.toBe(before)
    const runtime2 = new ConnectorRuntime(registry2, undefined, { executor: new Executor({ workerEntry }) })
    await expect(runtime2.executeAction({ connector: 'listed', action: 'hello' })).rejects.toMatchObject({ code: 'INTEGRITY_ERROR' })
    expect(tampered.verifyAll(registry2)[0]).toMatch(/ne correspond pas/)
  })
})
