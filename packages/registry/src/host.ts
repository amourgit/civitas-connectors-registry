import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import type {
  ConnectionsManager,
  FilesService,
  FlowsContext,
  ServerContext,
  Store,
  TagsManager,
} from '@civitas/connector-sdk'
import { StoreScope } from '@civitas/connector-sdk'
import { HostCapabilityError } from './errors'

/**
 * Contrat entre un connecteur et le service qui l'héberge.
 * Le registre ne connaît aucun moteur de workflow : tout ce dont un connecteur peut
 * avoir besoin (stockage clé/valeur, fichiers, connexions, URLs publiques) passe par cet adaptateur.
 */
export interface HostAdapter {
  store: Store
  files: FilesService
  connections: ConnectionsManager
  tags: TagsManager
  server: ServerContext
  project: { id: string; externalId: () => Promise<string | undefined> }
  flows: FlowsContext
  /** Capacité optionnelle : suspension/reprise (attentes webhook ou délai). */
  createWaitpoint?: (params: unknown) => Promise<never>
}

export type DefaultHostOptions = {
  /** URL publique du service (utilisée pour les webhooks et les URLs de reprise). */
  publicUrl?: string
  apiUrl?: string
  token?: string
  projectId?: string
  /** Connexions nommées accessibles via `context.connections.get(name)`. */
  connections?: Record<string, unknown>
  /** Magasin clé/valeur partagé (par défaut : mémoire du processus). */
  store?: Store
  /** Dossier où `context.files.write` dépose les fichiers (défaut : tmp). */
  filesDir?: string
  filesBaseUrl?: string
}

export class InMemoryStore implements Store {
  private readonly data = new Map<string, unknown>()
  private k(key: string, scope?: StoreScope): string {
    return `${scope ?? StoreScope.PROJECT}:${key}`
  }
  async put<T>(key: string, value: T, scope?: StoreScope): Promise<T> {
    this.data.set(this.k(key, scope), value)
    return value
  }
  async get<T>(key: string, scope?: StoreScope): Promise<T | null> {
    const k = this.k(key, scope)
    return this.data.has(k) ? (this.data.get(k) as T) : null
  }
  async delete(key: string, scope?: StoreScope): Promise<void> {
    this.data.delete(this.k(key, scope))
  }
}

async function toBuffer(data: Buffer | Readable): Promise<Buffer> {
  if (Buffer.isBuffer(data)) return data
  const chunks: Buffer[] = []
  for await (const chunk of data) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  return Buffer.concat(chunks)
}

export function createDefaultHost(options: DefaultHostOptions = {}): HostAdapter {
  const publicUrl = options.publicUrl ?? process.env['REGISTRY_PUBLIC_URL'] ?? 'http://localhost:4100'
  const filesDir = options.filesDir ?? join(tmpdir(), 'connector-registry-files')
  const saveFile = async (fileName: string, data: Buffer | Readable) => {
    await mkdir(filesDir, { recursive: true })
    const id = randomUUID()
    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = join(filesDir, `${id}-${safeName}`)
    await writeFile(path, await toBuffer(data))
    const url = options.filesBaseUrl ? `${options.filesBaseUrl.replace(/\/$/, '')}/${id}-${safeName}` : `file://${path}`
    return { id, url }
  }
  const connections = options.connections ?? {}
  return {
    store: options.store ?? new InMemoryStore(),
    files: {
      write: async ({ fileName, data }) => (await saveFile(fileName, data)).url,
      upload: async ({ fileName, data }) => saveFile(fileName, data),
    },
    connections: { get: async (key: string) => (connections[key] as never) ?? null },
    tags: { add: async () => undefined },
    server: { apiUrl: options.apiUrl ?? publicUrl, publicUrl, token: options.token ?? '' },
    project: { id: options.projectId ?? 'default', externalId: async () => undefined },
    flows: {
      list: async () => ({ data: [], next: null, previous: null }),
      current: { id: 'standalone', version: { id: 'standalone' } },
    },
    createWaitpoint: async () => {
      throw new HostCapabilityError('waitpoint')
    },
  }
}
