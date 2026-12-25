import type { AddressInfo } from 'node:net'
import { math } from '@civitas/connector-math-helper'
import { textHelper } from '@civitas/connector-text-helper'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ApiKeyAuthenticator, ConnectorRegistry, ConnectorRuntime, createRegistryServer, RegistryError } from '../src'
import path from 'node:path'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'

function countConnectors(root: string): number {
  let n = 0
  for (const g of ['core', 'community', 'custom']) {
    const d = path.join(root, 'connectors', g)
    if (existsSync(d)) n += readdirSync(d).filter((x) => existsSync(path.join(d, x, 'package.json'))).length
  }
  return n
}

const repoRoot = path.resolve(__dirname, '../../..')

describe('discovery', () => {
  it('découvre tous les connecteurs du dépôt sans les charger', () => {
    const registry = ConnectorRegistry.fromRepositoryRoot(repoRoot)
    expect(registry.size).toBe(countConnectors(repoRoot))
    expect(registry.has('slack')).toBe(true)
    expect(registry.has('math-helper')).toBe(true)
    expect(registry.list().find((e) => e.name === 'slack')?.packageName).toBe('@civitas/connector-slack')
  })
})

describe('production (dist + catalogue statique)', () => {
  const registry = ConnectorRegistry.fromRepositoryRoot(repoRoot)
  it('liste tous les résumés sans charger les connecteurs', async () => {
    expect((await registry.summaries()).length).toBe(registry.size)
  })
  it('décrit depuis le catalogue et en direct de façon identique', async () => {
    const fromCatalog = await registry.describe('slack')
    const live = await registry.describeLive('slack')
    expect(fromCatalog.actions.length).toBe(live.actions.length)
    expect(fromCatalog.displayName).toBe(live.displayName)
  })
  it('exécute une action d\'un connecteur compilé', async () => {
    const r = await new ConnectorRuntime(registry).executeAction({ connector: 'math-helper', action: 'addition_math', input: { first_number: 1, second_number: 2 } })
    expect(r.output).toBe(3)
  })
})

describe('runtime', () => {
  const registry = new ConnectorRegistry({ assetsBaseUrl: 'https://assets.example.org/c/' })
  registry.register('math-helper', math)
  registry.register('text-helper', textHelper)
  const runtime = new ConnectorRuntime(registry)

  it('décrit un connecteur en JSON sérialisable', async () => {
    const d = await registry.describe('math-helper')
    expect(d.actions.map((a) => a.name)).toContain('addition_math')
    expect(JSON.stringify(d).length).toBeGreaterThan(100)
    expect(d.logoUrl.startsWith('https://assets.example.org/c/')).toBe(true)
  })

  it('exécute une action', async () => {
    const r = await runtime.executeAction({ connector: 'math-helper', action: 'addition_math', input: { first_number: 2, second_number: 40 } })
    expect(r.output).toBe(42)
  })

  it('refuse une entrée incomplète', async () => {
    await expect(runtime.executeAction({ connector: 'math-helper', action: 'addition_math', input: { first_number: 2 } })).rejects.toMatchObject({ code: 'INVALID_INPUT' })
  })

  it('signale connecteur et action inconnus', async () => {
    await expect(runtime.executeAction({ connector: 'nope', action: 'x' })).rejects.toBeInstanceOf(RegistryError)
    await expect(runtime.executeAction({ connector: 'math-helper', action: 'nope' })).rejects.toMatchObject({ code: 'ACTION_NOT_FOUND' })
  })
})

describe('API HTTP', () => {
  const registry = new ConnectorRegistry()
  registry.register('math-helper', math)
  const server = createRegistryServer(new ConnectorRuntime(registry), { authenticator: new ApiKeyAuthenticator('secret'), audit: () => undefined })
  let base = ''
  beforeAll(async () => {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())))

  it('sert les logos et une icône par défaut, sans sortir du dossier', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'assets-'))
    mkdirSync(path.join(dir, 'logos'))
    writeFileSync(path.join(dir, 'logos', '_default.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>')
    writeFileSync(path.join(dir, 'logos', 'demo.png'), 'png')
    const srv = createRegistryServer(new ConnectorRuntime(registry), { authenticator: new ApiKeyAuthenticator('secret'), assetsDir: dir, audit: () => undefined })
    await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve))
    const b = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`
    try {
      const auth = { headers: { 'x-api-key': 'secret' } }
      expect((await fetch(`${b}/assets/logos/demo.png`)).status).toBe(401)
      const ok = await fetch(`${b}/assets/logos/demo.png`, auth)
      expect([ok.status, ok.headers.get('content-type')]).toEqual([200, 'image/png'])
      const fallback = await fetch(`${b}/assets/logos/inconnu.png`, auth)
      expect([fallback.status, fallback.headers.get('content-type')]).toEqual([200, 'image/svg+xml'])
      expect((await fetch(`${b}/assets/..%2F..%2Fetc%2Fpasswd`, auth)).status).not.toBe(200)
    } finally {
      await new Promise<void>((resolve) => srv.close(() => resolve()))
    }
  })

  it('/healthz est public', async () => {
    expect((await fetch(`${base}/healthz`)).status).toBe(200)
  })
  it('exige une authentification et répond en problem+json', async () => {
    const res = await fetch(`${base}/v1/connectors`)
    expect(res.status).toBe(401)
    expect(res.headers.get('content-type')).toContain('application/problem+json')
    const body = await res.json() as { code: string; status: number; requestId: string }
    expect([body.code, body.status, typeof body.requestId]).toEqual(['UNAUTHORIZED', 401, 'string'])
  })
  it('liste, décrit et exécute', async () => {
    const h = { 'x-api-key': 'secret', 'content-type': 'application/json' }
    const list = await (await fetch(`${base}/v1/connectors`, { headers: h })).json() as { total: number }
    expect(list.total).toBe(1)
    const run = await fetch(`${base}/v1/connectors/math-helper/actions/multiplication_math:run`, { method: 'POST', headers: h, body: JSON.stringify({ input: { first_number: 6, second_number: 7 } }) })
    expect(((await run.json()) as { output: number }).output).toBe(42)
    expect((await fetch(`${base}/v1/connectors/zzz`, { headers: h })).status).toBe(404)
    const detail = await (await fetch(`${base}/v1/connectors/math-helper`, { headers: h })).json() as { availability: { status: string }; requires: string[] }
    expect(detail.availability.status).toBe('available')
    expect(Array.isArray(detail.requires)).toBe(true)
    const onlyUnavailable = await (await fetch(`${base}/v1/connectors?available=false`, { headers: h })).json() as { total: number }
    expect(onlyUnavailable.total).toBe(0)
    expect((await fetch(`${base}/connectors`, { headers: h })).status).toBe(404)
  })
})
