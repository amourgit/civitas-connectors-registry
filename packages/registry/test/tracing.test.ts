import { join } from 'node:path'
import type { AddressInfo } from 'node:net'
import { trace } from '@opentelemetry/api'
import { describe, expect, it } from 'vitest'
import { ApiKeyAuthenticator, ConnectorRegistry, ConnectorRuntime, createRegistryServer, loadTelemetry } from '../src'

type Recorded = { name: string; attributes: Record<string, unknown>; status?: number; parent?: string }

describe('traces', () => {
  it('un span par exécution, rattaché à l’appelant, sans entrée ni secret', async () => {
    const spans: Recorded[] = []
    let header = ''
    // Traceur minimal : vérifie ce que le registre confie à l'API, sans SDK.
    trace.setGlobalTracerProvider({
      getTracer: () => ({
        startSpan: () => { throw new Error('inutilisé') },
        startActiveSpan: ((name: string, run: (span: unknown) => unknown) => {
          const rec: Recorded = { name, attributes: {} }
          spans.push(rec)
          const span = {
            setAttributes: (a: object) => Object.assign(rec.attributes, a),
            setAttribute: (k: string, v: unknown) => { rec.attributes[k] = v },
            setStatus: (s: { code: number }) => { rec.status = s.code },
            end: () => undefined,
          }
          return run(span)
        }) as never,
      }),
    })
    const registry = ConnectorRegistry.fromDirectories([join(__dirname, 'fixtures', 'connectors')])
    const server = createRegistryServer(new ConnectorRuntime(registry), { authenticator: new ApiKeyAuthenticator('k'), audit: () => undefined })
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    for (const [action, auth] of [['echo', 'secret-a'], ['leak', 'secret-b']] as const) {
      header = `req-${action}`
      await fetch(`${base}/v1/connectors/abuse/actions/${action}:run`, { method: 'POST', headers: { 'x-api-key': 'k', 'x-request-id': header }, body: JSON.stringify({ auth, input: { text: 'donnée-privée' } }) })
    }
    server.close()
    expect(spans.map((s) => s.name)).toEqual(['connector.action', 'connector.action'])
    expect(spans[0]?.attributes).toEqual({ 'connector.name': 'abuse', 'connector.kind': 'action', 'connector.operation': 'echo', 'request.id': 'req-echo' })
    expect(spans[1]).toMatchObject({ status: 2, attributes: { 'error.type': 'EXECUTION_FAILED' } })
    expect(JSON.stringify(spans)).not.toMatch(/secret-|donnée-privée/)
  })

  it('refuse de démarrer si l’adaptateur de télémétrie est introuvable', () => {
    expect(() => loadTelemetry({ adapter: './absent.js', options: {} }, __dirname)).toThrow('Télémétrie')
  })
})
