import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { exportJWK, generateKeyPair, SignJWT, type JWK, type KeyLike } from 'jose'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ConnectorRegistry, ConnectorRuntime, createRegistryServer, JwtAuthenticator, PolicyEnforcer, type AuditEvent } from '../src'
import { math } from '@civitas/connector-math-helper'
import { textHelper } from '@civitas/connector-text-helper'

const ISSUER = 'https://keycloak.test/realms/civitas'
const AUDIENCE = 'connector-registry'

type Key = { kid: string; privateKey: KeyLike; jwk: JWK }
async function newKey(kid: string): Promise<Key> {
  const { publicKey, privateKey } = await generateKeyPair('RS256')
  return { kid, privateKey, jwk: { ...(await exportJWK(publicKey)), kid, alg: 'RS256', use: 'sig' } }
}

describe('API v1 : authentification par jeton Keycloak, portées, politique et audit', () => {
  let jwks: Server, api: Server, base = '', jwksUri = ''
  let keys: Key[] = []
  let jwksDown = false
  const events: AuditEvent[] = []

  const sign = (key: Key, claims: Record<string, unknown> = {}, opts: { iss?: string; aud?: string; exp?: string | number; nbf?: number } = {}) => {
    const jwt = new SignJWT({ scope: 'connectors:read connectors:execute', azp: 'svc-agents', ...claims })
      .setProtectedHeader({ alg: 'RS256', kid: key.kid })
      .setIssuer(opts.iss ?? ISSUER).setAudience(opts.aud ?? AUDIENCE).setSubject('service-account-agents').setIssuedAt()
      .setExpirationTime(opts.exp ?? '5m')
    if (opts.nbf) jwt.setNotBefore(opts.nbf)
    return jwt.sign(key.privateKey)
  }
  const call = (path: string, token?: string, init: RequestInit = {}) =>
    fetch(`${base}${path}`, { ...init, headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), 'content-type': 'application/json', ...(init.headers ?? {}) } })
  const run = (token: string) => call('/v1/connectors/math-helper/actions/addition_math:run', token, { method: 'POST', body: JSON.stringify({ input: { first_number: 1, second_number: 2 } }) })

  beforeAll(async () => {
    keys = [await newKey('k1')]
    jwks = createServer((_req, res) => {
      if (jwksDown) { res.statusCode = 503; return void res.end() }
      res.setHeader('content-type', 'application/json'); res.end(JSON.stringify({ keys: keys.map((k) => k.jwk) }))
    })
    await new Promise<void>((r) => jwks.listen(0, '127.0.0.1', r))
    jwksUri = `http://127.0.0.1:${(jwks.address() as AddressInfo).port}/certs`
    const registry = new ConnectorRegistry()
    registry.register('math-helper', math)
    registry.register('text-helper', textHelper)
    const policy = new PolicyEnforcer({
      default: { rateLimitPerMinute: 1000 },
      clients: { 'svc-restricted': { deny: ['math-*'] }, 'svc-limited': { rateLimitPerMinute: 2 } },
    })
    api = createRegistryServer(new ConnectorRuntime(registry), {
      registryId: 'civitas-core',
      authenticator: new JwtAuthenticator({ issuer: ISSUER, audience: AUDIENCE, jwksUri, jwksCooldownMs: 50 }),
      policy, audit: (e) => events.push(e),
    })
    await new Promise<void>((r) => api.listen(0, '127.0.0.1', r))
    base = `http://127.0.0.1:${(api.address() as AddressInfo).port}`
  })
  afterAll(async () => {
    await Promise.all([jwks, api].map((s) => new Promise<void>((r) => s.close(() => r()))))
  })

  it('accepte un jeton valide', async () => {
    const res = await run(await sign(keys[0]!))
    expect(res.status).toBe(200)
    expect(((await res.json()) as { output: number }).output).toBe(3)
  })

  it('refuse : absence de jeton, jeton expiré, mauvais émetteur, mauvaise audience, jeton pas encore valide', async () => {
    const k = keys[0]!
    expect((await call('/v1/connectors')).status).toBe(401)
    expect((await run(await sign(k, {}, { exp: Math.floor(Date.now() / 1000) - 3600 }))).status).toBe(401)
    expect((await run(await sign(k, {}, { iss: 'https://evil.test/realms/x' }))).status).toBe(401)
    expect((await run(await sign(k, {}, { aud: 'autre-service' }))).status).toBe(401)
    expect((await run(await sign(k, {}, { nbf: Math.floor(Date.now() / 1000) + 3600 }))).status).toBe(401)
  })

  it('refuse un jeton signé avec une autre clé ou falsifié', async () => {
    const stranger = await newKey('k1')
    expect((await run(await sign(stranger))).status).toBe(401)
    const good = await sign(keys[0]!)
    const [h, p, s] = good.split('.')
    const forged = `${h}.${Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p!, 'base64url').toString()), scope: 'connectors:admin' })).toString('base64url')}.${s}`
    expect((await run(forged)).status).toBe(401)
  })

  it('refuse un jeton non signé (alg none)', async () => {
    const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url')
    const token = `${enc({ alg: 'none', typ: 'JWT' })}.${enc({ iss: ISSUER, aud: AUDIENCE, azp: 'x', scope: 'connectors:admin', exp: Math.floor(Date.now() / 1000) + 300 })}.`
    expect((await run(token)).status).toBe(401)
  })

  it('applique les portées : lecture seule ne peut pas exécuter (403)', async () => {
    const readOnly = await sign(keys[0]!, { scope: 'connectors:read' })
    expect((await call('/v1/connectors', readOnly)).status).toBe(200)
    const res = await run(readOnly)
    expect(res.status).toBe(403)
    expect(res.headers.get('content-type')).toContain('application/problem+json')
    expect((await call('/v1/connectors', await sign(keys[0]!, { scope: 'connectors:execute' }))).status).toBe(403)
  })

  it('applique la politique par client : connecteur refusé (403) et masqué dans le catalogue', async () => {
    const token = await sign(keys[0]!, { azp: 'svc-restricted' })
    expect((await run(token)).status).toBe(403)
    const list = await (await call('/v1/connectors', token)).json() as { items: Array<{ name: string }> }
    expect(list.items.map((i) => i.name)).toEqual(['text-helper'])
    expect((await call('/v1/connectors/math-helper', token)).status).toBe(403)
  })

  it('limite le débit par client (429 + Retry-After)', async () => {
    const token = await sign(keys[0]!, { azp: 'svc-limited' })
    expect((await run(token)).status).toBe(200)
    expect((await run(token)).status).toBe(200)
    const third = await run(token)
    expect(third.status).toBe(429)
    expect(Number(third.headers.get('retry-after'))).toBeGreaterThan(0)
    expect((await run(await sign(keys[0]!, { azp: 'svc-agents' }))).status).toBe(200)
  })

  it('suit la rotation des clés du fournisseur (nouveau kid)', async () => {
    const rotated = await newKey('k2')
    keys = [keys[0]!, rotated]
    await new Promise((r) => setTimeout(r, 80))
    expect((await run(await sign(rotated))).status).toBe(200)
  })

  it('échoue fermé quand les clés sont injoignables', async () => {
    const unknown = await newKey('k3')
    keys = [...keys, unknown]
    jwksDown = true
    await new Promise((r) => setTimeout(r, 80))
    expect((await run(await sign(unknown))).status).toBe(401)
    jwksDown = false
  })

  it('journalise chaque requête sans contenu, avec client et corrélation', async () => {
    const res = await call('/v1/connectors/text-helper', await sign(keys[0]!), { headers: { 'x-request-id': 'corr-123' } })
    expect(res.headers.get('x-request-id')).toBe('corr-123')
    const e = events.find((x) => x.requestId === 'corr-123')
    expect(e).toMatchObject({ client: 'svc-agents', subject: 'service-account-agents', method: 'GET', route: '/v1/connectors/{id}', connector: 'text-helper', status: 200 })
    expect(JSON.stringify(events)).not.toContain('first_number')
  })

  it('expose les registres servis et la pagination par curseur', async () => {
    const token = await sign(keys[0]!)
    const reg = await (await call('/v1/registries', token)).json() as { items: Array<{ id: string; connectors: number }> }
    expect(reg.items).toEqual([{ id: 'civitas-core', default: true, connectors: 2, versions: 2 }])
    const page1 = await (await call('/v1/connectors?limit=1', token)).json() as { items: unknown[]; nextCursor?: string; total: number }
    expect([page1.items.length, page1.total, typeof page1.nextCursor]).toEqual([1, 2, 'string'])
    const page2 = await (await call(`/v1/connectors?limit=1&cursor=${page1.nextCursor}`, token)).json() as { items: unknown[]; nextCursor?: string }
    expect([page2.items.length, page2.nextCursor]).toEqual([1, undefined])
  })

  it("refuse l'authentification de développement hors développement", async () => {
    const { createAuthenticator } = await import('../src')
    expect(() => createAuthenticator({ mode: 'none' }, { development: false })).toThrow(/développement/)
    expect(() => createAuthenticator({ mode: 'apikey', key: 'k' }, { development: false })).toThrow(/développement/)
  })
})
