import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { parse } from 'yaml'
import { z } from 'zod'
import { AdapterSchema, loadPorts, PortsSchema } from './adapters'
import { Executor } from './executor'
import { IntegrityGuard, loadLock } from './integrity'
import { DEFAULT_EGRESS, DEFAULT_LIMITS } from './limits'
import type { Metrics } from './metrics'
import { createInMemoryPorts } from './ports'
import { ConnectorRegistry } from './registry'
import { ConnectorRuntime, type PortsFactory } from './runtime'

const Source = z.discriminatedUnion('type', [
  z.object({ type: z.literal('directory'), path: z.string() }),
  z.object({ type: z.literal('packages'), root: z.string().default('node_modules'), scope: z.string().default('@civitas') }),
])

const RegistrySchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  default: z.boolean().optional(),
  sources: z.array(Source).min(1),
  /** Filtre du catalogue : motifs `*` sur le nom des connecteurs. */
  policy: z.object({ allow: z.array(z.string()).optional(), deny: z.array(z.string()).optional() }).default({}),
  limits: z.object({
    timeoutMs: z.number(), maxTimeoutMs: z.number(), memoryMb: z.number(), maxOutputBytes: z.number(),
    maxInputBytes: z.number(), maxConcurrent: z.number(), maxQueue: z.number(),
  }).partial().default({}),
  egress: z.object({ blockPrivate: z.boolean().optional(), allow: z.array(z.string()).optional() }).default({}),
  assets: z.object({ baseUrl: z.string().optional(), dir: z.string().optional() }).default({}),
  catalog: z.string().optional(),
  lock: z.object({ file: z.string(), publicKey: z.string().optional(), requireSignature: z.boolean().optional() }).optional(),
  publicUrl: z.string().optional(),
  /** Ports fournis par des adaptateurs ; les ports non déclarés kv/files restent ceux en mémoire. */
  ports: PortsSchema.optional(),
})

export const RegistryConfigSchema = z.object({
  registries: z.array(RegistrySchema).min(1),
  /** Export des traces, commun à tous les registres. */
  telemetry: AdapterSchema.optional(),
}).superRefine((cfg, ctx) => {
  const ids = cfg.registries.map((r) => r.id)
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', message: 'Identifiants de registre en double' })
  if (cfg.registries.filter((r) => r.default).length > 1) ctx.addIssue({ code: 'custom', message: 'Un seul registre peut être « default »' })
})

export type RegistryConfig = z.infer<typeof RegistryConfigSchema>
export type RegistryDefinition = z.infer<typeof RegistrySchema>

export function loadRegistryConfig(file: string): { config: RegistryConfig; baseDir: string } {
  const parsed = RegistryConfigSchema.safeParse(parse(readFileSync(file, 'utf8')))
  if (!parsed.success) throw new Error(`Configuration invalide (${file}) : ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`)
  return { config: parsed.data, baseDir: dirname(resolve(file)) }
}

const toRegex = (glob: string) => new RegExp(`^${glob.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`)

/** Un registre prêt à servir : catalogue, runtime isolé, possibilité de recharger ses sources. */
export type RegistryHandle = {
  id: string
  default: boolean
  registry: ConnectorRegistry
  runtime: ConnectorRuntime
  executor?: Executor
  /** Relit les sources (nouveaux connecteurs, nouvelles versions) sans redémarrer. */
  reload(): Promise<{ connectors: number; versions: number }>
}

export type BuildOptions = {
  baseDir: string
  /** `false` désactive l'isolation (développement). */
  isolate?: boolean
  workerEntry?: string
  metrics?: Metrics
  portsFor?: (def: RegistryDefinition) => PortsFactory
  /** Chemin de la clé de vérification des manifestes si absent de la configuration (REGISTRY_LOCK_PUBLIC_KEY). */
  development?: boolean
}

export function buildRegistry(def: RegistryDefinition, options: BuildOptions, isDefault: boolean): RegistryHandle {
  const at = (p: string) => resolve(options.baseDir, p)
  const allow = (def.policy.allow ?? ['*']).map(toRegex)
  const deny = (def.policy.deny ?? []).map(toRegex)
  let guard: IntegrityGuard | undefined
  if (def.lock) {
    guard = new IntegrityGuard(loadLock({
      file: at(def.lock.file),
      publicKey: def.lock.publicKey ? (def.lock.publicKey.includes('BEGIN') ? def.lock.publicKey : at(def.lock.publicKey)) : undefined,
      requireSignature: def.lock.requireSignature ?? !options.development,
    }))
  } else if (!options.development && options.isolate !== false) {
    // Production sans manifeste : autorisé, mais à signaler (la CI et `lock verify` couvrent le cas).
    console.error(JSON.stringify({ type: 'warning', registry: def.id, message: 'Aucun manifeste figé (lock) configuré : l\'intégrité du code des connecteurs n\'est pas vérifiée' }))
  }
  const admit = (e: { name: string; version: string }) =>
    allow.some((r) => r.test(e.name)) && !deny.some((r) => r.test(e.name)) && (guard ? guard.admit(e as never) : true)
  const build = () => {
    const registry = new ConnectorRegistry({
      assetsBaseUrl: def.assets.baseUrl ?? (def.publicUrl ? `${def.publicUrl.replace(/\/$/, '')}/assets` : undefined),
      catalogDir: def.catalog ? at(def.catalog) : undefined,
      admit,
      beforeLoad: guard ? guard.check : undefined,
    })
    for (const s of def.sources) {
      if (s.type === 'directory') registry.scan(at(s.path))
      else registry.scanPackages(at(s.root), s.scope)
    }
    return registry
  }
  let registry = build()
  const executor = options.isolate === false ? undefined : new Executor({
    limits: { ...DEFAULT_LIMITS, ...def.limits },
    egress: { ...DEFAULT_EGRESS, ...def.egress } as never,
    workerEntry: options.workerEntry,
    onMetric: (e) => options.metrics?.observe({ ...e, registry: def.id } as never),
  })
  const ports = options.portsFor?.(def) ?? (() => {
    const p = { ...createInMemoryPorts({ publicUrl: def.publicUrl }), ...(def.ports ? loadPorts(def.ports, options.baseDir) : {}) }
    const internal = new Set(def.ports?.internalHttp ?? [])
    // `slack@^2` désigne le connecteur `slack`.
    return ({ connector }: { connector: string }) => (internal.has(connector.split('@')[0] as string) ? { ...p, internalHttp: true } : p)
  })()
  const handle: RegistryHandle = {
    id: def.id, default: isDefault, registry,
    runtime: undefined as unknown as ConnectorRuntime, executor,
    async reload() {
      registry = build()
      handle.registry = registry
      handle.runtime = new ConnectorRuntime(registry, ports, { executor, onMetric: (e) => options.metrics?.observe({ ...e, registry: def.id } as never) })
      return { connectors: registry.size, versions: registry.listAll().length }
    },
  }
  handle.runtime = new ConnectorRuntime(registry, ports, { executor, onMetric: (e) => options.metrics?.observe({ ...e, registry: def.id } as never) })
  return handle
}

export function buildRegistries(config: RegistryConfig, options: BuildOptions): RegistryHandle[] {
  const explicit = config.registries.find((r) => r.default)
  return config.registries.map((def, i) => buildRegistry(def, options, explicit ? def === explicit : i === 0))
}
