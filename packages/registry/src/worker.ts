/**
 * Processus enfant : exécute UN job contre UN connecteur, puis se termine.
 * Les ports d'hôte sont des mandataires qui appellent le processus parent par IPC (le worker n'a ni accès direct
 * aux secrets de l'hôte ni son environnement). Les identifiants du job n'existent qu'ici, en mémoire.
 */
import type { HostPorts } from '@civitas/connector-sdk'
import { format } from 'node:util'
import { installEgressGuard } from './egress'
import { RegistryError } from './errors'
import { scrub } from './redact'
import { performJob, type Job } from './operations'
import { isConnector } from './registry'
import type { EgressPolicy } from './limits'

type JobMessage = {
  type: 'job'
  entry: string
  job: Job
  ports: { capabilities: string[]; publicUrl?: string; internalHttp?: boolean }
  maxOutputBytes: number
  egress: EgressPolicy
}

const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>()
let nextId = 1

function rpc(port: string, method: string, args: unknown[]): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const id = nextId++
    pending.set(id, { resolve, reject })
    process.send?.({ type: 'port', id, port, method, args })
  })
}

process.on('message', (msg: Record<string, any>) => { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (msg.type === 'portResult' && msg.id !== undefined) {
    const p = pending.get(msg.id)
    pending.delete(msg.id)
    if (p) msg.ok ? p.resolve(msg.value) : p.reject(new Error(msg.error ?? 'Erreur de port'))
  } else if (msg.type === 'job') {
    void run(msg as unknown as JobMessage)
  }
})

async function collect(data: Uint8Array | AsyncIterable<Uint8Array>): Promise<Buffer> {
  if (data instanceof Uint8Array) return Buffer.from(data)
  const chunks: Buffer[] = []
  for await (const chunk of data) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks)
}

function proxyPorts(meta: JobMessage['ports']): HostPorts {
  const has = (c: string) => meta.capabilities.includes(c)
  const send = (level: string) => (message: string, fields?: Record<string, unknown>) => { process.send?.({ type: 'log', level, message, fields }) }
  return {
    log: { info: send('info'), warn: send('warn'), error: send('error') },
    clock: { now: () => new Date() },
    ...(has('kv') ? { kv: {
      get: <T,>(key: string) => rpc('kv', 'get', [key]) as Promise<T | null>,
      put: async <T,>(key: string, value: T, options?: { ttlSeconds?: number }) => { await rpc('kv', 'put', [key, value, options]) },
      delete: async (key: string) => { await rpc('kv', 'delete', [key]) },
    } } : {}),
    ...(has('files') ? { files: {
      write: async ({ name, data, contentType }) => rpc('files', 'write', [{ name, contentType, data: (await collect(data)).toString('base64') }]) as Promise<{ id: string; url: string }>,
    } } : {}),
    ...(has('secrets') ? { secrets: { resolve: (ref: string) => rpc('secrets', 'resolve', [ref]) as Promise<string> } } : {}),
    ...(has('identity:oidc') ? { identity: { token: (p: { audience: string; scopes?: string[] }) => rpc('identity', 'token', [p]) as Promise<string> } } : {}),
    ...(meta.publicUrl ? { publicUrl: meta.publicUrl } : {}),
    ...(meta.internalHttp ? { internalHttp: true } : {}),
  }
}

/**
 * La sortie standard du worker est ignorée : sans ce relais, les avertissements des connecteurs seraient perdus.
 * Seuls `warn` et `error` remontent (les autres niveaux sont du débogage) ; le parent masque les secrets du job.
 */
function relayConsole(): void {
  let budget = 50
  const relay = (level: 'warn' | 'error') => (...args: unknown[]) => {
    if (budget-- <= 0) return
    // Une erreur HTTP porte souvent la requête entière : seuls son nom et son message sortent.
    const text = format(...args.map((a) => (a instanceof Error ? `${a.name}: ${a.message}` : a)))
    process.send?.({ type: 'log', level, message: scrub(text) })
  }
  console.warn = relay('warn')
  console.error = relay('error')
  console.log = console.info = console.debug = () => undefined
}

async function run(msg: JobMessage): Promise<void> {
  try {
    relayConsole()
    installEgressGuard(msg.egress)
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require(msg.entry) as Record<string, unknown>
    const connector = Object.values(mod).find(isConnector)
    if (!connector) throw new RegistryError('CONNECTOR_NOT_FOUND', 'Le module ne exporte aucun connecteur')
    const value = await performJob(connector, proxyPorts(msg.ports), msg.job)
    const json = JSON.stringify(value ?? null)
    if (Buffer.byteLength(json) > msg.maxOutputBytes) {
      throw new RegistryError('OUTPUT_TOO_LARGE', `La sortie dépasse ${msg.maxOutputBytes} octets`)
    }
    process.send?.({ type: 'result', ok: true, json }, () => process.exit(0))
  } catch (error) {
    const e = error as { code?: string; message?: string; details?: unknown }
    process.send?.({ type: 'result', ok: false, error: { code: e.code, message: e.message ?? String(error), details: e.details } }, () => process.exit(0))
  }
}

process.on('uncaughtException', (error) => {
  process.send?.({ type: 'result', ok: false, error: { message: `Exception non interceptée : ${error.message}` } }, () => process.exit(0))
})
process.on('unhandledRejection', (reason) => {
  process.send?.({ type: 'result', ok: false, error: { message: `Rejet non géré : ${reason instanceof Error ? reason.message : String(reason)}` } }, () => process.exit(0))
})
