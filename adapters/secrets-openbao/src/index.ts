/**
 * OpenBao / Vault, moteur KV v2, par l'API HTTP (deux appels : pas de dépendance cliente nécessaire).
 * Référence : `chemin/du/secret` (objet entier en JSON) ou `chemin/du/secret#champ`.
 * Aucune mise en cache des secrets : une rotation est prise en compte immédiatement.
 */
import type { SecretsPort } from '@civitas/connector-sdk'
import { z } from 'zod'

const Options = z.strictObject({
  address: z.string().regex(/^https?:\/\//),
  mount: z.string().default('secret'),
  /** Sous-arbre réservé au registre ; les références ne peuvent pas en sortir. */
  prefix: z.string().default(''),
  namespace: z.string().optional(),
  auth: z.union([
    z.strictObject({ token: z.string().min(1) }),
    z.strictObject({ roleId: z.string().min(1), secretId: z.string().min(1), path: z.string().default('approle') }),
  ]),
  timeoutMs: z.number().int().positive().default(5000),
})

const SEGMENT = /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/

export function createPort(raw: unknown): SecretsPort {
  const options = Options.parse(raw)
  const base = options.address.replace(/\/$/, '')
  let session: { token: string; expiresAt: number } | undefined

  function call(path: string, init: { method?: string; token?: string; body?: unknown }) {
    return fetch(`${base}/v1/${path}`, {
      method: init.method ?? 'GET',
      headers: {
        ...(init.token ? { 'x-vault-token': init.token } : {}),
        ...(options.namespace ? { 'x-vault-namespace': options.namespace } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      redirect: 'error',
      signal: AbortSignal.timeout(options.timeoutMs),
    })
  }

  async function token(renew = false): Promise<string> {
    const auth = options.auth
    if ('token' in auth) return auth.token
    if (!renew && session && session.expiresAt > Date.now()) return session.token
    const res = await call(`auth/${auth.path}/login`, { method: 'POST', body: { role_id: auth.roleId, secret_id: auth.secretId } })
    if (!res.ok) throw new Error(`Connexion AppRole refusée (${res.status})`)
    const { auth: issued } = (await res.json()) as { auth: { client_token: string; lease_duration: number } }
    session = { token: issued.client_token, expiresAt: Date.now() + Math.max(issued.lease_duration - 30, 0) * 1000 }
    return session.token
  }

  return {
    async resolve(ref) {
      const [path = '', field, ...rest] = ref.split('#')
      const segments = [...options.prefix.split('/').filter(Boolean), ...path.split('/')]
      if (rest.length > 0 || !segments.every((s) => SEGMENT.test(s))) throw new Error(`Référence de secret invalide : « ${ref} »`)
      const url = `${options.mount}/data/${segments.join('/')}`
      let res = await call(url, { token: await token() })
      // Jeton révoqué avant son terme : une seule reconnexion.
      if (res.status === 403 && 'roleId' in options.auth) res = await call(url, { token: await token(true) })
      if (!res.ok) throw new Error(`Lecture du secret « ${path} » impossible (${res.status})`)
      const { data } = (await res.json()) as { data: { data: Record<string, unknown> } }
      if (field === undefined) return JSON.stringify(data.data)
      const value = Object.prototype.hasOwnProperty.call(data.data, field) ? data.data[field] : undefined
      if (value === undefined) throw new Error(`Champ « ${field} » absent du secret « ${path} »`)
      return typeof value === 'string' ? value : JSON.stringify(value)
    },
  }
}
