import type { Connector, HostPorts } from '@civitas/connector-sdk'
import { buildContext, buildServer } from './context'
import { RegistryError } from './errors'
import { jsonSafe } from './registry'

type Json = Record<string, unknown>

export const isNil = (v: unknown): v is null | undefined => v === null || v === undefined

export function resolveProps(defs: Record<string, any> | undefined, input: Json | undefined, where: string): Json { // eslint-disable-line @typescript-eslint/no-explicit-any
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

export const wrapError = (error: unknown, details?: unknown): RegistryError =>
  error instanceof RegistryError ? error : new RegistryError('EXECUTION_FAILED', error instanceof Error ? error.message : String(error), details)

/** Description sérialisable d'une opération à exécuter sur un connecteur (même format en local et dans un worker). */
export type Job =
  | { kind: 'action'; connector: string; action: string; auth?: unknown; input?: Json; requestId?: string; idempotencyKey?: string }
  | { kind: 'validate'; connector: string; auth?: unknown; authIndex?: number }
  | { kind: 'options'; connector: string; action?: string; trigger?: string; property: string; auth?: unknown; input?: Json; searchValue?: string }
  | {
      kind: 'trigger'; connector: string; trigger: string; operation: 'enable' | 'disable' | 'test' | 'run' | 'handshake'
      auth?: unknown; input?: Json; subscriptionId: string; isResubscribe?: boolean; webhookUrl: string; requestId?: string
      payload?: { body?: unknown; headers?: Record<string, string>; queryParams?: Record<string, string> }
    }

/** Exécute un job contre un connecteur déjà chargé, avec les ports fournis. Utilisé tel quel dans le processus ou dans un worker. */
export async function performJob(connector: Connector<any>, ports: HostPorts, job: Job): Promise<unknown> { // eslint-disable-line @typescript-eslint/no-explicit-any
  switch (job.kind) {
    case 'action': {
      const action = connector.getAction(job.action)
      if (!action) throw new RegistryError('ACTION_NOT_FOUND', `Action inconnue : ${job.connector}/${job.action}`)
      const propsValue = resolveProps(action.props as Record<string, unknown>, job.input, `${job.connector}/${job.action}`)
      const context = buildContext(ports, job.auth, propsValue, { requestId: job.requestId, idempotencyKey: job.idempotencyKey })
      try {
        return { output: jsonSafe(await action.run(context as never)), requestId: context.requestId }
      } catch (error) {
        throw wrapError(error, { connector: job.connector, action: job.action, requestId: context.requestId })
      }
    }
    case 'validate': {
      const def = Array.isArray(connector.auth) ? connector.auth[job.authIndex ?? 0] : connector.auth
      if (!def || typeof def.validate !== 'function') return { valid: true }
      const result = await def.validate({ auth: job.auth as never, server: buildServer(ports) })
      return result.valid ? { valid: true } : { valid: false, error: result.error }
    }
    case 'options': {
      const holder = job.action ? connector.getAction(job.action) : connector.getTrigger(job.trigger ?? '')
      if (!holder) throw new RegistryError(job.action ? 'ACTION_NOT_FOUND' : 'TRIGGER_NOT_FOUND', `Introuvable : ${job.connector}/${job.action ?? job.trigger}`)
      const prop = (holder.props as Record<string, any>)[job.property] // eslint-disable-line @typescript-eslint/no-explicit-any
      if (!prop) throw new RegistryError('PROPERTY_NOT_FOUND', `Propriété inconnue : ${job.property}`)
      const ctx = { auth: job.auth, server: buildServer(ports), searchValue: job.searchValue }
      const input = { ...(job.input ?? {}), auth: job.auth }
      try {
        if (typeof prop.options === 'function') return jsonSafe(await prop.options(input, ctx))
        if (typeof prop.props === 'function') return jsonSafe(await prop.props(input, ctx))
      } catch (error) {
        throw wrapError(error)
      }
      throw new RegistryError('INVALID_INPUT', `La propriété ${job.property} n'est pas dynamique`)
    }
    case 'trigger': {
      const trigger = connector.getTrigger(job.trigger)
      if (!trigger) throw new RegistryError('TRIGGER_NOT_FOUND', `Trigger inconnu : ${job.connector}/${job.trigger}`)
      const propsValue = resolveProps(trigger.props as Record<string, unknown>, job.input, `${job.connector}/${job.trigger}`)
      const schedule: unknown[] = []
      const listeners: unknown[] = []
      const context = {
        ...buildContext(ports, job.auth, propsValue, { requestId: job.requestId, subscriptionId: job.subscriptionId }),
        subscriptionId: job.subscriptionId,
        isResubscribe: job.isResubscribe ?? false,
        webhookUrl: job.webhookUrl,
        payload: { body: job.payload?.body ?? {}, headers: job.payload?.headers ?? {}, queryParams: job.payload?.queryParams ?? {} },
        setSchedule: (s: unknown) => { schedule.push(s) },
        app: { createListeners: (l: unknown) => { listeners.push(l) } },
      }
      try {
        switch (job.operation) {
          case 'enable': await trigger.onEnable(context as never); return { operation: 'enable', result: { schedule, listeners } }
          case 'disable': await trigger.onDisable(context as never); return { operation: 'disable', result: { ok: true } }
          case 'test': return { operation: 'test', result: jsonSafe(await trigger.test(context as never)) }
          case 'run': return { operation: 'run', result: jsonSafe(await trigger.run(context as never)) }
          case 'handshake': return { operation: 'handshake', result: jsonSafe(await trigger.onHandshake(context as never)) }
          default: throw new RegistryError('INVALID_INPUT', `Opération de trigger inconnue : ${String(job.operation)}`)
        }
      } catch (error) {
        throw wrapError(error)
      }
    }
  }
}
