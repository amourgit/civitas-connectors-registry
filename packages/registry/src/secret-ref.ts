/**
 * `auth: { "secretRef": "…" }` : l'appelant désigne un secret du coffre au lieu de l'envoyer.
 * Refusé par défaut : sans autorisation explicite, un client pourrait faire partir n'importe quel secret vers n'importe quel service.
 * Seule l'authentification ENTIÈRE peut être référencée (l'appelant ne choisit donc pas l'URL qui accompagne un mot de passe).
 */
import type { SecretsPort } from '@civitas/connector-sdk'
import type { Principal } from './auth'
import { HostCapabilityError, RegistryError } from './errors'
import type { PolicyEnforcer } from './policy'

/** `operation` : nom d'action ou de trigger ; `auth:validate` pour la vérification des identifiants. */
export type SecretUse = { principal: Principal; connector: string; operation: string }

export function secretRefOf(auth: unknown): string | undefined {
  if (!auth || typeof auth !== 'object' || Array.isArray(auth) || !('secretRef' in auth)) return undefined
  const ref = (auth as { secretRef: unknown }).secretRef
  if (typeof ref !== 'string' || ref.length === 0 || Object.keys(auth).length !== 1) {
    throw new RegistryError('INVALID_INPUT', '`auth.secretRef` doit être une chaîne et le seul champ de `auth`')
  }
  return ref
}

export async function resolveAuth(auth: unknown, use: SecretUse, policy: PolicyEnforcer, secrets: SecretsPort | undefined): Promise<unknown> {
  const ref = secretRefOf(auth)
  if (ref === undefined) return auth
  // L'autorisation précède tout accès au coffre : un refus ne révèle pas l'existence d'un secret.
  policy.assertSecret(use.principal, ref, use.connector, use.operation)
  if (!secrets) throw new HostCapabilityError('secrets')
  let value: string
  try {
    value = await secrets.resolve(ref)
  } catch (error) {
    console.error(JSON.stringify({ type: 'secret-error', ref, message: error instanceof Error ? error.message : String(error) }))
    throw new RegistryError('EXECUTION_FAILED', 'Secret indisponible')
  }
  // Une authentification composée est stockée sous forme d'objet JSON ; sinon la chaîne est le secret.
  if (!value.trimStart().startsWith('{')) return value
  try {
    return JSON.parse(value) as unknown
  } catch {
    return value
  }
}
