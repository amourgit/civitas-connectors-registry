import type { IdentityPort } from '@civitas/connector-sdk'
import { decodeJwt } from 'jose'
import { Issuer, type Client } from 'openid-client'
import { z } from 'zod'

const Options = z.strictObject({
  /** Ex. `https://sso.example.org/realms/civitas`. */
  issuer: z.url(),
  clientId: z.string().min(1),
  clientSecret: z.string().min(1),
  /**
   * Liste fermée des audiences qu'un connecteur peut demander. `scope` désigne le « client scope » Keycloak
   * portant le mapper d'audience correspondant.
   */
  audiences: z.record(z.string(), z.strictObject({ scope: z.string().optional() })),
  /** Marge de renouvellement avant expiration. */
  refreshSkewSeconds: z.number().int().min(0).default(30),
})

export type KeycloakIdentityOptions = z.input<typeof Options>

export function createPort(raw: unknown): IdentityPort {
  const options = Options.parse(raw)
  const cache = new Map<string, { token: string; expiresAt: number }>()
  const pending = new Map<string, Promise<string>>()
  let client: Promise<Client> | undefined

  // Découverte paresseuse ; un échec n'est pas mémorisé (le fournisseur peut démarrer après le registre).
  const getClient = () => {
    client ??= Issuer.discover(options.issuer)
      .then((issuer) => new issuer.Client({ client_id: options.clientId, client_secret: options.clientSecret }))
      .catch((error) => { client = undefined; throw error })
    return client
  }

  async function request(audience: string, scope: string, key: string): Promise<string> {
    const set = await (await getClient()).grant({ grant_type: 'client_credentials', ...(scope ? { scope } : {}) })
    const token = set.access_token
    if (!token) throw new Error('Le fournisseur d\'identité n\'a renvoyé aucun jeton')
    const claims = decodeJwt(token)
    // Échec fermé : un jeton valable pour une autre audience ne sort jamais du port.
    if (![claims.aud ?? []].flat().includes(audience)) {
      throw new Error(`Le jeton obtenu ne vise pas l'audience « ${audience} » (vérifier le mapper d'audience Keycloak)`)
    }
    const expiresAt = (claims.exp ?? 0) - options.refreshSkewSeconds
    if (expiresAt > Date.now() / 1000) cache.set(key, { token, expiresAt })
    return token
  }

  return {
    async token({ audience, scopes = [] }) {
      const allowed = options.audiences[audience]
      if (!Object.prototype.hasOwnProperty.call(options.audiences, audience) || !allowed) {
        throw new Error(`Audience non autorisée : « ${audience} »`)
      }
      // Seul le scope configuré est demandé : un connecteur ne peut pas élargir ses droits.
      const extra = scopes.filter((s) => s !== allowed.scope)
      if (extra.length > 0) throw new Error(`Portées non autorisées : ${extra.join(', ')}`)
      const scope = allowed.scope ?? ''
      const key = audience
      const hit = cache.get(key)
      if (hit && hit.expiresAt > Date.now() / 1000) return hit.token
      let running = pending.get(key)
      if (!running) {
        running = request(audience, scope, key).finally(() => pending.delete(key))
        pending.set(key, running)
      }
      return running
    },
  }
}
