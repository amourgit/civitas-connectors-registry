import { randomUUID } from 'node:crypto'
import type { HostPorts, ServerContext, Store } from '@civitas/connector-sdk'
import { StoreScope } from '@civitas/connector-sdk'
import { HostCapabilityError } from './errors'

/** Presente le port `kv` sous la forme du `Store` des connecteurs. Portee SUBSCRIPTION : cle prefixee par l'abonnement. */
export function buildStore(ports: Partial<HostPorts>, subscriptionId: string): Store {
  const kv = ports.kv
  const need = () => { if (!kv) throw new HostCapabilityError('kv'); return kv }
  const key = (k: string, scope?: StoreScope) =>
    scope === StoreScope.SUBSCRIPTION ? `sub:${subscriptionId}:${k}` : `shared:${k}`
  return {
    put: async <T,>(k: string, value: T, scope?: StoreScope) => { await need().put(key(k, scope), value); return value },
    get: async <T,>(k: string, scope?: StoreScope) => need().get<T>(key(k, scope)),
    delete: async (k: string, scope?: StoreScope) => need().delete(key(k, scope)),
  }
}

export function buildFiles(ports: Partial<HostPorts>) {
  const need = () => { if (!ports.files) throw new HostCapabilityError('files'); return ports.files }
  return {
    write: async ({ fileName, data }: { fileName: string; data: Buffer | AsyncIterable<Uint8Array> }) =>
      (await need().write({ name: fileName, data: data as never })).url,
    upload: async ({ fileName, data }: { fileName: string; data: Buffer | AsyncIterable<Uint8Array> }) =>
      need().write({ name: fileName, data: data as never }),
  }
}

export function buildServer(ports: Partial<HostPorts>): ServerContext {
  const identity = ports.identity
  return {
    publicUrl: ports.publicUrl ?? '',
    ...(identity ? { mintOidcToken: ({ audience }: { audience: string }) => identity.token({ audience }) } : {}),
  }
}

export type ContextExtras = { requestId?: string; subscriptionId?: string; idempotencyKey?: string }

/** Contexte commun d'action/trigger, construit uniquement a partir des ports de l'hote. */
export function buildContext(ports: HostPorts, auth: unknown, propsValue: Record<string, unknown>, extras: ContextExtras = {}) {
  const requestId = extras.requestId ?? randomUUID()
  const subscriptionId = extras.subscriptionId ?? requestId
  return {
    auth,
    propsValue,
    store: buildStore(ports, subscriptionId),
    files: buildFiles(ports),
    server: buildServer(ports),
    requestId,
    log: ports.log,
    ...(extras.idempotencyKey ? { idempotencyKey: extras.idempotencyKey } : {}),
  }
}
