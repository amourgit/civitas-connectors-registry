import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadPorts, PortsSchema } from '../src'

const dir = mkdtempSync(join(tmpdir(), 'adapters-'))
writeFileSync(join(dir, 'secrets.js'), 'exports.createPort = (o) => ({ resolve: async (ref) => `${o.prefix}:${ref}` })')
writeFileSync(join(dir, 'vide.js'), 'exports.createPort = () => ({})')

describe('adaptateurs de ports', () => {
  it('charge un adaptateur et interpole l’environnement', async () => {
    const def = PortsSchema.parse({ secrets: { adapter: './secrets.js', options: { prefix: '${PREFIX}' } }, internalHttp: true })
    const ports = loadPorts(def, dir, { PREFIX: 'p' }) as { secrets: { resolve(r: string): Promise<string> }; internalHttp: boolean }
    expect(await ports.secrets.resolve('a')).toBe('p:a')
    expect(ports.internalHttp).toBe(true)
  })

  it('refuse de démarrer si une variable, une méthode ou le module manque', () => {
    expect(() => loadPorts({ secrets: { adapter: './secrets.js', options: { prefix: '${ABSENTE}' } } }, dir, {})).toThrow('ABSENTE')
    expect(() => loadPorts({ kv: { adapter: './vide.js', options: {} } }, dir, {})).toThrow('méthodes absentes')
    expect(() => loadPorts({ kv: { adapter: './nulle-part.js', options: {} } }, dir, {})).toThrow('Port « kv »')
  })

  it('rejette un port inconnu dans la configuration', () => {
    expect(PortsSchema.safeParse({ identite: { adapter: 'x' } }).success).toBe(false)
  })
})
