import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { timingSafeEqual } from 'node:crypto'
import { RegistryError } from './errors'
import type { ConnectorRuntime } from './runtime'
import type { Metrics } from './metrics'

export type ServerOptions = {
  /** Métriques Prometheus exposées sur GET /metrics (réseau interne ; protégé par la clé API si définie). */
  metrics?: Metrics
  /** Dossier des actifs (logos). Par défaut : `<racine>/assets`. */
  assetsDir?: string
  port?: number
  host?: string
  /** Si défini, chaque requête (hors /health) doit porter l'en-tête `x-api-key` correspondant. */
  apiKey?: string
  maxBodyBytes?: number
}

const MIME: Record<string, string> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' }

/** Sert un fichier du dossier d'actifs ; icône par défaut si le logo n'existe pas. Aucun accès hors du dossier. */
function sendAsset(res: ServerResponse, assetsDir: string, relative: string): boolean {
  const root = resolve(assetsDir)
  const target = resolve(join(root, normalize(relative)))
  if (!target.startsWith(root + '/')) return false
  const file = existsSync(target) && statSync(target).isFile() ? target : join(root, 'logos', '_default.svg')
  if (!existsSync(file)) return false
  res.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'public, max-age=86400' })
  createReadStream(file).pipe(res)
  return true
}

const send = (res: ServerResponse, status: number, body: unknown) => {
  const payload = JSON.stringify(body)
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(payload) })
  res.end(payload)
}

async function readJson(req: IncomingMessage, limit: number): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += (chunk as Buffer).length
    if (size > limit) throw new RegistryError('INVALID_INPUT', `Corps de requête trop volumineux (> ${limit} octets)`)
    chunks.push(chunk as Buffer)
  }
  if (size === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>
  } catch {
    throw new RegistryError('INVALID_INPUT', 'Corps JSON invalide')
  }
}

/** Annule l'exécution si le client ferme la connexion avant la réponse. */
function abortOnClose(req: IncomingMessage, res: ServerResponse): AbortSignal {
  const controller = new AbortController()
  res.on('close', () => { if (!res.writableEnded) controller.abort() })
  void req
  return controller.signal
}

function authorized(req: IncomingMessage, apiKey?: string): boolean {
  if (!apiKey) return true
  const given = String(req.headers['x-api-key'] ?? '')
  const a = Buffer.from(given)
  const b = Buffer.from(apiKey)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * API HTTP du registre :
 *  GET  /health
 *  GET  /connectors?search=&category=&available=
 *  GET  /connectors/:name
 *  POST /connectors/:name/auth/validate                 { auth }
 *  POST /connectors/:name/actions/:action/run           { auth, input, connections }
 *  POST /connectors/:name/actions/:action/options/:prop { auth, input, searchValue }
 *  POST /connectors/:name/triggers/:trigger/:operation  { auth, input, payload, webhookUrl }   (enable|disable|test|run|handshake)
 *  POST /connectors/:name/triggers/:trigger/options/:prop
 */
export function createRegistryServer(runtime: ConnectorRuntime, options: ServerOptions = {}): Server {
  const limit = options.maxBodyBytes ?? 10 * 1024 * 1024
  const { registry } = runtime
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent)
      const method = req.method ?? 'GET'
      if (method === 'GET' && parts[0] === 'assets' && parts.length > 1) {
        if (sendAsset(res, options.assetsDir ?? join(process.cwd(), 'assets'), parts.slice(1).join('/'))) return
        throw new RegistryError('NOT_FOUND', 'Actif introuvable')
      }
      if (method === 'GET' && url.pathname === '/metrics' && options.metrics) {
        if (!authorized(req, options.apiKey)) throw new RegistryError('UNAUTHORIZED', 'Clé API invalide ou absente')
        res.writeHead(200, { 'content-type': options.metrics.contentType })
        return void res.end(await options.metrics.render())
      }
      if (method === 'GET' && url.pathname === '/health') return send(res, 200, { status: 'ok', connectors: registry.size })
      if (!authorized(req, options.apiKey)) throw new RegistryError('UNAUTHORIZED', 'Clé API invalide ou absente')

      if (method === 'GET' && parts[0] === 'connectors' && parts.length === 1) {
        const search = (url.searchParams.get('search') ?? '').toLowerCase()
        const category = url.searchParams.get('category')
        const onlyAvailable = url.searchParams.get('available')
        const items = (await registry.summaries())
          .filter((s) => (!category || (s.categories ?? []).includes(category as never)) && (!search || `${s.name} ${s.displayName} ${s.description}`.toLowerCase().includes(search)))
        const withAvailability = items.map((i) => ({ ...i, availability: runtime.availabilityOf((i as { requires?: string[] }).requires, i.name) }))
          .filter((i) => onlyAvailable === null || (onlyAvailable === 'true') === (i.availability.status !== 'unavailable'))
        return send(res, 200, { total: withAvailability.length, items: withAvailability })
      }
      if (parts[0] === 'connectors' && parts.length >= 2) {
        const name = parts[1] as string
        if (method === 'GET' && parts.length === 2) {
          const d = await registry.describe(name)
          return send(res, 200, { ...d, availability: runtime.availabilityOf(d.requires, name) })
        }
        if (method === 'POST') {
          const body = await readJson(req, limit)
          const timeoutHeader = Number(req.headers['x-timeout-ms'])
          const common = { connector: name, auth: body['auth'], input: body['input'] as Record<string, unknown> | undefined, signal: abortOnClose(req, res), timeoutMs: Number.isFinite(timeoutHeader) && timeoutHeader > 0 ? timeoutHeader : (typeof body['timeoutMs'] === 'number' ? body['timeoutMs'] : undefined) }
          if (parts[2] === 'auth' && parts[3] === 'validate') return send(res, 200, await runtime.validateAuth(name, body['auth'], 0, { signal: common.signal, timeoutMs: common.timeoutMs }))
          if (parts[2] === 'actions' && parts[4] === 'run') {
            return send(res, 200, await runtime.executeAction({ ...common, action: parts[3] as string, requestId: req.headers['x-request-id'] as string | undefined, idempotencyKey: req.headers['idempotency-key'] as string | undefined }))
          }
          if (parts[2] === 'actions' && parts[4] === 'options') {
            return send(res, 200, await runtime.options({ ...common, action: parts[3] as string, property: parts[5] as string, searchValue: body['searchValue'] as string | undefined }))
          }
          if (parts[2] === 'triggers' && parts[4] === 'options') {
            return send(res, 200, await runtime.options({ ...common, trigger: parts[3] as string, property: parts[5] as string, searchValue: body['searchValue'] as string | undefined }))
          }
          if (parts[2] === 'triggers' && parts[3] && parts[4]) {
            return send(res, 200, await runtime.triggerOperation({
              ...common, trigger: parts[3], operation: parts[4] as never, payload: body['payload'] as never, webhookUrl: body['webhookUrl'] as string | undefined, subscriptionId: body['subscriptionId'] as string | undefined, isResubscribe: body['isResubscribe'] as boolean | undefined, requestId: req.headers['x-request-id'] as string | undefined,
            }))
          }
        }
      }
      throw new RegistryError('NOT_FOUND', `Route inconnue : ${method} ${url.pathname}`)
    } catch (error) {
      if (error instanceof RegistryError) {
        if (error.code === 'TOO_MANY_REQUESTS') res.setHeader('retry-after', String((error.details as { retryAfterSeconds?: number } | undefined)?.retryAfterSeconds ?? 1))
        return send(res, error.httpStatus, { error: { code: error.code, message: error.message, details: error.details } })
      }
      return send(res, 500, { error: { code: 'INTERNAL', message: error instanceof Error ? error.message : String(error) } })
    }
  })
}
