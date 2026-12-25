import { timingSafeEqual } from 'node:crypto'
import type { IncomingMessage } from 'node:http'
import { createRemoteJWKSet, errors as joseErrors, jwtVerify, type JWTVerifyGetKey } from 'jose'
import { RegistryError } from './errors'

export type Scope = 'connectors:read' | 'connectors:execute' | 'connectors:admin'

/** Identité de l'appelant telle que le registre la connaît : un client technique et ses portées. Rien d'autre. */
export type Principal = {
  /** Identifiant du client (claim `azp`, sinon `client_id`). */
  client: string
  /** Sujet du jeton (service account), pour l'audit. */
  subject?: string
  scopes: ReadonlySet<string>
}

export interface Authenticator {
  authenticate(req: IncomingMessage): Promise<Principal>
}

const bearer = (req: IncomingMessage): string | undefined => {
  const header = req.headers['authorization']
  const m = typeof header === 'string' ? /^Bearer\s+(.+)$/i.exec(header) : null
  return m?.[1]
}

export type JwtAuthOptions = {
  issuer: string
  audience: string
  /** Par défaut : `<issuer>/protocol/openid-connect/certs` (Keycloak). */
  jwksUri?: string
  clockToleranceSeconds?: number
  /** Claim contenant les portées (défaut `scope`, chaîne séparée par des espaces ; `scp` accepté). */
  scopeClaim?: string
  /** Remplace la récupération réseau des clés (tests). */
  keySet?: JWTVerifyGetKey
  /** Délai minimal entre deux rechargements du JWKS pour un `kid` inconnu (rotation de clés). */
  jwksCooldownMs?: number
}

/**
 * Valide un jeton d'accès émis par Keycloak (ou tout fournisseur OIDC) : signature (JWKS, rotation gérée), `iss`, `aud`, `exp`, `nbf`.
 * Échoue fermé : si les clés sont injoignables, la requête est refusée.
 */
export class JwtAuthenticator implements Authenticator {
  private readonly keys: JWTVerifyGetKey
  constructor(private readonly options: JwtAuthOptions) {
    const jwks = options.jwksUri ?? `${options.issuer.replace(/\/$/, '')}/protocol/openid-connect/certs`
    this.keys = options.keySet ?? createRemoteJWKSet(new URL(jwks), { cooldownDuration: options.jwksCooldownMs ?? 30_000, timeoutDuration: 5_000 })
  }

  async authenticate(req: IncomingMessage): Promise<Principal> {
    const token = bearer(req)
    if (!token) throw new RegistryError('UNAUTHORIZED', 'Jeton absent (en-tête Authorization: Bearer)')
    try {
      const { payload } = await jwtVerify(token, this.keys, {
        issuer: this.options.issuer,
        audience: this.options.audience,
        algorithms: ['RS256', 'ES256', 'PS256'],
        clockTolerance: this.options.clockToleranceSeconds ?? 5,
      })
      const claim = payload[this.options.scopeClaim ?? 'scope'] ?? payload['scp']
      const scopes = new Set<string>(Array.isArray(claim) ? claim.map(String) : typeof claim === 'string' ? claim.split(/\s+/).filter(Boolean) : [])
      const client = String(payload['azp'] ?? payload['client_id'] ?? '')
      if (!client) throw new RegistryError('UNAUTHORIZED', 'Jeton sans client identifiable (azp)')
      return { client, subject: payload.sub, scopes }
    } catch (error) {
      if (error instanceof RegistryError) throw error
      if (error instanceof joseErrors.JWKSTimeout) throw new RegistryError('UNAUTHORIZED', 'Clés de signature indisponibles')
      throw new RegistryError('UNAUTHORIZED', 'Jeton invalide ou expiré')
    }
  }
}

/** Développement uniquement : une clé statique donne toutes les portées. Refusé en production (voir `createAuthenticator`). */
export class ApiKeyAuthenticator implements Authenticator {
  constructor(private readonly key: string) {}
  async authenticate(req: IncomingMessage): Promise<Principal> {
    const given = Buffer.from(String(req.headers['x-api-key'] ?? ''))
    const expected = Buffer.from(this.key)
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new RegistryError('UNAUTHORIZED', 'Clé API invalide ou absente')
    return { client: 'api-key', scopes: new Set(['connectors:read', 'connectors:execute', 'connectors:admin']) }
  }
}

/** Développement uniquement : aucune authentification. */
export class NoAuthenticator implements Authenticator {
  async authenticate(): Promise<Principal> {
    return { client: 'anonymous', scopes: new Set(['connectors:read', 'connectors:execute', 'connectors:admin']) }
  }
}

export type AuthConfig =
  | { mode: 'jwt'; jwt: JwtAuthOptions }
  | { mode: 'apikey'; key: string }
  | { mode: 'none' }

export function createAuthenticator(config: AuthConfig, env: { development: boolean }): Authenticator {
  if (config.mode === 'jwt') return new JwtAuthenticator(config.jwt)
  if (!env.development) throw new Error(`Le mode d'authentification "${config.mode}" n'est autorisé qu'en développement (MODE=development)`)
  return config.mode === 'apikey' ? new ApiKeyAuthenticator(config.key) : new NoAuthenticator()
}

export function authConfigFromEnv(env: NodeJS.ProcessEnv = process.env): AuthConfig {
  const mode = env['AUTH_MODE'] ?? (env['REGISTRY_API_KEY'] ? 'apikey' : 'jwt')
  if (mode === 'jwt') {
    const issuer = env['AUTH_ISSUER']
    const audience = env['AUTH_AUDIENCE']
    if (!issuer || !audience) throw new Error('AUTH_ISSUER et AUTH_AUDIENCE sont requis en mode jwt (ou AUTH_MODE=apikey|none avec MODE=development)')
    return { mode: 'jwt', jwt: { issuer, audience, jwksUri: env['AUTH_JWKS_URI'] } }
  }
  if (mode === 'apikey') {
    if (!env['REGISTRY_API_KEY']) throw new Error('REGISTRY_API_KEY est requis en mode apikey')
    return { mode: 'apikey', key: env['REGISTRY_API_KEY'] }
  }
  if (mode === 'none') return { mode: 'none' }
  throw new Error(`AUTH_MODE inconnu : ${mode}`)
}
