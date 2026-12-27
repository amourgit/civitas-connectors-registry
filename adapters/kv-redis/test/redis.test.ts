import { afterAll, describe, expect, it } from 'vitest'
import { createPort } from '../src'

const url = process.env['REDIS_URL']

describe.skipIf(!url)('kv-redis (serveur réel)', () => {
  let kv: ReturnType<typeof createPort> | undefined
  const port = () => (kv ??= createPort({ url, prefix: `test-${process.pid}:` }))
  afterAll(() => kv?.close())

  it('écrit, lit et supprime des valeurs JSON', async () => {
    await port().put('a', { n: 1, l: ['x'] })
    expect(await port().get('a')).toEqual({ n: 1, l: ['x'] })
    await port().delete('a')
    expect(await port().get('a')).toBeNull()
  })

  it('applique la durée de vie', async () => {
    await port().put('t', 1, { ttlSeconds: 1 })
    expect(await port().get('t')).toBe(1)
    await new Promise((r) => setTimeout(r, 1200))
    expect(await port().get('t')).toBeNull()
  })
})

describe('kv-redis (configuration)', () => {
  it('refuse une URL non Redis', () => {
    expect(() => createPort({ url: 'http://x' })).toThrow()
  })

  it('échoue au lieu de rester suspendu si le serveur est absent', async () => {
    const kv = createPort({ url: 'redis://127.0.0.1:1' })
    await expect(kv.get('a')).rejects.toBeTruthy()
    await kv.close()
  })
})
