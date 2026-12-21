/**
 * Contrat neutre entre un connecteur et son hôte.
 * Un connecteur déclare les capacités dont il a besoin (`requires`) ; l'hôte fournit les ports correspondants.
 */

export const CAPABILITIES = ['kv', 'files', 'secrets', 'public-url', 'identity:oidc', 'http:internal', 'legacy:host-api'] as const

/** `legacy:host-api` marque l'usage de l'ancienne API serveur (apiUrl/token) : à supprimer en P5, jamais fourni. */
export type Capability = (typeof CAPABILITIES)[number]

export type KvPort = {
  get<T>(key: string): Promise<T | null>
  put<T>(key: string, value: T, options?: { ttlSeconds?: number }): Promise<void>
  delete(key: string): Promise<void>
}

export type FilesPort = {
  write(params: { name: string; data: Uint8Array | AsyncIterable<Uint8Array>; contentType?: string }): Promise<{ id: string; url: string }>
}

export type SecretsPort = {
  /** Résout une référence de secret (`secretRef`) en valeur. */
  resolve(ref: string): Promise<string>
}

export type IdentityPort = {
  /** Obtient un jeton d'identité fédéré (OIDC) pour l'audience demandée. */
  token(params: { audience: string; scopes?: string[] }): Promise<string>
}

export type LogPort = {
  info(message: string, fields?: Record<string, unknown>): void
  warn(message: string, fields?: Record<string, unknown>): void
  error(message: string, fields?: Record<string, unknown>): void
}

export type HostPorts = {
  log: LogPort
  clock: { now(): Date }
  kv?: KvPort
  files?: FilesPort
  secrets?: SecretsPort
  identity?: IdentityPort
  /** URL publique du registre (webhooks, redirections). */
  publicUrl?: string
  /** Autorise l'accès réseau vers des adresses internes (connecteurs maison). */
  internalHttp?: boolean
}

/** Capacités fournies par un ensemble de ports. */
export function providedCapabilities(ports: Partial<HostPorts>): Set<Capability> {
  const provided = new Set<Capability>()
  if (ports.kv) provided.add('kv')
  if (ports.files) provided.add('files')
  if (ports.secrets) provided.add('secrets')
  if (ports.identity) provided.add('identity:oidc')
  if (ports.publicUrl) provided.add('public-url')
  if (ports.internalHttp) provided.add('http:internal')
  return provided
}

/** Capacités manquantes bloquantes (exclut `legacy:host-api`, traité comme dégradation). */
export function missingCapabilities(requires: readonly Capability[] | undefined, ports: Partial<HostPorts>): Capability[] {
  const provided = providedCapabilities(ports)
  return (requires ?? []).filter((c) => c !== 'legacy:host-api' && !provided.has(c))
}

export type Availability = { status: 'available' | 'degraded' | 'unavailable'; missing: Capability[]; legacy: boolean }

/**
 * `unavailable` : une capacité requise n'est pas fournie.
 * `degraded` : le connecteur utilise encore l'ancienne API serveur (`legacy:host-api`) ; certaines actions peuvent échouer (suppression prévue en P5).
 */
export function availability(requires: readonly Capability[] | undefined, ports: Partial<HostPorts>): Availability {
  const missing = missingCapabilities(requires, ports)
  const legacy = (requires ?? []).includes('legacy:host-api')
  return { status: missing.length > 0 ? 'unavailable' : legacy ? 'degraded' : 'available', missing, legacy }
}
