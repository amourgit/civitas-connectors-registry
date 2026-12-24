import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Action, Connector, Trigger } from '@civitas/connector-sdk'
import { inferCapabilities } from './capabilities'
import { RegistryError } from './errors'

export type CatalogEntry = {
  /** Nom court du connecteur (ex: "slack"), identique au nom du dossier. */
  name: string
  /** Nom du paquet npm (ex: "@civitas/connector-slack"). */
  packageName: string
  version: string
  group: 'core' | 'community' | 'custom' | 'external'
  directory: string
  main: string
}

export type ConnectorModule = Record<string, unknown>

type Loader = () => Connector<any> | Promise<Connector<any>> // eslint-disable-line @typescript-eslint/no-explicit-any

export type RegistryOptions = {
  /** Base des URLs d'actifs (`asset:...`) : votre CDN ou `<url publique>/assets`. Par défaut `/assets` (servi par l'API). */
  assetsBaseUrl?: string
  /** Dossier du catalogue statique (index.json + connectors/<nom>.json). Détecté automatiquement à la racine du dépôt. */
  catalogDir?: string
}


export function isConnector(value: unknown): value is Connector<any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  return !!value && typeof value === 'object' && typeof (value as Connector).metadata === 'function' && typeof (value as Connector).actions === 'function'
}

export function jsonSafe(value: unknown): unknown {
  const text = JSON.stringify(value, (_key, v) => (typeof v === 'function' ? undefined : v))
  return text === undefined ? undefined : JSON.parse(text)
}

function serializeProps(props: Record<string, any> | undefined) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const out: Record<string, unknown> = {}
  for (const [key, prop] of Object.entries(props ?? {})) {
    const dynamic = typeof prop?.options === 'function' || typeof prop?.props === 'function'
    out[key] = { ...(jsonSafe(prop) as object), ...(dynamic ? { dynamic: true } : {}) }
  }
  return out
}

export class ConnectorRegistry {
  private readonly entries = new Map<string, CatalogEntry>()
  private readonly loaders = new Map<string, Loader>()
  private readonly cache = new Map<string, Connector<any>>() // eslint-disable-line @typescript-eslint/no-explicit-any
  private catalogDir?: string
  constructor(private readonly options: RegistryOptions = {}) {
    this.catalogDir = options.catalogDir
  }

  /** Découvre les connecteurs dans un ou plusieurs dossiers `connectors/<groupe>/<nom>/package.json`. */
  static fromDirectories(roots: string[], options: RegistryOptions = {}): ConnectorRegistry {
    const registry = new ConnectorRegistry(options)
    for (const root of roots) registry.scan(resolve(root))
    return registry
  }

  /** Découvre les connecteurs à partir de la racine du dépôt (dossiers core/ et community/). */
  static fromRepositoryRoot(root: string, options: RegistryOptions = {}): ConnectorRegistry {
    const dir = existsSync(join(root, 'connectors')) ? join(root, 'connectors') : root
    const catalogDir = options.catalogDir ?? (existsSync(join(root, 'catalog', 'index.json')) ? join(root, 'catalog') : undefined)
    return ConnectorRegistry.fromDirectories([dir], { ...options, catalogDir })
  }

  scan(root: string): void {
    for (const group of readdirSync(root, { withFileTypes: true })) {
      if (!group.isDirectory()) continue
      const groupDir = join(root, group.name)
      if (existsSync(join(groupDir, 'package.json'))) {
        this.addDirectory(groupDir, 'external')
        continue
      }
      for (const c of readdirSync(groupDir, { withFileTypes: true })) {
        if (c.isDirectory() && existsSync(join(groupDir, c.name, 'package.json'))) {
          this.addDirectory(join(groupDir, c.name), group.name === 'core' || group.name === 'community' || group.name === 'custom' ? group.name : 'external')
        }
      }
    }
  }

  private addDirectory(directory: string, group: CatalogEntry['group']): void {
    const pkg = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')) as { name: string; version: string; main?: string }
    const name = pkg.name.replace(/^@[^/]+\/connector-/, '')
    this.entries.set(name, { name, packageName: pkg.name, version: pkg.version, group, directory, main: join(directory, pkg.main ?? './dist/src/index.js') })
  }

  /** Enregistre un connecteur déjà instancié (tests, connecteurs maison). */
  register(name: string, connector: Connector<any> | Loader, info: Partial<CatalogEntry> = {}): void { // eslint-disable-line @typescript-eslint/no-explicit-any
    this.entries.set(name, { name, packageName: info.packageName ?? name, version: info.version ?? '0.0.0', group: info.group ?? 'external', directory: info.directory ?? '', main: info.main ?? '' })
    this.loaders.set(name, typeof connector === 'function' ? connector : () => connector)
    this.cache.delete(name)
  }

  /** Chemin du module compilé d'un connecteur découvert sur disque (absent pour un connecteur enregistré en mémoire). */
  entryFor(name: string): string | undefined {
    const entry = this.entries.get(name)
    return entry && !this.loaders.has(name) && entry.main && existsSync(entry.main) ? entry.main : undefined
  }

  list(): CatalogEntry[] {
    return [...this.entries.values()].sort((a, b) => a.name.localeCompare(b.name))
  }

  has(name: string): boolean {
    return this.entries.has(name)
  }

  get size(): number {
    return this.entries.size
  }

  async load(name: string): Promise<Connector<any>> { // eslint-disable-line @typescript-eslint/no-explicit-any
    const cached = this.cache.get(name)
    if (cached) return cached
    const entry = this.entries.get(name)
    if (!entry) throw new RegistryError('CONNECTOR_NOT_FOUND', `Connecteur inconnu : ${name}`)
    const loader = this.loaders.get(name)
    let connector: unknown
    if (loader) {
      connector = await loader()
    } else {
      if (!existsSync(entry.main)) {
        throw new RegistryError('CONNECTOR_NOT_FOUND', `Connecteur "${name}" non compilé (${entry.main} introuvable). Lancez "bun run build".`)
      }
      const mod = require(entry.main) as ConnectorModule // eslint-disable-line @typescript-eslint/no-var-requires
      connector = Object.values(mod).find(isConnector)
    }
    if (!isConnector(connector)) throw new RegistryError('CONNECTOR_NOT_FOUND', `Le module "${name}" n'exporte aucun connecteur`)
    this.cache.set(name, connector)
    return connector
  }

  async getAction(name: string, action: string): Promise<{ connector: Connector<any>; action: Action }> { // eslint-disable-line @typescript-eslint/no-explicit-any
    const connector = await this.load(name)
    const found = connector.getAction(action)
    if (!found) throw new RegistryError('ACTION_NOT_FOUND', `Action inconnue : ${name}/${action}`)
    return { connector, action: found }
  }

  async getTrigger(name: string, trigger: string): Promise<{ connector: Connector<any>; trigger: Trigger }> { // eslint-disable-line @typescript-eslint/no-explicit-any
    const connector = await this.load(name)
    const found = connector.getTrigger(trigger)
    if (!found) throw new RegistryError('TRIGGER_NOT_FOUND', `Trigger inconnu : ${name}/${trigger}`)
    return { connector, trigger: found }
  }

  /** Résout une référence d'actif (`asset:logos/x.png`) en URL ; les URLs absolues sont laissées telles quelles. */
  private logo(url: string): string {
    if (!url.startsWith('asset:')) return url
    const base = (this.options.assetsBaseUrl ?? '/assets').replace(/\/$/, '')
    return `${base}/${url.slice('asset:'.length)}`
  }

  /** Métadonnées sérialisables (JSON) d'un connecteur : auth, actions, triggers et leurs propriétés. */
  async describe(name: string) {
    const entry = this.entries.get(name)
    if (!entry) throw new RegistryError('CONNECTOR_NOT_FOUND', `Connecteur inconnu : ${name}`)
    const staticFile = this.catalogDir && !this.loaders.has(name) ? join(this.catalogDir, 'connectors', `${name}.json`) : undefined
    if (staticFile && existsSync(staticFile)) {
      const doc = JSON.parse(readFileSync(staticFile, 'utf8')) as { logoUrl: string }
      return { ...doc, logoUrl: this.logo(doc.logoUrl) } as unknown as Awaited<ReturnType<ConnectorRegistry['describeLive']>>
    }
    return this.describeLive(name)
  }

  /** Charge réellement le connecteur et calcule ses métadonnées (ignore le catalogue statique). */
  async describeLive(name: string, options: { resolveAssets?: boolean } = {}) {
    const entry = this.entries.get(name)
    if (!entry) throw new RegistryError('CONNECTOR_NOT_FOUND', `Connecteur inconnu : ${name}`)
    const connector = await this.load(name)
    const meta = connector.metadata()
    const actions = Object.values(meta.actions).map((a: any) => ({ // eslint-disable-line @typescript-eslint/no-explicit-any
      name: a.name, displayName: a.displayName, description: a.description, requireAuth: a.requireAuth,
      classification: a.classification, props: serializeProps(a.props),
    }))
    const triggers = Object.values(meta.triggers).map((t: any) => ({ // eslint-disable-line @typescript-eslint/no-explicit-any
      name: t.name, displayName: t.displayName, description: t.description, type: t.type, requireAuth: t.requireAuth,
      props: serializeProps(t.props), sampleData: jsonSafe(t.sampleData),
    }))
    return {
      name,
      packageName: entry.packageName,
      version: entry.version,
      group: entry.group,
      displayName: meta.displayName,
      description: meta.description,
      logoUrl: options.resolveAssets === false ? meta.logoUrl : this.logo(meta.logoUrl),
      categories: meta.categories,
      authors: meta.authors,
      deprecated: meta.deprecated ?? false,
      requires: (meta.requires ?? (entry.directory ? inferCapabilities(entry.directory) : [])) as string[],
      auth: jsonSafe(meta.auth),
      actions,
      triggers,
    }
  }

  /** Résumés de tous les connecteurs (lecture du catalogue statique si présent : aucun connecteur n'est chargé). */
  async summaries() {
    const index = this.catalogDir ? join(this.catalogDir, 'index.json') : undefined
    if (index && existsSync(index)) {
      const { items } = JSON.parse(readFileSync(index, 'utf8')) as { items: Array<{ name: string; logoUrl: string }> }
      return items.filter((i) => this.entries.has(i.name)).map((i) => ({ ...i, logoUrl: this.logo(i.logoUrl) })) as Array<Awaited<ReturnType<ConnectorRegistry['summarize']>>>
    }
    const all = await Promise.all(this.list().map((e) => this.summarize(e.name).catch(() => undefined)))
    return all.filter((s): s is NonNullable<typeof s> => !!s)
  }

  /** Vue légère pour le catalogue (sans propriétés). */
  async summarize(name: string) {
    const d = await this.describe(name)
    return {
      name: d.name, displayName: d.displayName, description: d.description, logoUrl: d.logoUrl, categories: d.categories,
      version: d.version, group: d.group, actions: d.actions.length, triggers: d.triggers.length, requires: d.requires,
    }
  }
}
