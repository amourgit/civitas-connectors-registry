import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ConnectorRegistry, ConnectorRuntime, createInMemoryPorts, Executor, scrub } from '../src'

describe('relais de console des connecteurs', () => {
  it('remonte warn et error masqués, et ignore le débogage', async () => {
    const logs: string[] = []
    const ports = createInMemoryPorts({})
    const log = (level: string) => (message: string) => { logs.push(`${level} ${message}`) }
    const runtime = new ConnectorRuntime(
      ConnectorRegistry.fromDirectories([join(__dirname, 'fixtures', 'connectors')]),
      () => ({ ...ports, log: { info: log('info'), warn: log('warn'), error: log('error') } }),
      { executor: new Executor({ workerEntry: join(__dirname, '..', 'dist', 'src', 'worker.js') }) },
    )
    await runtime.executeAction({ connector: 'abuse', action: 'chatter', auth: 'valeur-tres-secrete' })
    expect(logs).toEqual(['warn avertissement [REDACTED]', 'error Error: échec avec Bearer [REDACTED]'])
  })

  it('masque les jetons et borne la taille', () => {
    expect(scrub('jwt eyJhbGciOiJIUzI1.eyJzdWIiOiIx.sig fin')).toBe('jwt [REDACTED] fin')
    expect(scrub('x'.repeat(5000))).toHaveLength(1000)
  })
})
