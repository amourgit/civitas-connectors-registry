import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import semver from 'semver'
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
  /** Contrôle exécuté avant de charger un module depuis le disque (vérification d'intégrité). */
  beforeLoad?: (entry: CatalogEntry) => void | Promise<void>
  /** Filtre d'admission : seules les entrées acceptées sont servies (politique du registre, manifeste figé). */
  admit?: (entry: CatalogEntry) => boolean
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
  /** nom -> versions disponibles (la plus récente d'abord). */
  private readonly entries = new Map<string, CatalogEntry[]>()
  /** clé `nom@version` -> chargeur (connecteurs enregistrés en mémoire). */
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

  /** Découvre les connecteurs installés comme paquets (`<racine>/<scope>/connector-*`), p. ex. `node_modules/@civitas`. */
  scanPackages(root: string, scope: string): void {
    const dir = join(resolve(root), scope)
    if (!existsSync(dir)) return
    for (const c of readdirSync(dir, { withFileTypes: true })) {
      if ((c.isDirectory() || c.isSymbolicLink()) && c.name.startsWith('connector-') && existsSync(join(dir, c.name, 'package.json'))) {
        const pkg = JSON.parse(readFileSync(join(dir, c.name, 'package.json'), 'utf8')) as { main?: string }
        if (pkg.main) this.addDirectory(join(dir, c.name), 'external')
      }
    }
  }

  private addDirectory(directory: string, group: CatalogEntry['group']): void {
    const pkg = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')) as { name: string; version: string; main?: string }
    const name = pkg.name.replace(/^@[^/]+\/connector-/, '')
    this.addEntry({ name, packageName: pkg.name, version: pkg.version, group, directory, main: join(directory, pkg.main ?? './dist/src/index.js') })
  }

  /** Ajoute (ou remplace) une version d'un connecteur. */
  private addEntry(entry: CatalogEntry): void {
    if (this.options.admit && !this.options.admit(entry)) return
    const versions = (this.entries.get(entry.name) ?? []).filter((e) => e.version !== entry.version)
    versions.push(entry)
    versions.sort((a, b) => (semver.valid(a.version) && semver.valid(b.version) ? semver.rcompare(a.version, b.version) : b.version.localeCompare(a.version)))
    this.entries.set(entry.name, versions)
    this.cache.delete(`${entry.name}@${entry.version}`)
  }

  /**
   * Résout `nom` (dernière version stable, sinon la plus récente) ou `nom@plage` (plage semver) vers une entrée.
   * Une version exacte (`nom@1.2.3`) est aussi une plage valide.
   */
  resolve(spec: string): CatalogEntry {
    const at = spec.indexOf('@', 1)
    const name = at > 0 ? spec.slice(0, at) : spec
    const range = at > 0 ? spec.slice(at + 1) : undefined
    const versions = this.entries.get(name)
    if (!versions?.length) throw new RegistryError('CONNECTOR_NOT_FOUND', `Connecteur inconnu : ${name}`)
    if (range === undefined || range === '' || range === 'latest') {
      return versions.find((e) => !semver.prerelease(e.version)) ?? (versions[0] as CatalogEntry)
    }
    if (!semver.validRange(range)) throw new RegistryError('INVALID_INPUT', `Plage de versions invalide : ${range}`)
    const best = semver.maxSatisfying(versions.map((e) => e.version), range, { includePrerelease: true })
    const found = best ? versions.find((e) => e.version === best) : undefined
    if (!found) throw new RegistryError('CONNECTOR_NOT_FOUND', `Aucune version de "${name}" ne satisfait ${range} (disponibles : ${versions.map((e) => e.version).join(', ')})`)
    return found
  }

  /** Enregistre un connecteur déjà instancié (tests, connecteurs maison). */
  register(name: string, connector: Connector<any> | Loader, info: Partial<CatalogEntry> = {}): void { // eslint-disable-line @typescript-eslint/no-explicit-any
    const version = info.version ?? '0.0.0'
    this.addEntry({ name, packageName: info.packageName ?? name, version, group: info.group ?? 'external', directory: info.directory ?? '', main: info.main ?? '' })
    this.loaders.set(`${name}@${version}`, typeof connector === 'function' ? connector : () => connector)
  }

  /** Chemin du module compilé d'un connecteur découvert sur disque (absent pour un connecteur enregistré en mémoire). */
  entryFor(spec: string): string | undefined {
    const entry = this.resolve(spec)
    return !this.loaders.has(`${entry.name}@${entry.version}`) && entry.main && existsSync(entry.main) ? entry.main : undefined
  }

  /** Comme `entryFor`, après le contrôle d'intégrité : à utiliser avant de confier le module à un worker. */
  async verifiedEntryFor(spec: string): Promise<string | undefined> {
    const entry = this.resolve(spec)
    const path = this.entryFor(spec)
    if (path) await this.options.beforeLoad?.(entry)
    return path
  }

  /** Dernière version de chaque connecteur. */
  list(): CatalogEntry[] {
    return [...this.entries.values()].map((v) => this.resolve(v[0]!.name)).sort((a, b) => a.name.localeCompare(b.name))
  }

  /** Toutes les versions de tous les connecteurs. */
  listAll(): CatalogEntry[] {
    return [...this.entries.values()].flat().sort((a, b) => a.name.localeCompare(b.name))
  }

  versionsOf(name: string): string[] {
    return (this.entries.get(name) ?? []).map((e) => e.version)
  }

  has(spec: string): boolean {
    try { this.resolve(spec); return true } catch { return false }
  }

  /** Nombre de connecteurs (noms distincts). */
  get size(): number {
    return this.entries.size
  }

  /** Vide le cache de chargement (après remplacement de fichiers) ; le prochain appel recharge le module. */
  clearCache(): void {
    for (const entry of this.listAll()) {
      this.cache.delete(`${entry.name}@${entry.version}`)
      if (entry.main) delete require.cache[require.resolve(entry.main)]
    }
  }

  async load(spec: string): Promise<Connector<any>> { // eslint-disable-line @typescript-eslint/no-explicit-any
    const entry = this.resolve(spec)
    const key = `${entry.name}@${entry.version}`
    const cached = this.cache.get(key)
    if (cached) return cached
    const loader = this.loaders.get(key)
    let connector: unknown
    if (loader) {
      connector = await loader()
    } else {
      if (!existsSync(entry.main)) {
        throw new RegistryError('CONNECTOR_NOT_FOUND', `Connecteur "${entry.name}" non compilé (${entry.main} introuvable). Lancez "bun run build".`)
      }
      await this.options.beforeLoad?.(entry)
      const mod = require(entry.main) as ConnectorModule // eslint-disable-line @typescript-eslint/no-var-requires
      connector = Object.values(mod).find(isConnector)
    }
    if (!isConnector(connector)) throw new RegistryError('CONNECTOR_NOT_FOUND', `Le module "${entry.name}" n'exporte aucun connecteur`)
    this.cache.set(key, connector)
    return connector
  }

  async getAction(spec: string, action: string): Promise<{ connector: Connector<any>; action: Action }> { // eslint-disable-line @typescript-eslint/no-explicit-any
    const connector = await this.load(spec)
    const found = connector.getAction(action)
    if (!found) throw new RegistryError('ACTION_NOT_FOUND', `Action inconnue : ${spec}/${action}`)
    return { connector, action: found }
  }

  async getTrigger(spec: string, trigger: string): Promise<{ connector: Connector<any>; trigger: Trigger }> { // eslint-disable-line @typescript-eslint/no-explicit-any
    const connector = await this.load(spec)
    const found = connector.getTrigger(trigger)
    if (!found) throw new RegistryError('TRIGGER_NOT_FOUND', `Trigger inconnu : ${spec}/${trigger}`)
    return { connector, trigger: found }
  }

  /** Résout une référence d'actif (`asset:logos/x.png`) en URL ; les URLs absolues sont laissées telles quelles. */
  private logo(url: string): string {
    if (!url.startsWith('asset:')) return url
    const base = (this.options.assetsBaseUrl ?? '/assets').replace(/\/$/, '')
    return `${base}/${url.slice('asset:'.length)}`
  }

  /** Métadonnées sérialisables (JSON) d'un connecteur : auth, actions, triggers et leurs propriétés. */
  async describe(spec: string) {
    const entry = this.resolve(spec)
    const staticFile = this.catalogDir && !this.loaders.has(`${entry.name}@${entry.version}`) ? join(this.catalogDir, 'connectors', `${entry.name}.json`) : undefined
    if (staticFile && existsSync(staticFile)) {
      const doc = JSON.parse(readFileSync(staticFile, 'utf8')) as { logoUrl: string; version: string }
      if (doc.version === entry.version) {
        return { ...doc, versions: this.versionsOf(entry.name), logoUrl: this.logo(doc.logoUrl) } as unknown as Awaited<ReturnType<ConnectorRegistry['describeLive']>>
      }
    }
    return this.describeLive(spec)
  }

  /** Charge réellement le connecteur et calcule ses métadonnées (ignore le catalogue statique). */
  async describeLive(spec: string, options: { resolveAssets?: boolean } = {}) {
    const entry = this.resolve(spec)
    const name = entry.name
    const connector = await this.load(spec)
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
      versions: this.versionsOf(name),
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
      return items.filter((i) => this.has(i.name)).map((i) => ({ ...i, versions: this.versionsOf(i.name), logoUrl: this.logo(i.logoUrl) })) as Array<Awaited<ReturnType<ConnectorRegistry['summarize']>>>
    }
    const all = await Promise.all(this.list().map((e) => this.summarize(e.name).catch(() => undefined)))
    return all.filter((s): s is NonNullable<typeof s> => !!s)
  }

  /** Vue légère pour le catalogue (sans propriétés). */
  async summarize(spec: string) {
    const d = await this.describe(spec)
    return {
      name: d.name, displayName: d.displayName, description: d.description, logoUrl: d.logoUrl, categories: d.categories,
      version: d.version, versions: d.versions, group: d.group, actions: d.actions.length, triggers: d.triggers.length, requires: d.requires,
    }
  }
}
