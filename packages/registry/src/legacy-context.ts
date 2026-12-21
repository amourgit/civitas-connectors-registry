import type { HostPorts, Store } from '@civitas/connector-sdk'
import { StoreScope } from '@civitas/connector-sdk'
import { HostCapabilityError } from './errors'

/**
 * Transitoire (jusqu'à la phase P3) : présente les ports d'hôte sous la forme du contexte actuel du SDK,
 * pour que les connecteurs existants fonctionnent sans changement. Aucun état de moteur n'est simulé :
 * les capacités absentes lèvent `HostCapabilityError`.
 */
export function legacyStore(ports: Partial<HostPorts>): Store {
  const kv = ports.kv
  const key = (k: string, scope?: StoreScope) => `${scope ?? StoreScope.PROJECT}:${k}`
  const need = () => { if (!kv) throw new HostCapabilityError('kv'); return kv }
  return {
    put: async <T,>(k: string, value: T, scope?: StoreScope) => { await need().put(key(k, scope), value); return value },
    get: async <T,>(k: string, scope?: StoreScope) => need().get<T>(key(k, scope)),
    delete: async (k: string, scope?: StoreScope) => need().delete(key(k, scope)),
  }
}

export function legacyFiles(ports: Partial<HostPorts>) {
  const need = () => { if (!ports.files) throw new HostCapabilityError('files'); return ports.files }
  return {
    write: async ({ fileName, data }: { fileName: string; data: Buffer | AsyncIterable<Uint8Array> }) =>
      (await need().write({ name: fileName, data: data as never })).url,
    upload: async ({ fileName, data }: { fileName: string; data: Buffer | AsyncIterable<Uint8Array> }) =>
      need().write({ name: fileName, data: data as never }),
  }
}

export function legacyServer(ports: Partial<HostPorts>) {
  const identity = ports.identity
  return {
    apiUrl: '',
    publicUrl: ports.publicUrl ?? '',
    token: '',
    ...(identity ? { mintOidcToken: ({ audience }: { audience: string }) => identity.token({ audience }) } : {}),
  }
}

const unavailable = (capability: string) => async () => { throw new HostCapabilityError(capability) }

export function legacyContext(ports: HostPorts, auth: unknown, propsValue: Record<string, unknown>) {
  return {
    auth,
    propsValue,
    store: legacyStore(ports),
    files: legacyFiles(ports),
    server: legacyServer(ports),
    connections: { get: unavailable('connections') },
    project: { id: 'standalone', externalId: async () => undefined },
    flows: { list: unavailable('flows'), current: { id: 'standalone', version: { id: 'standalone' } } },
    tags: { add: async () => undefined },
    step: { name: 'step' },
    output: { update: async () => undefined },
    agent: { tools: unavailable('agent.tools') },
  }
}
