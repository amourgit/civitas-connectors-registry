import { readFileSync } from 'node:fs'
import { RateLimiterMemory } from 'rate-limiter-flexible'
import { RegistryError } from './errors'
import type { Principal } from './auth'

export type ClientRule = {
  /** Connecteurs accessibles (motifs `*`). Défaut : tous. */
  allow?: string[]
  /** Connecteurs refusés (prioritaire sur `allow`). */
  deny?: string[]
  /** Requêtes d'exécution par minute. */
  rateLimitPerMinute?: number
  /** Secrets utilisables via `auth.secretRef`. Aucun par défaut ; ignoré dans la règle `default`. */
  secrets?: SecretGrant[]
}

export type SecretGrant = {
  /** Motif `*` sur la référence. */
  ref: string
  /** Motifs `*` sur les connecteurs autorisés à recevoir le secret. */
  connectors: string[]
  /** Motifs `*` sur les actions/triggers. Sans cette liste : tout sauf `custom_api_call` (URL libre). */
  operations?: string[]
}

/** Politique d'accès par client technique (`azp`). Aucune notion d'utilisateur ni de rôle métier. */
export type AccessPolicy = {
  default?: ClientRule
  clients?: Record<string, ClientRule>
}

const toRegex = (glob: string) => new RegExp(`^${glob.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`)

export class PolicyEnforcer {
  private readonly limiters = new Map<number, RateLimiterMemory>()
  constructor(private readonly policy: AccessPolicy = {}) {}

  static fromFile(path: string): PolicyEnforcer {
    return new PolicyEnforcer(JSON.parse(readFileSync(path, 'utf8')) as AccessPolicy)
  }

  private rule(client: string): ClientRule {
    return { ...this.policy.default, ...this.policy.clients?.[client] }
  }

  assertConnector(principal: Principal, connector: string): void {
    const rule = this.rule(principal.client)
    const denied = (rule.deny ?? []).some((g) => toRegex(g).test(connector))
    const allowed = !rule.allow || rule.allow.some((g) => toRegex(g).test(connector))
    if (denied || !allowed) throw new RegistryError('FORBIDDEN', `Le client "${principal.client}" n'a pas accès au connecteur "${connector}"`)
  }

  isConnectorVisible(principal: Principal, connector: string): boolean {
    try { this.assertConnector(principal, connector); return true } catch { return false }
  }

  /** Les octrois viennent uniquement de la règle nominative du client, jamais de `default`. */
  assertSecret(principal: Principal, ref: string, connector: string, operation: string): void {
    const any = (globs: string[], value: string) => globs.some((g) => toRegex(g).test(value))
    const clients = this.policy.clients
    const grants = clients && Object.prototype.hasOwnProperty.call(clients, principal.client) ? clients[principal.client]?.secrets ?? [] : []
    const granted = grants.some((g) =>
      toRegex(g.ref).test(ref) && any(g.connectors, connector) && (g.operations ? any(g.operations, operation) : operation !== 'custom_api_call'))
    if (!granted) throw new RegistryError('FORBIDDEN', `Le client \"${principal.client}\" ne peut pas utiliser ce secret avec \"${connector}/${operation}\"`)
  }

  /** Consomme une exécution du quota du client ; lève 429 si dépassé. */
  async consume(principal: Principal): Promise<void> {
    const perMinute = this.rule(principal.client).rateLimitPerMinute
    if (!perMinute) return
    let limiter = this.limiters.get(perMinute)
    if (!limiter) { limiter = new RateLimiterMemory({ points: perMinute, duration: 60 }); this.limiters.set(perMinute, limiter) }
    try {
      await limiter.consume(principal.client)
    } catch (rejection) {
      const wait = Math.ceil(((rejection as { msBeforeNext?: number }).msBeforeNext ?? 1000) / 1000)
      throw new RegistryError('TOO_MANY_REQUESTS', 'Quota de requêtes dépassé pour ce client', { retryAfterSeconds: wait })
    }
  }
}
