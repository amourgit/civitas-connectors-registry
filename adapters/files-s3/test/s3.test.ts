import { beforeAll, describe, expect, it } from 'vitest'
import { createPort } from '../src'

const endpoint = process.env['S3_ENDPOINT']
const config = () => ({ bucket: 'registry-test', endpoint, credentials: { accessKeyId: 'test', secretAccessKey: 'test' }, maxBytes: 1024 })

describe.skipIf(!endpoint)('files-s3 (serveur compatible S3)', () => {
  beforeAll(() => createPort(config()).ensureBucket())

  it('écrit un fichier lisible par son URL signée, en téléchargement forcé', async () => {
    const { url } = await createPort(config()).write({ name: '../é <x>.html', data: Buffer.from('<b>bonjour</b>'), contentType: 'text/html' })
    expect(new URL(url).pathname).toMatch(/\/connectors\/[0-9a-f-]{36}\/\.\._/)
    const res = await fetch(url)
    expect(await res.text()).toBe('<b>bonjour</b>')
    expect(res.headers.get('content-disposition')).toBe('attachment')
  })

  it('accepte un flux et borne la taille', async () => {
    async function* chunks(n: number) { for (let i = 0; i < n; i++) yield Buffer.alloc(400, 97) }
    const port = createPort(config())
    const { url } = await port.write({ name: 'f.txt', data: chunks(2) })
    expect((await (await fetch(url)).text()).length).toBe(800)
    await expect(port.write({ name: 'g', data: chunks(3) })).rejects.toThrow('trop volumineux')
    await expect(port.write({ name: 'h', data: Buffer.alloc(1025) })).rejects.toThrow('trop volumineux')
  })
})

describe('files-s3 (configuration)', () => {
  it('rejette une durée hors limite', () => {
    expect(() => createPort({ bucket: 'abc', urlExpiresSeconds: 1_000_000 })).toThrow()
  })
})
