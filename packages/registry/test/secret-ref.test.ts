import type { AddressInfo } from 'node:net'
import type { Server } from 'node:http'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ApiKeyAuthenticator, ConnectorRegistry, ConnectorRuntime, createInMemoryPorts, createRegistryServer, Executor, PolicyEnforcer } from '../src'

const vault = { 'abuse/key': 'valeur-du-coffre-123', 'autre/key': 'valeur-interdite-456' }
let server: Server
let base = ''

beforeAll(async () => {
  const registry = ConnectorRegistry.fromDirectories([join(__dirname, 'fixtures', 'connectors')])
  const ports = createInMemoryPorts({ secrets: vault })
  const runtime = new ConnectorRuntime(registry, () => ports, { executor: new Executor({ workerEntry: join(__dirname, '..', 'dist', 'src', 'worker.js') }) })
  server = createRegistryServer(runtime, {
    authenticator: new ApiKeyAuthenticator('k'), audit: () => undefined,
    policy: new PolicyEnforcer({
      default: { secrets: [{ ref: '*', connectors: ['*'] }] },
      clients: { 'api-key': { secrets: [{ ref: 'abuse/*', connectors: ['abuse'], operations: ['echo', 'counter'] }] } },
    }),
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
afterAll(() => new Promise<void>((r) => server.close(() => r())))

const run = async (action: string, auth: unknown, input: unknown = { text: 't' }) => {
  const res = await fetch(`${base}/v1/connectors/abuse/actions/${action}:run`, { method: 'POST', headers: { 'x-api-key': 'k' }, body: JSON.stringify({ auth, input }) })
  return { status: res.status, body: await res.text() }
}

describe('auth.secretRef', () => {
  it('résout un secret autorisé sans le renvoyer à l’appelant', async () => {
    const r = await run('echo', { secretRef: 'abuse/key' })
    expect(r.status).toBe(200)
    expect(r.body).toContain('"hasAuth":true')
    expect(r.body).not.toContain(vault['abuse/key'])
  })

  it('refuse un secret, une opération non octroyés, et ignore les octrois de `default`', async () => {
    expect((await run('echo', { secretRef: 'autre/key' })).status).toBe(403)
    expect((await run('leak', { secretRef: 'abuse/key' })).status).toBe(403)
    expect((await run('echo', { secretRef: 'inexistant' })).status).toBe(403)
  })

  it('refuse une référence mélangée à d’autres champs', async () => {
    expect((await run('echo', { secretRef: 'abuse/key', url: 'https://ailleurs.example' })).status).toBe(400)
  })

  it('masque une erreur du coffre', async () => {
    const r = await run('echo', { secretRef: 'abuse/absent' })
    expect(r.status).toBe(502)
    expect(r.body).toContain('Secret indisponible')
    expect(r.body).not.toContain('Secret inconnu')
  })

  it('exclut custom_api_call tant qu’il n’est pas listé', () => {
    const policy = new PolicyEnforcer({ clients: { c: { secrets: [{ ref: '*', connectors: ['x'] }] } } })
    const principal = { client: 'c', scopes: new Set<string>() }
    expect(() => policy.assertSecret(principal, 'r', 'x', 'send')).not.toThrow()
    expect(() => policy.assertSecret(principal, 'r', 'x', 'custom_api_call')).toThrow('ne peut pas')
  })
})
