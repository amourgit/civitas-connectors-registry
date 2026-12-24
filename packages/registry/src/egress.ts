import dns from 'node:dns'
import net from 'node:net'
import { ssrfIpClassifier } from '@civitas/connector-utils'
import type { EgressPolicy } from './limits'

function allowed(policy: EgressPolicy, host: string, port: number | undefined, ip: string): boolean {
  const entries = policy.allow
  return entries.some((e) => e === host || e === `${host}:${port}` || e === ip || e === `${ip}:${port}`)
}

/**
 * Bloque les connexions sortantes vers des adresses non publiques (SSRF), après résolution DNS.
 * À installer dans le processus qui exécute un connecteur. S'applique à http, https, fetch et aux SDK (tout passe par net.Socket).
 */
export function installEgressGuard(policy: EgressPolicy): void {
  if (!policy.blockPrivate) return
  const original = net.Socket.prototype.connect as (this: net.Socket, ...args: unknown[]) => net.Socket
  const blockedError = (host: string) => Object.assign(new Error(`EGRESS_BLOCKED: connexion vers une adresse non publique refusée (${host})`), { code: 'EGRESS_BLOCKED' })
  const cidrAllow = policy.allow.filter((a) => a.includes('/'))

  net.Socket.prototype.connect = function patched(this: net.Socket, ...args: unknown[]): net.Socket {
    const first = args[0] as Record<string, unknown> | unknown[] | number | string | undefined
    // net.connect() appelle socket.connect([options, callback]) (tableau normalisé, marqué par des symboles) ;
    // connect(options) est la forme directe. Les sockets IPC (chemin) ne sont pas filtrés.
    const normalized = Array.isArray(first)
    const candidate = (normalized ? first[0] : first) as Record<string, unknown> | undefined
    if (candidate && typeof candidate === 'object' && ('host' in candidate || 'port' in candidate)) {
      const options = { ...candidate }
      const host = String(options['host'] ?? 'localhost')
      const port = options['port'] as number | undefined
      const check = (ip: string) => {
        if (allowed(policy, host, port, ip)) return true
        return !ssrfIpClassifier.isBlockedIp({ ip, allowList: cidrAllow })
      }
      if (net.isIP(host)) {
        if (!check(host)) {
          process.nextTick(() => this.destroy(blockedError(host)))
          return this
        }
      } else {
        const baseLookup = (options['lookup'] as typeof dns.lookup | undefined) ?? dns.lookup
        options['lookup'] = (hostname: string, lookupOptions: dns.LookupOptions | number, cb: (...a: unknown[]) => void) => {
          const opts = typeof lookupOptions === 'function' ? {} : lookupOptions
          const callback = (typeof lookupOptions === 'function' ? lookupOptions : cb) as (...a: unknown[]) => void
          ;(baseLookup as unknown as (h: string, o: unknown, c: (...a: unknown[]) => void) => void)(hostname, opts, (err: unknown, address: unknown, family: unknown) => {
            if (err) return callback(err)
            const list = Array.isArray(address) ? (address as Array<{ address: string; family: number }>) : [{ address: address as string, family: family as number }]
            if (list.some((a) => !check(a.address))) return callback(blockedError(`${hostname} -> ${list.map((a) => a.address).join(',')}`))
            return callback(null, address, family)
          })
        }
      }
      if (normalized) {
        const rebuilt: unknown[] = [options, (first as unknown[])[1]]
        for (const symbol of Object.getOwnPropertySymbols(first)) (rebuilt as unknown as Record<symbol, unknown>)[symbol] = (first as unknown as Record<symbol, unknown>)[symbol]
        return original.apply(this, [rebuilt])
      }
      return original.apply(this, [options, ...args.slice(1)])
    }
    return original.apply(this, args)
  } as typeof net.Socket.prototype.connect
}
