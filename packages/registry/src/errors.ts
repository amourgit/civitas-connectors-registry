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
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'TIMEOUT'
  | 'MEMORY_LIMIT'
  | 'OUTPUT_TOO_LARGE'
  | 'INPUT_TOO_LARGE'
  | 'TOO_MANY_REQUESTS'
  | 'WORKER_CRASHED'
  | 'CANCELLED'
  | 'INTEGRITY_ERROR'

const HTTP_STATUS: Record<RegistryErrorCode, number> = {
  CONNECTOR_NOT_FOUND: 404,
  ACTION_NOT_FOUND: 404,
  TRIGGER_NOT_FOUND: 404,
  PROPERTY_NOT_FOUND: 404,
  NOT_FOUND: 404,
  INVALID_INPUT: 400,
  AUTH_REQUIRED: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  HOST_CAPABILITY_UNAVAILABLE: 501,
  EXECUTION_FAILED: 502,
  TIMEOUT: 504,
  MEMORY_LIMIT: 502,
  OUTPUT_TOO_LARGE: 502,
  INPUT_TOO_LARGE: 413,
  TOO_MANY_REQUESTS: 429,
  WORKER_CRASHED: 502,
  CANCELLED: 499,
  INTEGRITY_ERROR: 500,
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
