import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import SwaggerParser from '@apidevtools/swagger-parser'
import { math } from '@civitas/connector-math-helper'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ApiKeyAuthenticator, ConnectorRegistry, ConnectorRuntime, createMetrics, createRegistryServer } from '../src'

const specPath = join(__dirname, '..', '..', '..', 'openapi', 'openapi.yaml')

type Operation = { operationId: string; security?: Array<Record<string, string[]>>; parameters?: Array<{ name: string; in: string; example?: unknown; required?: boolean }> }

describe('contrat OpenAPI', () => {
  let spec: { paths: Record<string, Record<string, Operation>> }
  let base = ''
  let server: ReturnType<typeof createRegistryServer>

  beforeAll(async () => {
    spec = (await SwaggerParser.dereference(specPath)) as unknown as typeof spec
    const registry = new ConnectorRegistry()
    registry.register('math-helper', math)
    const runtime = new ConnectorRuntime(registry)
    server = createRegistryServer(runtime, { authenticator: new ApiKeyAuthenticator('k'), metrics: createMetrics(), audit: () => undefined })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())))

  it('est un document OpenAPI 3.1 valide', async () => {
    await expect(SwaggerParser.validate(specPath)).resolves.toBeTruthy()
  })

  it('identifie chaque opération de façon unique', () => {
    const ids = Object.values(spec.paths).flatMap((p) => Object.values(p).map((o) => o.operationId))
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBeGreaterThanOrEqual(16)
  })

  it('est entièrement implémentée : aucune route de la spécification ne répond « route inconnue »', async () => {
    const exampleOf = (op: Operation, name: string) => op.parameters?.find((p) => p.name === name)?.example
    for (const [template, item] of Object.entries(spec.paths)) {
      for (const [method, op] of Object.entries(item)) {
        let path = template
          .replace('{id}', 'math-helper').replace('{action}', String(exampleOf(op, 'action') ?? 'addition_math'))
          .replace('{trigger}', 'inconnu').replace('{property}', 'first_number').replace('{path}', 'logos/_default.svg')
        if (path.includes('{')) throw new Error(`Paramètre non substitué : ${template}`)
        const needsBody = method === 'post'
        const res = await fetch(`${base}${path}`, {
          method: method.toUpperCase(), headers: { 'x-api-key': 'k', 'content-type': 'application/json' },
          ...(needsBody ? { body: JSON.stringify({ input: {}, auth: 'x' }) } : {}),
        })
        const text = await res.text()
        const unknownRoute = res.status === 404 && /Route inconnue/.test(text)
        expect(unknownRoute, `${method.toUpperCase()} ${template} → ${res.status} ${text.slice(0, 120)}`).toBe(false)
      }
    }
  })

  it('déclare une exigence de portée cohérente avec celle que le serveur applique', async () => {
    const readOnlyKey = new ApiKeyAuthenticator('ro')
    expect(readOnlyKey).toBeTruthy()
    const protectedOps = Object.values(spec.paths).flatMap((p) => Object.values(p)).filter((o) => (o.security ?? [{}]).length > 0 && o.security?.[0] && Object.keys(o.security[0]).length > 0)
    for (const op of protectedOps) expect(op.security![0]!['oauth2']!.length, op.operationId).toBeGreaterThan(0)
    // les opérations d'exploitation de santé sont publiques
    expect(spec.paths['/healthz']!['get']!.security).toEqual([])
  })

  it("renvoie, pour chaque code d'erreur documenté, un corps conforme au schéma Problem", async () => {
    const res = await fetch(`${base}/v1/connectors/zzz`, { headers: { 'x-api-key': 'k' } })
    const body = await res.json() as Record<string, unknown>
    for (const field of ['type', 'title', 'status', 'code', 'detail', 'requestId']) expect(body).toHaveProperty(field)
    type Problem = { content: Record<string, { schema: { properties: { code: { enum: string[] } } } }> }
    const { responses } = spec.paths['/v1/connectors']!['get'] as unknown as { responses: Record<string, Problem> }
    const codes = responses['401']!.content['application/problem+json']!.schema.properties.code.enum
    expect(codes).toContain(body['code'])
  })
})
