import { fork, type ChildProcess } from 'node:child_process'
import { join } from 'node:path'
import type { HostPorts } from '@civitas/connector-sdk'
import { providedCapabilities } from '@civitas/connector-sdk'
import { RegistryError, type RegistryErrorCode } from './errors'
import { DEFAULT_EGRESS, DEFAULT_LIMITS, type EgressPolicy, type ExecutionLimits } from './limits'
import type { Job } from './operations'
import { collectSecrets, redact } from './redact'

export type ExecutorOptions = {
  limits?: Partial<ExecutionLimits>
  egress?: Partial<EgressPolicy>
  /** Chemin du worker compilé (défaut : `worker.js` à côté de ce fichier). */
  workerEntry?: string
  onMetric?: (event: { connector: string; kind: string; status: string; durationMs: number }) => void
}

export type RunRequest = {
  /** Chemin du module compilé du connecteur. */
  entry: string
  job: Job
  ports: HostPorts
  timeoutMs?: number
  signal?: AbortSignal
}

const STDERR_TAIL = 4096

/**
 * Exécute chaque job dans un processus enfant : délai, mémoire, taille d'entrée/sortie, annulation et filtrage du réseau sortant.
 * Les secrets du job transitent par IPC uniquement ; l'environnement du parent n'est pas transmis.
 */
export class Executor {
  readonly limits: ExecutionLimits
  private readonly egress: EgressPolicy
  private readonly workerEntry: string
  private active = 0
  private readonly queue: Array<() => void> = []

  constructor(private readonly options: ExecutorOptions = {}) {
    this.limits = { ...DEFAULT_LIMITS, ...options.limits }
    this.egress = { ...DEFAULT_EGRESS, ...options.egress }
    this.workerEntry = options.workerEntry ?? join(__dirname, 'worker.js')
  }

  get inflight(): number { return this.active }
  get queued(): number { return this.queue.length }

  private async acquire(signal?: AbortSignal): Promise<void> {
    if (this.active < this.limits.maxConcurrent) { this.active++; return }
    if (this.queue.length >= this.limits.maxQueue) {
      throw new RegistryError('TOO_MANY_REQUESTS', 'Trop d\'exécutions en cours', { retryAfterSeconds: 1 })
    }
    await new Promise<void>((resolve, reject) => {
      const grant = () => { signal?.removeEventListener('abort', onAbort); this.active++; resolve() }
      const onAbort = () => { const i = this.queue.indexOf(grant); if (i >= 0) this.queue.splice(i, 1); reject(new RegistryError('CANCELLED', 'Requête annulée')) }
      this.queue.push(grant)
      signal?.addEventListener('abort', onAbort, { once: true })
    })
  }

  private release(): void {
    this.active--
    this.queue.shift()?.()
  }

  async run(req: RunRequest): Promise<unknown> {
    const started = Date.now()
    const label = { connector: req.job.connector.split('@')[0] as string, kind: req.job.kind }
    const serialized = JSON.stringify(req.job)
    if (Buffer.byteLength(serialized) > this.limits.maxInputBytes) {
      throw new RegistryError('INPUT_TOO_LARGE', `L'entrée dépasse ${this.limits.maxInputBytes} octets`)
    }
    const timeoutMs = Math.min(req.timeoutMs ?? this.limits.timeoutMs, this.limits.maxTimeoutMs)
    await this.acquire(req.signal)
    try {
      const value = await this.spawn(req, timeoutMs)
      this.options.onMetric?.({ ...label, status: 'ok', durationMs: Date.now() - started })
      return value
    } catch (error) {
      const code = error instanceof RegistryError ? error.code : 'EXECUTION_FAILED'
      this.options.onMetric?.({ ...label, status: code, durationMs: Date.now() - started })
      throw error
    } finally {
      this.release()
    }
  }

  private spawn(req: RunRequest, timeoutMs: number): Promise<unknown> {
    const secrets = collectSecrets((req.job as { auth?: unknown }).auth)
    const clean = (text: string) => redact(text, secrets)
    return new Promise((resolve, reject) => {
      const child: ChildProcess = fork(this.workerEntry, [], {
        execArgv: [`--max-old-space-size=${this.limits.memoryMb}`],
        env: { NODE_ENV: 'production', CONNECTORS_CLIENT_NAME: process.env['CONNECTORS_CLIENT_NAME'] ?? '' },
        stdio: ['ignore', 'ignore', 'pipe', 'ipc'],
        serialization: 'json',
      })
      let stderrTail = ''
      child.stderr?.on('data', (d: Buffer) => { stderrTail = (stderrTail + d.toString()).slice(-STDERR_TAIL) })
      let settled = false
      let killedFor: RegistryErrorCode | undefined
      const finish = (fn: () => void) => { if (settled) return; settled = true; clearTimeout(timer); req.signal?.removeEventListener('abort', onAbort); fn() }
      const kill = (code: RegistryErrorCode) => { killedFor = code; child.kill('SIGKILL') }
      const timer = setTimeout(() => kill('TIMEOUT'), timeoutMs)
      const onAbort = () => kill('CANCELLED')
      req.signal?.addEventListener('abort', onAbort, { once: true })

      child.on('message', async (msg: Record<string, any>) => { // eslint-disable-line @typescript-eslint/no-explicit-any
        try {
          if (msg['type'] === 'log') {
            req.ports.log[msg['level'] as 'info' | 'warn' | 'error'](clean(String(msg['message'])), msg['fields'] ? JSON.parse(clean(JSON.stringify(msg['fields']))) : undefined)
          } else if (msg['type'] === 'port') {
            await this.handlePort(child, req.ports, msg)
          } else if (msg['type'] === 'result') {
            finish(() => {
              if (msg['ok']) return resolve(JSON.parse(msg['json'] as string))
              const e = msg['error'] as { code?: RegistryErrorCode; message: string; details?: unknown }
              reject(new RegistryError(e.code ?? 'EXECUTION_FAILED', clean(e.message), e.details))
            })
          }
        } catch (error) {
          finish(() => reject(new RegistryError('EXECUTION_FAILED', clean(error instanceof Error ? error.message : String(error)))))
          child.kill('SIGKILL')
        }
      })
      child.on('error', (error) => finish(() => reject(new RegistryError('WORKER_CRASHED', clean(error.message)))))
      child.on('exit', (exitCode, signal) => finish(() => {
        if (killedFor === 'TIMEOUT') return reject(new RegistryError('TIMEOUT', `Délai dépassé (${timeoutMs} ms)`))
        if (killedFor === 'CANCELLED') return reject(new RegistryError('CANCELLED', 'Requête annulée'))
        if (/heap out of memory|allocation failed/i.test(stderrTail) || exitCode === 134) {
          return reject(new RegistryError('MEMORY_LIMIT', `Mémoire dépassée (${this.limits.memoryMb} Mo)`))
        }
        reject(new RegistryError('WORKER_CRASHED', `Le worker s'est arrêté sans résultat (code ${exitCode}, signal ${signal})`, { stderr: clean(stderrTail).slice(-500) }))
      }))

      child.send({
        type: 'job',
        entry: req.entry,
        job: req.job,
        ports: { capabilities: [...providedCapabilities(req.ports)], publicUrl: req.ports.publicUrl, internalHttp: req.ports.internalHttp },
        maxOutputBytes: this.limits.maxOutputBytes,
        egress: req.ports.internalHttp ? { ...this.egress, blockPrivate: false } : this.egress,
      })
    })
  }

  private async handlePort(child: ChildProcess, ports: HostPorts, msg: Record<string, any>): Promise<void> { // eslint-disable-line @typescript-eslint/no-explicit-any
    const reply = (ok: boolean, payload: unknown): void => { child.send({ type: 'portResult', id: msg['id'], ok, ...(ok ? { value: payload } : { error: String(payload) }) }) }
    try {
      const args = msg['args'] as any[] // eslint-disable-line @typescript-eslint/no-explicit-any
      switch (msg['port']) {
        case 'kv': {
          if (!ports.kv) throw new Error('Port kv indisponible')
          const result = msg['method'] === 'get' ? await ports.kv.get(args[0]) : msg['method'] === 'put' ? await ports.kv.put(args[0], args[1], args[2]) : await ports.kv.delete(args[0])
          reply(true, result ?? null); return
        }
        case 'files': {
          if (!ports.files) throw new Error('Port files indisponible')
          const { name, contentType, data } = args[0] as { name: string; contentType?: string; data: string }
          reply(true, await ports.files.write({ name, contentType, data: Buffer.from(data, 'base64') })); return
        }
        case 'secrets':
          if (!ports.secrets) throw new Error('Port secrets indisponible')
          reply(true, await ports.secrets.resolve(args[0])); return
        case 'identity':
          if (!ports.identity) throw new Error('Port identity indisponible')
          reply(true, await ports.identity.token(args[0])); return
        default:
          throw new Error(`Port inconnu : ${String(msg['port'])}`)
      }
    } catch (error) {
      reply(false, error instanceof Error ? error.message : error)
    }
  }
}
