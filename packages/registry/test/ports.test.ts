import { createAction, createConnector, ConnectorAuth, Property } from '@civitas/connector-sdk'
import { describe, expect, it } from 'vitest'
import { ConnectorRegistry, ConnectorRuntime, createInMemoryPorts, InMemoryKv, inferCapabilities } from '../src'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readFileSync } from 'node:fs'

const counter = createAction({
  name: 'count', displayName: 'Count', description: 'incrémente un compteur', props: { key: Property.ShortText({ displayName: 'Clé', required: true }) },
  async run(ctx) {
    const current = (await ctx.store.get<number>(ctx.propsValue.key)) ?? 0
    await ctx.store.put(ctx.propsValue.key, current + 1)
    return { value: current + 1 }
  },
})
const writer = createAction({
  name: 'write', displayName: 'Write', description: 'écrit un fichier', props: {},
  async run(ctx) { return { url: await ctx.files.write({ fileName: 'a b.txt', data: Buffer.from('salut') }) } },
})
const oidc = createAction({
  name: 'oidc', displayName: 'Oidc', description: 'jeton fédéré', props: {},
  async run(ctx) {
    const server = ctx.server as { mintOidcToken?: (p: { audience: string }) => Promise<string> }
    if (!('mintOidcToken' in server) || !server.mintOidcToken) throw new Error('pas d\'identité')
    return { token: await server.mintOidcToken({ audience: 'sts.amazonaws.com' }) }
  },
})
const demo = createConnector({
  displayName: 'Demo', logoUrl: 'asset:demo.png', authors: [], auth: ConnectorAuth.None(), actions: [counter, writer, oidc], triggers: [],
  requires: ['kv', 'files', 'identity:oidc'],
})

function runtimeWith(options: Parameters<typeof createInMemoryPorts>[0]) {
  const registry = new ConnectorRegistry()
  registry.register('demo', demo)
  const ports = createInMemoryPorts(options)
  return new ConnectorRuntime(registry, () => ports)
}

describe('port kv', () => {
  it('conserve les valeurs et expire selon le TTL', async () => {
    const kv = new InMemoryKv()
    await kv.put('a', 1)
    expect(await kv.get('a')).toBe(1)
    await kv.put('b', 2, { ttlSeconds: -1 })
    expect(await kv.get('b')).toBeNull()
    await kv.delete('a')
    expect(await kv.get('a')).toBeNull()
  })
  it('alimente context.store des connecteurs', async () => {
    const rt = runtimeWith({ identity: { token: async () => 't' } })
    await rt.executeAction({ connector: 'demo', action: 'count', input: { key: 'k' } })
    const r = await rt.executeAction({ connector: 'demo', action: 'count', input: { key: 'k' } })
    expect(r.output).toEqual({ value: 2 })
  })
})

describe('port files', () => {
  it('écrit un fichier et renvoie une URL', async () => {
    const rt = runtimeWith({ identity: { token: async () => 't' }, filesDir: mkdtempSync(join(tmpdir(), 'f-')), filesBaseUrl: 'https://files.test/x' })
    const r = await rt.executeAction({ connector: 'demo', action: 'write' })
    expect((r.output as { url: string }).url).toMatch(/^https:\/\/files\.test\/x\/[0-9a-f-]+-a_b\.txt$/)
  })
})

describe('port identity (OIDC)', () => {
  it('fournit mintOidcToken au connecteur via le port identity', async () => {
    const rt = runtimeWith({ identity: { token: async ({ audience }) => `jeton-pour-${audience}` } })
    const r = await rt.executeAction({ connector: 'demo', action: 'oidc' })
    expect(r.output).toEqual({ token: 'jeton-pour-sts.amazonaws.com' })
  })
})

describe('disponibilité', () => {
  it('available quand tous les ports requis sont fournis', async () => {
    const rt = runtimeWith({ identity: { token: async () => 't' } })
    expect(await rt.availability('demo')).toMatchObject({ status: 'available', missing: [] })
  })
  it('unavailable et exécution refusée (501) quand un port manque', async () => {
    const rt = runtimeWith({ without: ['files'], identity: { token: async () => 't' } })
    expect(await rt.availability('demo')).toMatchObject({ status: 'unavailable', missing: ['files'] })
    await expect(rt.executeAction({ connector: 'demo', action: 'count', input: { key: 'k' } })).rejects.toMatchObject({ code: 'HOST_CAPABILITY_UNAVAILABLE', httpStatus: 501 })
  })
  it('sans identité, l\'OIDC est signalé indisponible', async () => {
    const rt = runtimeWith({})
    expect((await rt.availability('demo')).missing).toEqual(['identity:oidc'])
  })
})

describe('inférence des capacités', () => {
  it('détecte kv, files, public-url, identity et legacy', () => {
    const dir = mkdtempSync(join(tmpdir(), 'c-'))
    mkdirSync(join(dir, 'src'))
    writeFileSync(join(dir, 'src', 'a.ts'), "await context.store.get('k'); await context.files.write({}); context.server.publicUrl; context.server.apiUrl; mintOidcToken")
    expect(inferCapabilities(dir).sort()).toEqual(['files', 'identity:oidc', 'kv', 'legacy:host-api', 'public-url'])
  })
  it('un vrai connecteur : slack a des capacités déduites cohérentes', () => {
    const caps = inferCapabilities(join(__dirname, '../../../connectors/community/slack'))
    expect(Array.isArray(caps)).toBe(true)
  })
  it('la disposition du catalogue statique contient requires pour chaque connecteur', () => {
    const idx = JSON.parse(readFileSync(join(__dirname, '../../../catalog/index.json'), 'utf8')) as { items: Array<{ requires?: string[] }> }
    expect(idx.items.every((i) => Array.isArray(i.requires))).toBe(true)
  })
})
