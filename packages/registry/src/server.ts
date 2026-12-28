import { randomUUID } from 'node:crypto'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'
import { type Authenticator, type Principal, type Scope } from './auth'
import { RegistryError } from './errors'
import type { Metrics } from './metrics'
import { PolicyEnforcer } from './policy'
import { resolveAuth } from './secret-ref'
import { continueTrace } from './tracing'
import type { RegistryHandle } from './config'
import { ConnectorRuntime } from './runtime'

export type AuditEvent = {
  ts: string
  registry?: string
  requestId: string
  client: string
  subject?: string
  method: string
  route: string
  connector?: string
  operation?: string
  status: number
  code?: string
  durationMs: number
}

export type ServerOptions = {
  /** Identifiant du registre quand un seul runtime est fourni (ex. `civitas-core`). */
  registryId?: string
  /** Authentification des appelants. Obligatoire : `createAuthenticator()` refuse les modes non sûrs hors développement. */
  authenticator: Authenticator
  policy?: PolicyEnforcer
  metrics?: Metrics
  /** Dossier des actifs (logos). Par défaut : `<cwd>/assets`. */
  assetsDir?: string
  maxBodyBytes?: number
  /** Reçoit un événement par requête (jamais le contenu des échanges). Par défaut : JSON sur stderr. */
  audit?: (event: AuditEvent) => void
}

const MIME: Record<string, string> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' }
const ERROR_BASE = 'https://civitas.example/registry/errors/'

function sendJson(res: ServerResponse, status: number, body: unknown, contentType = 'application/json; charset=utf-8') {
  const payload = JSON.stringify(body)
  res.writeHead(status, { 'content-type': contentType, 'content-length': Buffer.byteLength(payload) })
  res.end(payload)
}

/** Erreur au format RFC 9457 (application/problem+json). */
function sendProblem(res: ServerResponse, requestId: string, error: RegistryError) {
  if (error.code === 'TOO_MANY_REQUESTS') res.setHeader('retry-after', String((error.details as { retryAfterSeconds?: number } | undefined)?.retryAfterSeconds ?? 1))
  if (error.code === 'UNAUTHORIZED') res.setHeader('www-authenticate', 'Bearer')
  sendJson(res, error.httpStatus, {
    type: `${ERROR_BASE}${error.code.toLowerCase().replace(/_/g, '-')}`,
    title: error.code,
    status: error.httpStatus,
    code: error.code,
    detail: error.message,
    requestId,
    ...(error.details ? { details: error.details } : {}),
  }, 'application/problem+json; charset=utf-8')
}

async function readJson(req: IncomingMessage, limit: number): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += (chunk as Buffer).length
    if (size > limit) throw new RegistryError('INPUT_TOO_LARGE', `Corps de requête trop volumineux (> ${limit} octets)`)
    chunks.push(chunk as Buffer)
  }
  if (size === 0) return {}
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('objet attendu')
    return parsed as Record<string, unknown>
  } catch {
    throw new RegistryError('INVALID_INPUT', 'Corps JSON invalide (objet attendu)')
  }
}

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

const abortOnClose = (res: ServerResponse): AbortSignal => {
  const controller = new AbortController()
  res.on('close', () => { if (!res.writableEnded) controller.abort() })
  return controller.signal
}

function requireScope(principal: Principal, scope: Scope) {
  if (!principal.scopes.has(scope) && !principal.scopes.has('connectors:admin')) {
    throw new RegistryError('FORBIDDEN', `Portée requise : ${scope}`)
  }
}

const decode = (s: string) => { try { return decodeURIComponent(s) } catch { throw new RegistryError('INVALID_INPUT', 'Chemin mal encodé') } }

/** Sépare `nom:verbe` (méthodes personnalisées, style Google API) ; le verbe suit le dernier `:`. */
function splitVerb(segment: string): { name: string; verb?: string } {
  const i = segment.lastIndexOf(':')
  return i > 0 ? { name: decode(segment.slice(0, i)), verb: segment.slice(i + 1) } : { name: decode(segment) }
}

/**
 * API HTTP v1 du registre. Spécification : `openapi/openapi.yaml`.
 *
 * Plusieurs registres : `/v1/registries/{registre}/connectors/…` (mêmes routes) et `POST /v1/registries/{registre}:reload` (admin).
 * Opérations : `/healthz`, `/readyz`, `/metrics`, `/assets/*` ; `/v1/registries` ; `/v1/connectors` ; `/v1/connectors/{id}` ;
 * `/v1/connectors/{id}/auth:validate` ; `/v1/connectors/{id}/actions/{action}:run` ;
 * `/v1/connectors/{id}/(actions|triggers)/{nom}/properties/{prop}:options` ; `/v1/connectors/{id}/triggers/{trigger}:{enable|disable|test|run|handshake}`.
 */
export function createRegistryServer(source: RegistryHandle[] | ConnectorRuntime, options: ServerOptions): Server {
  const limit = options.maxBodyBytes ?? 10 * 1024 * 1024
  const policy = options.policy ?? new PolicyEnforcer()
  const audit = options.audit ?? ((e: AuditEvent) => console.error(JSON.stringify({ type: 'audit', ...e })))
  const handles: RegistryHandle[] = Array.isArray(source)
    ? source
    : [{
        id: options.registryId ?? 'default', default: true, registry: source.registry, runtime: source,
        reload: async () => ({ connectors: source.registry.size, versions: source.registry.listAll().length }),
      }]
  const defaultHandle = handles.find((h) => h.default) ?? (handles[0] as RegistryHandle)
  const byId = (id: string): RegistryHandle => {
    const h = handles.find((x) => x.id === id)
    if (!h) throw new RegistryError('NOT_FOUND', `Registre inconnu : ${id}`)
    return h
  }

  return createServer((req, res) => continueTrace(req.headers, () => handle(req, res)))

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const started = Date.now()
    const requestId = String(req.headers['x-request-id'] ?? randomUUID()).slice(0, 128)
    res.setHeader('x-request-id', requestId)
    const method = req.method ?? 'GET'
    const url = new URL(req.url ?? '/', 'http://localhost')
    const parts = url.pathname.split('/').filter(Boolean)
    let principal: Principal | undefined
    const event: Partial<AuditEvent> = {}
    try {
      // Opérations de santé : sans authentification, sans données.
      if (method === 'GET' && url.pathname === '/healthz') return sendJson(res, 200, { status: 'ok' })
      if (method === 'GET' && url.pathname === '/readyz') {
        const ready = handles.every((h) => h.registry.size > 0)
        return sendJson(res, ready ? 200 : 503, { status: ready ? 'ready' : 'not-ready', connectors: handles.reduce((n, h) => n + h.registry.size, 0) })
      }
      principal = await options.authenticator.authenticate(req)

      if (method === 'GET' && parts[0] === 'assets' && parts.length > 1) {
        requireScope(principal, 'connectors:read')
        if (sendAsset(res, options.assetsDir ?? join(process.cwd(), 'assets'), parts.slice(1).map(decode).join('/'))) return
        throw new RegistryError('NOT_FOUND', 'Actif introuvable')
      }
      if (method === 'GET' && url.pathname === '/metrics' && options.metrics) {
        requireScope(principal, 'connectors:admin')
        res.writeHead(200, { 'content-type': options.metrics.contentType })
        return void res.end(await options.metrics.render())
      }
      if (parts[0] !== 'v1') throw new RegistryError('NOT_FOUND', `Route inconnue : ${method} ${url.pathname}`)

      if (method === 'GET' && parts[1] === 'registries' && parts.length === 2) {
        requireScope(principal, 'connectors:read')
        return sendJson(res, 200, { items: handles.map((h) => ({ id: h.id, default: h.default, connectors: h.registry.size, versions: h.registry.listAll().length })) })
      }
      // /v1/registries/{id}/connectors/... : mêmes routes que /v1/connectors/..., sur le registre nommé
      let handle = defaultHandle
      if (parts[1] === 'registries' && parts.length >= 3) {
        const head0 = splitVerb(parts[2] as string)
        if (method === 'POST' && parts.length === 3 && head0.verb === 'reload') {
          requireScope(principal, 'connectors:admin')
          const target = byId(head0.name)
          event.registry = target.id
          event.operation = 'registry.reload'
          return sendJson(res, 200, { id: target.id, ...(await target.reload()) })
        }
        if (parts[3] !== 'connectors') throw new RegistryError('NOT_FOUND', `Route inconnue : ${method} ${url.pathname}`)
        handle = byId(head0.name)
        parts.splice(1, 2) // ['v1','registries',id,'connectors',…] -> ['v1','connectors',…]
      }
      event.registry = handle.id
      const { registry, runtime } = handle
      if (parts[1] !== 'connectors') throw new RegistryError('NOT_FOUND', `Route inconnue : ${method} ${url.pathname}`)

      // GET /v1/connectors
      if (method === 'GET' && parts.length === 2) {
        requireScope(principal, 'connectors:read')
        const q = (url.searchParams.get('q') ?? '').toLowerCase()
        const category = url.searchParams.get('category')
        const capability = url.searchParams.get('capability')
        const onlyAvailable = url.searchParams.get('available')
        const pageSize = Math.min(Math.max(Number(url.searchParams.get('limit') ?? 50) || 50, 1), 200)
        const offset = Number.parseInt(Buffer.from(url.searchParams.get('cursor') ?? '', 'base64url').toString() || '0', 10) || 0
        const items = (await registry.summaries())
          .filter((s) => policy.isConnectorVisible(principal as Principal, s.name))
          .filter((s) => !q || `${s.name} ${s.displayName} ${s.description}`.toLowerCase().includes(q))
          .filter((s) => !category || (s.categories ?? []).includes(category as never))
          .filter((s) => !capability || ((s as { requires?: string[] }).requires ?? []).includes(capability))
          .map((s) => ({ ...s, availability: runtime.availabilityOf((s as { requires?: string[] }).requires, s.name) }))
          .filter((s) => onlyAvailable === null || (onlyAvailable === 'true') === (s.availability.status !== 'unavailable'))
        const page = items.slice(offset, offset + pageSize)
        const next = offset + pageSize < items.length ? Buffer.from(String(offset + pageSize)).toString('base64url') : undefined
        return sendJson(res, 200, { total: items.length, items: page, ...(next ? { nextCursor: next } : {}) })
      }

      if (parts.length < 3) throw new RegistryError('NOT_FOUND', `Route inconnue : ${method} ${url.pathname}`)
      const head = splitVerb(parts[2] as string)
      const name = head.name
      event.connector = name
      policy.assertConnector(principal, name.split('@')[0] as string)

      // GET /v1/connectors/{id}
      if (method === 'GET' && parts.length === 3 && !head.verb) {
        requireScope(principal, 'connectors:read')
        const d = await registry.describe(name)
        return sendJson(res, 200, { ...d, availability: runtime.availabilityOf(d.requires, name) })
      }

      if (method === 'POST') {
        requireScope(principal, 'connectors:execute')
        await policy.consume(principal)
        const body = await readJson(req, limit)
        const timeoutHeader = Number(req.headers['x-timeout-ms'])
        const control = {
          signal: abortOnClose(res),
          timeoutMs: Number.isFinite(timeoutHeader) && timeoutHeader > 0 ? timeoutHeader : (typeof body['timeoutMs'] === 'number' ? body['timeoutMs'] : undefined),
        }
        const common = { connector: name, auth: body['auth'], input: body['input'] as Record<string, unknown> | undefined, ...control }
        const authFor = (operation: string) => resolveAuth(body['auth'], { principal: principal as Principal, connector: name.split('@')[0] as string, operation }, policy, runtime.secretsFor(name))
        // POST /v1/connectors/{id}/auth:validate
        if (parts.length === 4 && parts[3] === 'auth:validate') {
          event.operation = 'auth.validate'
          return sendJson(res, 200, await runtime.validateAuth(name, await authFor('auth:validate'), 0, control))
        }
        // POST /v1/connectors/{id}/actions/{action}:run
        if (parts.length === 5 && parts[3] === 'actions') {
          const { name: action, verb } = splitVerb(parts[4] as string)
          if (verb === 'run') {
            event.operation = `action.${action}`
            return sendJson(res, 200, await runtime.executeAction({
              ...common, auth: await authFor(action), action, requestId,
              idempotencyKey: req.headers['idempotency-key'] as string | undefined,
            }))
          }
        }
        // POST /v1/connectors/{id}/(actions|triggers)/{x}/properties/{prop}:options
        if (parts.length === 7 && (parts[3] === 'actions' || parts[3] === 'triggers') && parts[5] === 'properties') {
          const { name: property, verb } = splitVerb(parts[6] as string)
          if (verb === 'options') {
            event.operation = `options.${property}`
            const holder = decode(parts[4] as string)
            return sendJson(res, 200, await runtime.options({
              ...common, auth: await authFor(holder), property, searchValue: body['searchValue'] as string | undefined,
              ...(parts[3] === 'actions' ? { action: holder } : { trigger: holder }),
            }))
          }
        }
        // POST /v1/connectors/{id}/triggers/{trigger}:{op}
        if (parts.length === 5 && parts[3] === 'triggers') {
          const { name: trigger, verb } = splitVerb(parts[4] as string)
          if (verb && ['enable', 'disable', 'test', 'run', 'handshake'].includes(verb)) {
            event.operation = `trigger.${trigger}.${verb}`
            return sendJson(res, 200, await runtime.triggerOperation({
              ...common, auth: await authFor(trigger), trigger, operation: verb as never, payload: body['payload'] as never,
              webhookUrl: body['webhookUrl'] as string | undefined, subscriptionId: body['subscriptionId'] as string | undefined,
              isResubscribe: body['isResubscribe'] as boolean | undefined, requestId,
            }))
          }
        }
      }
      throw new RegistryError('NOT_FOUND', `Route inconnue : ${method} ${url.pathname}`)
    } catch (error) {
      const known = error instanceof RegistryError ? error : new RegistryError('EXECUTION_FAILED', 'Erreur interne')
      if (!(error instanceof RegistryError)) console.error(JSON.stringify({ type: 'internal-error', requestId, message: error instanceof Error ? error.message : String(error) }))
      event.code = known.code
      if (!res.headersSent) sendProblem(res, requestId, known)
    } finally {
      audit({
        ts: new Date().toISOString(), requestId, client: principal?.client ?? 'unauthenticated', subject: principal?.subject,
        registry: event.registry, method, route: url.pathname.replace(/\/registries\/[^/:]+/, '/registries/{registry}').replace(/\/connectors\/[^/]+/, '/connectors/{id}'), connector: event.connector, operation: event.operation,
        status: res.statusCode, code: event.code, durationMs: Date.now() - started,
      })
    }
  }
}
