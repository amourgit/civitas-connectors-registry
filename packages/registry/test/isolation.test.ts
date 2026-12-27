import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import type { HostPorts } from '@civitas/connector-sdk'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ConnectorRegistry, ConnectorRuntime, createInMemoryPorts, Executor, type ExecutionLimits } from '../src'

const fixtures = join(__dirname, 'fixtures', 'connectors')
const workerEntry = join(__dirname, '..', 'dist', 'src', 'worker.js')

function setup(limits: Partial<ExecutionLimits> = {}, egress = {}, portsOptions: Parameters<typeof createInMemoryPorts>[0] = {}, logs: string[] = []) {
  const registry = ConnectorRegistry.fromDirectories([fixtures])
  const base = createInMemoryPorts(portsOptions)
  const ports: HostPorts = { ...base, log: { info: (m, f) => logs.push(JSON.stringify({ m, f })), warn: (m) => logs.push(m), error: (m) => logs.push(m) } }
  const executor = new Executor({ limits, egress, workerEntry })
  return { runtime: new ConnectorRuntime(registry, () => ports, { executor }), executor, ports }
}

describe('exécution isolée', () => {
  it('exécute une action dans un processus enfant, avec le secret transmis par IPC', async () => {
    const { runtime } = setup()
    const r = await runtime.executeAction({ connector: 'abuse', action: 'echo', auth: 'secret-value-123', input: { text: 'salut' } })
    expect(r.output).toMatchObject({ text: 'salut', hasAuth: true })
  })

  it("ne transmet pas l'environnement du processus parent", async () => {
    process.env['SUPER_SECRET_TOKEN'] = 'nope'
    const { runtime } = setup()
    const r = await runtime.executeAction({ connector: 'abuse', action: 'env' })
    expect((r.output as { keys: string[] }).keys).not.toContain('SUPER_SECRET_TOKEN')
    delete process.env['SUPER_SECRET_TOKEN']
  })

  it('arrête une boucle infinie au délai demandé (TIMEOUT)', async () => {
    const { runtime } = setup({ timeoutMs: 5000 })
    const started = Date.now()
    await expect(runtime.executeAction({ connector: 'abuse', action: 'spin', timeoutMs: 700 })).rejects.toMatchObject({ code: 'TIMEOUT', httpStatus: 504 })
    expect(Date.now() - started).toBeLessThan(4000)
  })

  it('plafonne le délai demandé par l’appelant', async () => {
    const { runtime } = setup({ timeoutMs: 5000, maxTimeoutMs: 600 })
    await expect(runtime.executeAction({ connector: 'abuse', action: 'sleep', input: { ms: 3000 }, timeoutMs: 60_000 })).rejects.toMatchObject({ code: 'TIMEOUT' })
  })

  it('coupe un connecteur qui dépasse sa mémoire (MEMORY_LIMIT)', async () => {
    const { runtime } = setup({ memoryMb: 48, timeoutMs: 20_000 })
    await expect(runtime.executeAction({ connector: 'abuse', action: 'hog' })).rejects.toMatchObject({ code: 'MEMORY_LIMIT' })
  }, 40_000)

  it('refuse une sortie trop volumineuse (OUTPUT_TOO_LARGE)', async () => {
    const { runtime } = setup({ maxOutputBytes: 100_000 })
    await expect(runtime.executeAction({ connector: 'abuse', action: 'big', input: { bytes: 500_000 } })).rejects.toMatchObject({ code: 'OUTPUT_TOO_LARGE' })
    const ok = await runtime.executeAction({ connector: 'abuse', action: 'big', input: { bytes: 1000 } })
    expect((ok.output as { data: string }).data.length).toBe(1000)
  })

  it('refuse une entrée trop volumineuse avant de lancer un processus (INPUT_TOO_LARGE)', async () => {
    const { runtime } = setup({ maxInputBytes: 10_000 })
    await expect(runtime.executeAction({ connector: 'abuse', action: 'echo', auth: 'secret-value-123', input: { text: 'x'.repeat(50_000) } })).rejects.toMatchObject({ code: 'INPUT_TOO_LARGE', httpStatus: 413 })
  })

  it('signale un worker qui plante (WORKER_CRASHED) et un rejet non géré', async () => {
    const { runtime } = setup()
    await expect(runtime.executeAction({ connector: 'abuse', action: 'crash' })).rejects.toMatchObject({ code: 'WORKER_CRASHED' })
    await expect(runtime.executeAction({ connector: 'abuse', action: 'rejection' })).rejects.toMatchObject({ code: 'EXECUTION_FAILED', message: expect.stringContaining('rejet') })
  })

  it('applique la contre-pression : 429 quand la file est pleine', async () => {
    const { runtime } = setup({ maxConcurrent: 1, maxQueue: 0 })
    const first = runtime.executeAction({ connector: 'abuse', action: 'sleep', input: { ms: 800 } })
    await new Promise((r) => setTimeout(r, 150))
    await expect(runtime.executeAction({ connector: 'abuse', action: 'sleep', input: { ms: 10 } })).rejects.toMatchObject({ code: 'TOO_MANY_REQUESTS', httpStatus: 429 })
    await first
  })

  it('met en file puis exécute quand la file le permet', async () => {
    const { runtime, executor } = setup({ maxConcurrent: 1, maxQueue: 5 })
    const results = await Promise.all([1, 2, 3].map((i) => runtime.executeAction({ connector: 'abuse', action: 'sleep', input: { ms: 100 * i } })))
    expect(results).toHaveLength(3)
    expect(executor.inflight).toBe(0)
    expect(executor.queued).toBe(0)
  })

  it('annule l’exécution quand l’appelant se déconnecte (CANCELLED)', async () => {
    const { runtime, executor } = setup()
    const controller = new AbortController()
    const run = runtime.executeAction({ connector: 'abuse', action: 'sleep', input: { ms: 10_000 }, signal: controller.signal })
    setTimeout(() => controller.abort(), 300)
    await expect(run).rejects.toMatchObject({ code: 'CANCELLED' })
    expect(executor.inflight).toBe(0)
  })

  it('donne au connecteur un kv partagé via le parent', async () => {
    const { runtime } = setup()
    await runtime.executeAction({ connector: 'abuse', action: 'counter' })
    const r = await runtime.executeAction({ connector: 'abuse', action: 'counter' })
    expect(r.output).toEqual({ n: 2 })
  })

  it('rend l’exécution idempotente par clé', async () => {
    const { runtime } = setup()
    const a = await runtime.executeAction({ connector: 'abuse', action: 'counter', idempotencyKey: 'k1' })
    const b = await runtime.executeAction({ connector: 'abuse', action: 'counter', idempotencyKey: 'k1' })
    expect(b.replayed).toBe(true)
    expect(b.output).toEqual(a.output)
    await expect(runtime.executeAction({ connector: 'abuse', action: 'echo', auth: 'secret-value-123', input: { text: 'a' }, idempotencyKey: 'k2' })).resolves.toBeTruthy()
    await expect(runtime.executeAction({ connector: 'abuse', action: 'echo', auth: 'secret-value-123', input: { text: 'b' }, idempotencyKey: 'k2' })).rejects.toMatchObject({ code: 'INVALID_INPUT' })
  })
})

describe('secrets', () => {
  it("masque le secret dans l'erreur et dans les journaux", async () => {
    const logs: string[] = []
    const { runtime } = setup({}, {}, {}, logs)
    const secret = 'sk-live-ABCDEFGH12345678'
    let message = ''
    try { await runtime.executeAction({ connector: 'abuse', action: 'leak', auth: secret }) } catch (e) { message = (e as Error).message }
    expect(message).toContain('[REDACTED]')
    expect(message).not.toContain(secret)
    expect(logs.join('\n')).toContain('[REDACTED]')
    expect(logs.join('\n')).not.toContain(secret)
  })
})

describe('réseau sortant (SSRF)', () => {
  let server: Server
  let port = 0
  let hits = 0
  beforeAll(async () => {
    server = createServer((_req, res) => { hits++; res.end('interne') })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    port = (server.address() as AddressInfo).port
  })
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())))

  it('bloque une adresse locale par défaut', async () => {
    const { runtime } = setup()
    hits = 0
    await expect(runtime.executeAction({ connector: 'abuse', action: 'fetch_url', input: { url: `http://127.0.0.1:${port}/` } })).rejects.toMatchObject({ code: 'EXECUTION_FAILED' })
    expect(hits).toBe(0)
  })

  it('bloque localhost (résolution DNS) et les métadonnées cloud', async () => {
    const { runtime } = setup()
    hits = 0
    await expect(runtime.executeAction({ connector: 'abuse', action: 'fetch_url', input: { url: `http://localhost:${port}/` } })).rejects.toBeTruthy()
    await expect(runtime.executeAction({ connector: 'abuse', action: 'fetch_url', input: { url: 'http://169.254.169.254/latest/meta-data/' } })).rejects.toBeTruthy()
    expect(hits).toBe(0)
  })

  it('autorise une destination interne listée explicitement', async () => {
    const { runtime } = setup({}, { allow: [`127.0.0.1:${port}`] })
    hits = 0
    const r = await runtime.executeAction({ connector: 'abuse', action: 'fetch_url', input: { url: `http://127.0.0.1:${port}/` } })
    expect(r.output).toMatchObject({ status: 200, body: 'interne' })
    expect(hits).toBe(1)
  })

  it('autorise le réseau interne quand l’hôte le déclare (port http:internal)', async () => {
    const { runtime } = setup({}, {}, { internalHttp: true })
    const r = await runtime.executeAction({ connector: 'abuse', action: 'fetch_url', input: { url: `http://127.0.0.1:${port}/` } })
    expect(r.output).toMatchObject({ status: 200 })
  })
})

describe('chemin de production : connecteurs réels, worker, API et métriques', () => {
  it('exécute un vrai connecteur compilé dans un worker et expose /metrics', async () => {
    const { createRegistryServer, createMetrics, ApiKeyAuthenticator } = await import('../src')
    const registry = ConnectorRegistry.fromRepositoryRoot(join(__dirname, '..', '..', '..'))
    const executor = new Executor({ workerEntry, onMetric: (e) => metrics.observe(e) })
    const metrics = createMetrics(executor)
    const runtime = new ConnectorRuntime(registry, () => createInMemoryPorts(), { executor })
    const server = createRegistryServer(runtime, { authenticator: new ApiKeyAuthenticator('k'), metrics, audit: () => undefined })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    const h = { 'x-api-key': 'k', 'content-type': 'application/json' }
    try {
      const run = await fetch(`${base}/v1/connectors/math-helper/actions/addition_math:run`, { method: 'POST', headers: { ...h, 'x-request-id': 'req-42' }, body: JSON.stringify({ input: { first_number: 40, second_number: 2 } }) })
      const body = await run.json() as { output: number; requestId: string }
      expect([run.status, body.output, body.requestId]).toEqual([200, 42, 'req-42'])
      const bad = await fetch(`${base}/v1/connectors/math-helper/actions/addition_math:run`, { method: 'POST', headers: h, body: JSON.stringify({ input: { first_number: 1 } }) })
      expect(bad.status).toBe(400)
      expect((await fetch(`${base}/metrics`)).status).toBe(401)
      const text = await (await fetch(`${base}/metrics`, { headers: h })).text()
      expect(text).toContain('registry_executions_total{registry="default",connector="math-helper",kind="action",status="ok"} 1')
      expect(text).toContain('registry_executions_inflight 0')
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
  })
})
