import { ExecutionType } from '@civitas/connector-types'
import type { ConnectorRegistry } from './registry'
import { jsonSafe } from './registry'
import type { HostPorts } from '@civitas/connector-sdk'
import { availability as computeAvailability } from '@civitas/connector-sdk'
import { createInMemoryPorts } from './ports'
import { legacyContext, legacyServer } from './legacy-context'
import { HostCapabilityError, RegistryError } from './errors'

export type PortsFactory = (request: { connector: string }) => HostPorts

type Json = Record<string, unknown>

export type ExecuteActionRequest = {
  connector: string
  action: string
  /** Valeur d'authentification (forme du connecteur : secret, OAuth2, auth personnalisée...). */
  auth?: unknown
  /** Valeurs des propriétés de l'action. */
  input?: Json
  /** Reprise après attente : payload de reprise. */
  resumePayload?: unknown
}

export type ExecuteActionResult = {
  output: unknown
  /** Réponse HTTP demandée par l'action (stop / respond), si présente. */
  stopResponse?: unknown
  respondResponse?: unknown
  /** Vrai si l'action a demandé une pause (non supportée sans hôte compatible). */
  paused?: boolean
  durationMs: number
}

export type OptionsRequest = {
  connector: string
  /** `action` OU `trigger` doit être renseigné. */
  action?: string
  trigger?: string
  property: string
  auth?: unknown
  input?: Json
  searchValue?: string
}

export type TriggerOperation = 'enable' | 'disable' | 'test' | 'run' | 'handshake'

export type TriggerRequest = {
  connector: string
  trigger: string
  operation: TriggerOperation
  auth?: unknown
  input?: Json
  /** Payload d'un webhook entrant (opérations run / handshake). */
  payload?: { body?: unknown; headers?: Record<string, string>; queryParams?: Record<string, string> }
  webhookUrl?: string
}

const isNil = (v: unknown): v is null | undefined => v === null || v === undefined

function resolveProps(defs: Record<string, any> | undefined, input: Json | undefined, where: string): Json { // eslint-disable-line @typescript-eslint/no-explicit-any
  const values: Json = { ...(input ?? {}) }
  const missing: string[] = []
  for (const [key, def] of Object.entries(defs ?? {})) {
    if (isNil(values[key]) && !isNil(def?.defaultValue)) values[key] = def.defaultValue
    if (def?.required === true && isNil(values[key])) missing.push(key)
  }
  if (missing.length > 0) {
    throw new RegistryError('INVALID_INPUT', `Propriétés requises manquantes pour ${where} : ${missing.join(', ')}`, { missing })
  }
  return values
}

/** Ports en mémoire partagés entre les appels (le kv persiste pendant la vie du processus). */
function sharedInMemoryPorts(): PortsFactory {
  const ports = createInMemoryPorts()
  return () => ports
}

export class ConnectorRuntime {
  constructor(
    public readonly registry: ConnectorRegistry,
    private readonly portsFactory: PortsFactory = sharedInMemoryPorts(),
  ) {}

  /** Disponibilité d'un connecteur au regard des ports fournis par cet hôte. */
  async availability(connector: string, ports: Partial<HostPorts> = this.portsFactory({ connector })) {
    const meta = await this.registry.describe(connector)
    return computeAvailability(meta.requires as never, ports)
  }

  /** Disponibilité à partir d'une liste de capacités requises (sans charger le connecteur). */
  availabilityOf(requires: readonly string[] | undefined, connector = '') {
    return computeAvailability(requires as never, this.portsFactory({ connector }))
  }

  private async assertAvailable(connector: string, ports: HostPorts) {
    const a = await this.availability(connector, ports)
    if (a.status === 'unavailable') {
      throw new RegistryError('HOST_CAPABILITY_UNAVAILABLE', `Le connecteur "${connector}" requiert : ${a.missing.join(', ')}`, { missing: a.missing })
    }
  }

  async executeAction(req: ExecuteActionRequest): Promise<ExecuteActionResult> {
    const { piece, action } = await this.registry.getAction(req.connector, req.action)
    if (!isNil(piece.auth) && action.requireAuth && isNil(req.auth)) {
      throw new RegistryError('AUTH_REQUIRED', `L'action ${req.connector}/${req.action} requiert une authentification`)
    }
    const ports = this.portsFactory({ connector: req.connector })
    await this.assertAvailable(req.connector, ports)
    const propsValue = resolveProps(action.props as Record<string, unknown>, req.input, `${req.connector}/${req.action}`)
    const state: { stop?: unknown; respond?: unknown; paused: boolean } = { paused: false }
    const context = {
      ...legacyContext(ports, req.auth, propsValue),
      executionType: isNil(req.resumePayload) ? ExecutionType.BEGIN : ExecutionType.RESUME,
      resumePayload: req.resumePayload,
      run: {
        id: `run-${Date.now()}`,
        canPause: false,
        stop: (p?: { response?: unknown }) => { state.stop = p?.response ?? true },
        respond: (p?: { response?: unknown }) => { state.respond = p?.response ?? true },
        pause: () => { state.paused = true },
        createWaitpoint: async () => { throw new HostCapabilityError('waitpoint') },
        waitForWaitpoint: () => { state.paused = true },
      },
      generateResumeUrl: () => { throw new HostCapabilityError('resume') },
    }
    const started = Date.now()
    try {
      const output = await action.run(context as never)
      return {
        output: jsonSafe(output),
        ...(state.stop !== undefined ? { stopResponse: jsonSafe(state.stop) } : {}),
        ...(state.respond !== undefined ? { respondResponse: jsonSafe(state.respond) } : {}),
        ...(state.paused ? { paused: true } : {}),
        durationMs: Date.now() - started,
      }
    } catch (error) {
      if (error instanceof RegistryError) throw error
      throw new RegistryError('EXECUTION_FAILED', error instanceof Error ? error.message : String(error), {
        connector: req.connector, action: req.action,
      })
    }
  }

  async validateAuth(connector: string, auth: unknown, authIndex = 0): Promise<{ valid: boolean; error?: string }> {
    const piece = await this.registry.load(connector)
    const def = Array.isArray(piece.auth) ? piece.auth[authIndex] : piece.auth
    if (!def) return { valid: true }
    if (typeof def.validate !== 'function') return { valid: true }
    const ports = this.portsFactory({ connector })
    const server = legacyServer(ports)
    const result = await def.validate({
      auth: auth as never,
      server: { ...server, mintOidcToken: (server as { mintOidcToken?: (p: { audience: string }) => Promise<string> }).mintOidcToken ?? (async () => { throw new HostCapabilityError('identity:oidc') }) },
    })
    return result.valid ? { valid: true } : { valid: false, error: result.error }
  }

  /** Résout les options d'une propriété déroulante, ou les propriétés d'une propriété dynamique. */
  async options(req: OptionsRequest) {
    if (!req.action && !req.trigger) throw new RegistryError('INVALID_INPUT', '"action" ou "trigger" est requis')
    const props = req.action
      ? (await this.registry.getAction(req.connector, req.action)).action.props
      : (await this.registry.getTrigger(req.connector, req.trigger as string)).trigger.props
    const prop = (props as Record<string, any>)[req.property] // eslint-disable-line @typescript-eslint/no-explicit-any
    if (!prop) throw new RegistryError('PROPERTY_NOT_FOUND', `Propriété inconnue : ${req.property}`)
    const ports = this.portsFactory({ connector: req.connector })
    const base = legacyContext(ports, req.auth, {})
    const ctx = { auth: req.auth, server: base.server, project: base.project, flows: base.flows, connections: base.connections, searchValue: req.searchValue }
    const input = req.input ?? {}
    try {
      if (typeof prop.options === 'function') return jsonSafe(await prop.options({ ...input, auth: req.auth }, ctx))
      if (typeof prop.props === 'function') return jsonSafe(await prop.props({ ...input, auth: req.auth }, ctx))
    } catch (error) {
      throw new RegistryError('EXECUTION_FAILED', error instanceof Error ? error.message : String(error))
    }
    throw new RegistryError('INVALID_INPUT', `La propriété ${req.property} n'est pas dynamique`)
  }

  async triggerOperation(req: TriggerRequest): Promise<{ operation: TriggerOperation; result: unknown }> {
    const { trigger } = await this.registry.getTrigger(req.connector, req.trigger)
    const ports = this.portsFactory({ connector: req.connector })
    await this.assertAvailable(req.connector, ports)
    const propsValue = resolveProps(trigger.props as Record<string, unknown>, req.input, `${req.connector}/${req.trigger}`)
    const schedule: unknown[] = []
    const listeners: unknown[] = []
    const webhookUrl = req.webhookUrl ?? `${ports.publicUrl ?? ''}/webhooks/${req.connector}/${req.trigger}`
    const context = {
      ...legacyContext(ports, req.auth, propsValue),
      webhookUrl,
      payload: { body: req.payload?.body ?? {}, headers: req.payload?.headers ?? {}, queryParams: req.payload?.queryParams ?? {} },
      setSchedule: (s: unknown) => { schedule.push(s) },
      app: { createListeners: (l: unknown) => { listeners.push(l) } },
    }
    try {
      switch (req.operation) {
        case 'enable':
          await trigger.onEnable(context as never)
          return { operation: 'enable', result: { schedule, listeners } }
        case 'disable':
          await trigger.onDisable(context as never)
          return { operation: 'disable', result: { ok: true } }
        case 'test':
          return { operation: 'test', result: jsonSafe(await trigger.test(context as never)) }
        case 'run':
          return { operation: 'run', result: jsonSafe(await trigger.run(context as never)) }
        case 'handshake':
          return { operation: 'handshake', result: jsonSafe(await trigger.onHandshake(context as never)) }
        default:
          throw new RegistryError('INVALID_INPUT', `Opération de trigger inconnue : ${String(req.operation)}`)
      }
    } catch (error) {
      if (error instanceof RegistryError) throw error
      throw new RegistryError('EXECUTION_FAILED', error instanceof Error ? error.message : String(error))
    }
  }
}
