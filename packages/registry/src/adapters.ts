/**
 * Chargement des adaptateurs de ports désignés par la configuration. Le cœur n'importe aucun adaptateur :
 * chacun est un module exportant `createPort(options)`, résolu à l'exécution.
 */
import { z } from 'zod'

const Adapter = z.strictObject({
  /** Nom de paquet, ou chemin relatif au fichier de configuration. */
  adapter: z.string().min(1),
  /** `${VAR}` est remplacé par la variable d'environnement du même nom. */
  options: z.record(z.string(), z.unknown()).default({}),
})

export const PortsSchema = z.strictObject({
  kv: Adapter.optional(),
  files: Adapter.optional(),
  secrets: Adapter.optional(),
  identity: Adapter.optional(),
  /** Autorise les connecteurs de ce registre à joindre le réseau interne. */
  internalHttp: z.boolean().optional(),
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

/** Construit les ports déclarés. Toute anomalie interrompt le démarrage. */
export function loadPorts(definition: PortsDefinition, baseDir: string, env: NodeJS.ProcessEnv = process.env): Record<string, unknown> {
  const ports: Record<string, unknown> = definition.internalHttp ? { internalHttp: true } : {}
  for (const name of Object.keys(METHODS) as Array<keyof typeof METHODS>) {
    const declared = definition[name]
    if (!declared) continue
    try {
      const file = require.resolve(declared.adapter, { paths: [baseDir, __dirname] })
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require(file) as { createPort?: (options: unknown) => Record<string, unknown> }
      if (typeof module.createPort !== 'function') throw new Error('le module n\'exporte pas `createPort`')
      const port = module.createPort(interpolate(declared.options, env))
      const missing = METHODS[name].filter((m) => typeof port?.[m] !== 'function')
      if (missing.length > 0) throw new Error(`méthodes absentes : ${missing.join(', ')}`)
      ports[name] = port
    } catch (error) {
      throw new Error(`Port « ${name} » (${declared.adapter}) : ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  return ports
}
