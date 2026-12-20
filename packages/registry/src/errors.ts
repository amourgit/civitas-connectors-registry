export type RegistryErrorCode =
  | 'CONNECTOR_NOT_FOUND'
  | 'ACTION_NOT_FOUND'
  | 'TRIGGER_NOT_FOUND'
  | 'PROPERTY_NOT_FOUND'
  | 'INVALID_INPUT'
  | 'AUTH_REQUIRED'
  | 'HOST_CAPABILITY_UNAVAILABLE'
  | 'EXECUTION_FAILED'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'

const HTTP_STATUS: Record<RegistryErrorCode, number> = {
  CONNECTOR_NOT_FOUND: 404,
  ACTION_NOT_FOUND: 404,
  TRIGGER_NOT_FOUND: 404,
  PROPERTY_NOT_FOUND: 404,
  NOT_FOUND: 404,
  INVALID_INPUT: 400,
  AUTH_REQUIRED: 400,
  UNAUTHORIZED: 401,
  HOST_CAPABILITY_UNAVAILABLE: 501,
  EXECUTION_FAILED: 502,
}

export class RegistryError extends Error {
  constructor(public readonly code: RegistryErrorCode, message: string, public readonly details?: unknown) {
    super(message)
    this.name = 'RegistryError'
  }
  get httpStatus(): number {
    return HTTP_STATUS[this.code]
  }
}

/** Levée quand un connecteur utilise une capacité d'hôte (sous-flux, attente, ...) que l'hôte n'implémente pas. */
export class HostCapabilityError extends RegistryError {
  constructor(capability: string) {
    super('HOST_CAPABILITY_UNAVAILABLE', `La capacité d'hôte "${capability}" n'est pas fournie par cet hôte`)
    this.name = 'HostCapabilityError'
  }
}
