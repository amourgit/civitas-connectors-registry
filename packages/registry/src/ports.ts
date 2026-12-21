import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { FilesPort, HostPorts, IdentityPort, KvPort, SecretsPort } from '@civitas/connector-sdk'

export type InMemoryPortsOptions = {
  publicUrl?: string
  kv?: KvPort
  /** Dossier où `files.write` dépose les fichiers (défaut : tmp). */
  filesDir?: string
  /** Si défini, les URLs de fichiers sont `<filesBaseUrl>/<id>-<nom>` au lieu de `file://`. */
  filesBaseUrl?: string
  secrets?: Record<string, string> | SecretsPort
  identity?: IdentityPort
  internalHttp?: boolean
  /** Désactive un port par défaut (ex. `without: ['files']` pour tester l'indisponibilité). */
  without?: Array<'kv' | 'files' | 'secrets' | 'identity'>
}

export class InMemoryKv implements KvPort {
  private readonly data = new Map<string, { value: unknown; expiresAt?: number }>()
  async get<T>(key: string): Promise<T | null> {
    const entry = this.data.get(key)
    if (!entry) return null
    if (entry.expiresAt !== undefined && entry.expiresAt <= Date.now()) {
      this.data.delete(key)
      return null
    }
    return entry.value as T
  }
  async put<T>(key: string, value: T, options?: { ttlSeconds?: number }): Promise<void> {
    this.data.set(key, { value, expiresAt: options?.ttlSeconds ? Date.now() + options.ttlSeconds * 1000 : undefined })
  }
  async delete(key: string): Promise<void> {
    this.data.delete(key)
  }
}

async function toBuffer(data: Uint8Array | AsyncIterable<Uint8Array>): Promise<Buffer> {
  if (data instanceof Uint8Array) return Buffer.from(data)
  const chunks: Buffer[] = []
  for await (const chunk of data) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks)
}

function createFilesPort(options: InMemoryPortsOptions): FilesPort {
  const dir = options.filesDir ?? join(tmpdir(), 'connector-registry-files')
  return {
    async write({ name, data }) {
      await mkdir(dir, { recursive: true })
      const id = randomUUID()
      const safe = name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const path = join(dir, `${id}-${safe}`)
      await writeFile(path, await toBuffer(data))
      return { id, url: options.filesBaseUrl ? `${options.filesBaseUrl.replace(/\/$/, '')}/${id}-${safe}` : `file://${path}` }
    },
  }
}

function toSecretsPort(secrets: Record<string, string> | SecretsPort): SecretsPort {
  if (typeof (secrets as SecretsPort).resolve === 'function') return secrets as SecretsPort
  const map = secrets as Record<string, string>
  return {
    resolve: async (ref: string) => {
      const value = map[ref]
      if (value === undefined) throw new Error(`Secret inconnu : ${ref}`)
      return value
    },
  }
}

const consoleLog = (level: 'info' | 'warn' | 'error') => (message: string, fields?: Record<string, unknown>) =>
  console.error(JSON.stringify({ level, message, ...fields }))

/** Ports de référence : mémoire du processus et système de fichiers local. Pour le développement et les tests. */
export function createInMemoryPorts(options: InMemoryPortsOptions = {}): HostPorts {
  const without = new Set(options.without ?? [])
  const secrets = options.secrets
  return {
    log: { info: consoleLog('info'), warn: consoleLog('warn'), error: consoleLog('error') },
    clock: { now: () => new Date() },
    ...(without.has('kv') ? {} : { kv: options.kv ?? new InMemoryKv() }),
    ...(without.has('files') ? {} : { files: createFilesPort(options) }),
    ...(without.has('secrets') || !secrets ? {} : { secrets: toSecretsPort(secrets) }),
    ...(without.has('identity') || !options.identity ? {} : { identity: options.identity }),
    publicUrl: options.publicUrl ?? process.env['REGISTRY_PUBLIC_URL'] ?? 'http://localhost:4100',
    ...(options.internalHttp ? { internalHttp: true } : {}),
  }
}
