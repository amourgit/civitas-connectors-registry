import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildRegistries, RegistryConfigSchema } from '../src'

describe('ports.internalHttp', () => {
  it('n’ouvre le réseau privé qu’aux connecteurs nommés', async () => {
    let hits = 0
    const target = createServer((_req, res) => { hits++; res.end('interne') })
    await new Promise<void>((r) => target.listen(0, '127.0.0.1', r))
    const url = `http://127.0.0.1:${(target.address() as AddressInfo).port}/`
    const run = async (internalHttp: string[]) => {
      const [handle] = buildRegistries(
        RegistryConfigSchema.parse({ registries: [{ id: 't', sources: [{ type: 'directory', path: join(__dirname, 'fixtures', 'connectors') }], ports: { internalHttp } }] }),
        { baseDir: __dirname, isolate: true, development: true, workerEntry: join(__dirname, '..', 'dist', 'src', 'worker.js') },
      )
      return handle!.runtime.executeAction({ connector: 'abuse', action: 'fetch_url', input: { url } })
    }
    await expect(run(['autre'])).rejects.toThrow()
    expect(hits).toBe(0)
    expect((await run(['abuse'])).output).toMatchObject({ status: 200 })
    expect(hits).toBe(1)
    target.close()
  })
})
