import type { KvPort } from '@civitas/connector-sdk'
import Redis from 'ioredis'
import { z } from 'zod'

const Options = z.strictObject({
  /** `redis://` ou `rediss://` (TLS). */
  url: z.string().regex(/^rediss?:\/\//),
  /** Préfixe des clés : un par registre si le serveur est partagé. */
  prefix: z.string().default('registry:'),
})

export function createPort(raw: unknown): KvPort & { close(): Promise<void> } {
  const options = Options.parse(raw)
  // Échec rapide : une indisponibilité de Redis doit produire une erreur, pas une requête suspendue.
  const redis = new Redis(options.url, { keyPrefix: options.prefix, lazyConnect: true, maxRetriesPerRequest: 1, connectTimeout: 3000, commandTimeout: 5000 })
  redis.on('error', (error) => console.error(JSON.stringify({ type: 'kv-error', message: error.message })))
  return {
    async get<T>(key: string) {
      const value = await redis.get(key)
      return value === null ? null : (JSON.parse(value) as T)
    },
    async put<T>(key: string, value: T, put?: { ttlSeconds?: number }) {
      const json = JSON.stringify(value ?? null)
      if (put?.ttlSeconds) await redis.set(key, json, 'EX', Math.ceil(put.ttlSeconds))
      else await redis.set(key, json)
    },
    async delete(key: string) {
      await redis.del(key)
    },
    async close() {
      redis.disconnect()
    },
  }
}
