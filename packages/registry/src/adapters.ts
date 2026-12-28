/**
 * Chargement des adaptateurs de ports désignés par la configuration. Le cœur n'importe aucun adaptateur :
 * chacun est un module exportant `createPort(options)`, résolu à l'exécution.
 */
import { z } from 'zod'

export const AdapterSchema = z.strictObject({
  /** Nom de paquet, ou chemin relatif au fichier de configuration. */
  adapter: z.string().min(1),
  /** `${VAR}` est remplacé par la variable d'environnement du même nom. */
  options: z.record(z.string(), z.unknown()).default({}),
})

export const PortsSchema = z.strictObject({
  kv: AdapterSchema.optional(),
  files: AdapterSchema.optional(),
  secrets: AdapterSchema.optional(),
  identity: AdapterSchema.optional(),
  /**
   * Connecteurs (noms exacts) dispensés du blocage des adresses privées. Préférez `egress.allow`, qui nomme les destinations.
   * Liste fermée : il n'existe plus d'ouverture pour tout un registre.
   */
  internalHttp: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]*$/)).optional(),
})

export type PortsDefinition = z.infer<typeof PortsSchema>

const METHODS = { kv: ['get', 'put', 'delete'], files: ['write'], secrets: ['resolve'], identity: ['token'] } as const

export function interpolate(value: unknown, env: NodeJS.ProcessEnv): unknown {
  if (typeof value === 'string') {
    return value.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (_, name: string) => {
      const found = env[name]
      if (found === undefined || found === '') throw new Error(`Variable d'environnement absente : ${name}`)
      return found
    })
  }
  if (Array.isArray(value)) return value.map((v) => interpolate(v, env))
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, interpolate(v, env)]))
  return value
}

function load(declared: z.infer<typeof AdapterSchema>, baseDir: string, env: NodeJS.ProcessEnv, factory: 'createPort' | 'createTelemetry') {
  const file = require.resolve(declared.adapter, { paths: [baseDir, __dirname] })
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const create = (require(file) as Record<string, unknown>)[factory]
  if (typeof create !== 'function') throw new Error(`le module n'exporte pas \`${factory}\``)
  return (create as (options: unknown) => Record<string, unknown>)(interpolate(declared.options, env))
}

export type Telemetry = { shutdown(): Promise<void> }

/** Démarre l'export de traces déclaré ; toute anomalie interrompt le démarrage. */
export function loadTelemetry(declared: z.infer<typeof AdapterSchema>, baseDir: string, env: NodeJS.ProcessEnv = process.env): Telemetry {
  try {
    const telemetry = load(declared, baseDir, env, 'createTelemetry')
    if (typeof telemetry?.['shutdown'] !== 'function') throw new Error('méthode absente : shutdown')
    return telemetry as unknown as Telemetry
  } catch (error) {
    throw new Error(`Télémétrie (${declared.adapter}) : ${error instanceof Error ? error.message : String(error)}`)
  }
}

/** Construit les ports déclarés. Toute anomalie interrompt le démarrage. */
export function loadPorts(definition: PortsDefinition, baseDir: string, env: NodeJS.ProcessEnv = process.env): Record<string, unknown> {
  const ports: Record<string, unknown> = {}
  for (const name of Object.keys(METHODS) as Array<keyof typeof METHODS>) {
    const declared = definition[name]
    if (!declared) continue
    try {
      const port = load(declared, baseDir, env, 'createPort')
      const missing = METHODS[name].filter((m) => typeof port?.[m] !== 'function')
      if (missing.length > 0) throw new Error(`méthodes absentes : ${missing.join(', ')}`)
      ports[name] = port
    } catch (error) {
      throw new Error(`Port « ${name} » (${declared.adapter}) : ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  return ports
}
