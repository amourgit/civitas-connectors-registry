export type ExecutionLimits = {
  /** Durée par défaut d'une exécution. */
  timeoutMs: number
  /** Plafond que l'appelant ne peut pas dépasser. */
  maxTimeoutMs: number
  /** Mémoire du worker (tas V8). */
  memoryMb: number
  maxOutputBytes: number
  maxInputBytes: number
  /** Exécutions simultanées sur ce processus. */
  maxConcurrent: number
  /** Exécutions en attente avant de répondre 429. */
  maxQueue: number
}

export const DEFAULT_LIMITS: ExecutionLimits = {
  timeoutMs: 30_000,
  maxTimeoutMs: 15 * 60_000,
  memoryMb: 256,
  maxOutputBytes: 5 * 1024 * 1024,
  maxInputBytes: 10 * 1024 * 1024,
  maxConcurrent: 16,
  maxQueue: 64,
}

export type EgressPolicy = {
  /** Interdit les adresses privées, locales et réservées (défaut : vrai). */
  blockPrivate: boolean
  /** Destinations internes autorisées malgré le blocage : `hôte:port`, `hôte` ou CIDR. */
  allow: string[]
}

export const DEFAULT_EGRESS: EgressPolicy = { blockPrivate: true, allow: [] }

export function limitsFromEnv(env: NodeJS.ProcessEnv = process.env): ExecutionLimits {
  const n = (k: string, d: number) => (env[k] && Number.isFinite(Number(env[k])) ? Number(env[k]) : d)
  return {
    timeoutMs: n('EXEC_TIMEOUT_MS', DEFAULT_LIMITS.timeoutMs),
    maxTimeoutMs: n('EXEC_MAX_TIMEOUT_MS', DEFAULT_LIMITS.maxTimeoutMs),
    memoryMb: n('EXEC_MEMORY_MB', DEFAULT_LIMITS.memoryMb),
    maxOutputBytes: n('EXEC_MAX_OUTPUT_BYTES', DEFAULT_LIMITS.maxOutputBytes),
    maxInputBytes: n('EXEC_MAX_INPUT_BYTES', DEFAULT_LIMITS.maxInputBytes),
    maxConcurrent: n('EXEC_MAX_CONCURRENT', DEFAULT_LIMITS.maxConcurrent),
    maxQueue: n('EXEC_MAX_QUEUE', DEFAULT_LIMITS.maxQueue),
  }
}

export function egressFromEnv(env: NodeJS.ProcessEnv = process.env): EgressPolicy {
  return {
    blockPrivate: env['EGRESS_BLOCK_PRIVATE'] !== 'false',
    allow: (env['EGRESS_ALLOW'] ?? '').split(',').map((x) => x.trim()).filter(Boolean),
  }
}
