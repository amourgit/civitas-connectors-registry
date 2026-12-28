import { createHash } from 'node:crypto'
import { availability as computeAvailability } from '@civitas/connector-sdk'
import type { HostPorts } from '@civitas/connector-sdk'
import type { Executor } from './executor'
import { HostCapabilityError, RegistryError } from './errors'
import { isNil, performJob, resolveProps, type Job } from './operations'
import { traceJob } from './tracing'
import { createInMemoryPorts } from './ports'
import type { ConnectorRegistry } from './registry'

export type PortsFactory = (request: { connector: string }) => HostPorts

type Json = Record<string, unknown>

type Control = {
  /** Délai demandé (plafonné par la politique d'exécution). */
  timeoutMs?: number
  /** Annulation par l'appelant (fermeture de la connexion HTTP, par exemple). */
  signal?: AbortSignal
}

export type ExecuteActionRequest = Control & {
  connector: string
  action: string
  /** Valeur d'authentification (forme du connecteur : secret, OAuth2, auth personnalisée...). */
  auth?: unknown
  /** Valeurs des propriétés de l'action. */
  input?: Json
  requestId?: string
  /** Rejouer la même clé renvoie le résultat déjà obtenu (nécessite le port kv). */
  idempotencyKey?: string
}

export type ExecuteActionResult = {
  output: unknown
  requestId: string
  durationMs: number
  /** Vrai si le résultat vient du cache d'idempotence. */
  replayed?: boolean
}

export type OptionsRequest = Control & {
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

export type TriggerRequest = Control & {
  connector: string
  trigger: string
  operation: TriggerOperation
  auth?: unknown
  input?: Json
  /** Identifiant stable de l'abonnement (portée du kv `SUBSCRIPTION`). */
  subscriptionId?: string
  /** Vrai si l'abonnement est réactivé alors qu'un état existe déjà. */
  isResubscribe?: boolean
  /** Payload d'un webhook entrant (opérations run / handshake). */
  payload?: { body?: unknown; headers?: Record<string, string>; queryParams?: Record<string, string> }
  webhookUrl?: string
  requestId?: string
}

export type RuntimeOptions = {
  /** Exécuteur isolé (processus enfant). Sans lui, les connecteurs s'exécutent dans le processus courant (développement, tests). */
  executor?: Executor
  /** Durée de conservation d'un résultat d'idempotence. */
  idempotencyTtlSeconds?: number
  onMetric?: (event: { connector: string; kind: string; status: string; durationMs: number }) => void
}

/** Ports en mémoire partagés entre les appels (le kv persiste pendant la vie du processus). */
function sharedInMemoryPorts(): PortsFactory {
  const ports = createInMemoryPorts()
  return () => ports
}

function scopeKv(ports: HostPorts, connector: string): HostPorts {
  const kv = ports.kv
  if (!kv) return ports
  const key = (k: string) => `c:${connector}:${k}`
  return { ...ports, kv: { get: (k) => kv.get(key(k)), put: (k, v, o) => kv.put(key(k), v, o), delete: (k) => kv.delete(key(k)) } }
}

const fingerprint = (value: unknown) => createHash('sha256').update(JSON.stringify(value ?? null)).digest('hex')

export class ConnectorRuntime {
  private readonly executor?: Executor
  private readonly idempotencyTtl: number
  private readonly onMetric?: RuntimeOptions['onMetric']

  constructor(
    public readonly registry: ConnectorRegistry,
    private readonly portsFactory: PortsFactory = sharedInMemoryPorts(),
    options: RuntimeOptions = {},
  ) {
    this.executor = options.executor
    this.idempotencyTtl = options.idempotencyTtlSeconds ?? 600
    this.onMetric = options.onMetric
  }

  /** Coffre fourni par l'hôte pour ce connecteur, s'il existe. */
  secretsFor(connector: string) {
    return this.portsFactory({ connector }).secrets
  }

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

  /** Exécute un job : dans un worker isolé si un exécuteur est configuré et que le connecteur est compilé, sinon dans le processus. */
  private dispatch(job: Job, ports: HostPorts, control: Control): Promise<any> { // eslint-disable-line @typescript-eslint/no-explicit-any
    return traceJob(job, () => this.runJob(job, ports, control))
  }

  private async runJob(job: Job, ports: HostPorts, control: Control): Promise<any> { // eslint-disable-line @typescript-eslint/no-explicit-any
    const entry = await this.registry.verifiedEntryFor(job.connector)
    // Le kv est cloisonné par connecteur : aucun ne lit ni n'écrase l'état d'un autre.
    ports = scopeKv(ports, job.connector.split('@')[0] as string)
    if (this.executor && entry) {
      return this.executor.run({ entry, job, ports, timeoutMs: control.timeoutMs, signal: control.signal })
    }
    const started = Date.now()
    try {
      const value = await performJob(await this.registry.load(job.connector), ports, job)
      this.onMetric?.({ connector: job.connector.split('@')[0] as string, kind: job.kind, status: 'ok', durationMs: Date.now() - started })
      return value
    } catch (error) {
      this.onMetric?.({ connector: job.connector.split('@')[0] as string, kind: job.kind, status: error instanceof RegistryError ? error.code : 'EXECUTION_FAILED', durationMs: Date.now() - started })
      throw error
    }
  }

  async executeAction(req: ExecuteActionRequest): Promise<ExecuteActionResult> {
    const { connector, action } = await this.registry.getAction(req.connector, req.action)
    if (!isNil(connector.auth) && action.requireAuth && isNil(req.auth)) {
      throw new RegistryError('AUTH_REQUIRED', `L'action ${req.connector}/${req.action} requiert une authentification`)
    }
    const ports = this.portsFactory({ connector: req.connector })
    await this.assertAvailable(req.connector, ports)
    // Validation des entrées côté superviseur : un appel invalide ne coûte pas de processus.
    resolveProps(action.props as Record<string, unknown>, req.input, `${req.connector}/${req.action}`)

    const idemKey = req.idempotencyKey && ports.kv ? `idem:${req.connector}:${req.action}:${req.idempotencyKey}` : undefined
    const print = idemKey ? fingerprint({ input: req.input, auth: req.auth }) : ''
    if (idemKey && ports.kv) {
      const cached = await ports.kv.get<{ print: string; result: ExecuteActionResult }>(idemKey)
      if (cached) {
        if (cached.print !== print) throw new RegistryError('INVALID_INPUT', 'Cette clé d\'idempotence a déjà servi avec une autre entrée')
        return { ...cached.result, replayed: true }
      }
    }
    const started = Date.now()
    const job: Job = { kind: 'action', connector: req.connector, action: req.action, auth: req.auth, input: req.input, requestId: req.requestId, idempotencyKey: req.idempotencyKey }
    const value = await this.dispatch(job, ports, req) as { output: unknown; requestId: string }
    const result: ExecuteActionResult = { output: value.output, requestId: value.requestId, durationMs: Date.now() - started }
    if (idemKey && ports.kv) await ports.kv.put(idemKey, { print, result }, { ttlSeconds: this.idempotencyTtl })
    return result
  }

  async validateAuth(connector: string, auth: unknown, authIndex = 0, control: Control = {}): Promise<{ valid: boolean; error?: string }> {
    await this.registry.load(connector)
    const ports = this.portsFactory({ connector })
    return this.dispatch({ kind: 'validate', connector, auth, authIndex }, ports, control)
  }

  /** Résout les options d'une propriété déroulante, ou les propriétés d'une propriété dynamique. */
  async options(req: OptionsRequest) {
    if (!req.action && !req.trigger) throw new RegistryError('INVALID_INPUT', '"action" ou "trigger" est requis')
    if (req.action) await this.registry.getAction(req.connector, req.action)
    else await this.registry.getTrigger(req.connector, req.trigger as string)
    const ports = this.portsFactory({ connector: req.connector })
    return this.dispatch({ kind: 'options', connector: req.connector, action: req.action, trigger: req.trigger, property: req.property, auth: req.auth, input: req.input, searchValue: req.searchValue }, ports, req)
  }

  async triggerOperation(req: TriggerRequest): Promise<{ operation: TriggerOperation; result: unknown }> {
    const { trigger } = await this.registry.getTrigger(req.connector, req.trigger)
    const ports = this.portsFactory({ connector: req.connector })
    await this.assertAvailable(req.connector, ports)
    resolveProps(trigger.props as Record<string, unknown>, req.input, `${req.connector}/${req.trigger}`)
    return this.dispatch({
      kind: 'trigger', connector: req.connector, trigger: req.trigger, operation: req.operation, auth: req.auth, input: req.input,
      subscriptionId: req.subscriptionId ?? `${req.connector}:${req.trigger}`, isResubscribe: req.isResubscribe,
      webhookUrl: req.webhookUrl ?? `${ports.publicUrl ?? ''}/webhooks/${req.connector}/${req.trigger}`, requestId: req.requestId, payload: req.payload,
    }, ports, req)
  }
}

export { HostCapabilityError }
