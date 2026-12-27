import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { generateKeyPair, SignJWT } from 'jose'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createPort } from '../src'

let server: Server
let issuer = ''
let grants: URLSearchParams[] = []

beforeAll(async () => {
  const { privateKey } = await generateKeyPair('RS256')
  server = createServer(async (req, res) => {
    const json = (body: unknown) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)) }
    if (req.url?.endsWith('/.well-known/openid-configuration')) return json({ issuer, token_endpoint: `${issuer}/token` })
    const chunks: Buffer[] = []
    for await (const c of req) chunks.push(c as Buffer)
    const form = new URLSearchParams(Buffer.concat(chunks).toString())
    grants.push(form)
    const token = await new SignJWT({}).setProtectedHeader({ alg: 'RS256' }).setAudience(['sts.example']).setExpirationTime('5m').sign(privateKey)
    json({ access_token: token, token_type: 'Bearer', expires_in: 300 })
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  issuer = `http://127.0.0.1:${(server.address() as AddressInfo).port}/realms/test`
})
afterAll(() => new Promise<void>((r) => server.close(() => r())))

const port = () => createPort({ issuer, clientId: 'registry', clientSecret: 's3cret', audiences: { 'sts.example': { scope: 'aws' }, 'autre.example': {} } })

describe('identity-keycloak', () => {
  it('obtient un jeton, le met en cache et mutualise les demandes simultanées', async () => {
    grants = []
    const identity = port()
    const [a, b] = await Promise.all([identity.token({ audience: 'sts.example' }), identity.token({ audience: 'sts.example' })])
    expect(await identity.token({ audience: 'sts.example' })).toBe(a)
    expect(b).toBe(a)
    expect(grants).toHaveLength(1)
    expect(grants[0]?.get('grant_type')).toBe('client_credentials')
    expect(grants[0]?.get('scope')).toBe('aws')
  })

  it('refuse une audience ou une portée non configurée sans appeler le fournisseur', async () => {
    grants = []
    await expect(port().token({ audience: 'inconnue' })).rejects.toThrow('non autorisée')
    await expect(port().token({ audience: 'toString' })).rejects.toThrow('non autorisée')
    await expect(port().token({ audience: 'sts.example', scopes: ['admin'] })).rejects.toThrow('non autorisées')
    expect(grants).toHaveLength(0)
  })

  it('refuse un jeton qui ne vise pas l’audience demandée', async () => {
    await expect(port().token({ audience: 'autre.example' })).rejects.toThrow('ne vise pas')
  })

  it('rejette une configuration incomplète', () => {
    expect(() => createPort({ issuer: 'https://x.example', clientId: 'a' })).toThrow()
  })
})

const real = process.env['KEYCLOAK_URL']

describe.skipIf(!real)('identity-keycloak (Keycloak réel)', () => {
  const identity = () => createPort({ issuer: `${real}/realms/civitas-test`, clientId: 'registry-caller', clientSecret: 'registry-caller-secret', audiences: { 'connector-registry': {}, 'sts.amazonaws.com': {} } })

  it('obtient un jeton visant l’audience configurée dans le royaume', async () => {
    expect((await identity().token({ audience: 'connector-registry' })).split('.')).toHaveLength(3)
  })

  it('refuse une audience que le royaume n’accorde pas', async () => {
    await expect(identity().token({ audience: 'sts.amazonaws.com' })).rejects.toThrow('ne vise pas')
  })
})
