import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, sign, verify } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import type { CatalogEntry, ConnectorRegistry } from './registry'
import { RegistryError } from './errors'

export type LockEntry = { name: string; version: string; sha256: string }
export type Lock = { lockVersion: 1; registry: string; generatedAt: string; connectors: LockEntry[] }

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, out) } else out.push(p)
  }
  return out
}

/** Empreinte SHA-256 déterministe du code compilé d'un connecteur (`dist/` + `package.json`, chemins triés). */
export function hashConnector(directory: string): string {
  const hash = createHash('sha256')
  const files = [join(directory, 'package.json'), ...(existsSync(join(directory, 'dist')) ? walk(join(directory, 'dist')) : [])].filter((f) => existsSync(f)).sort()
  for (const f of files) {
    hash.update(relative(directory, f)).update('\0').update(readFileSync(f)).update('\0')
  }
  return hash.digest('hex')
}

/** Construit le manifeste figé de tout ce qu'un registre sert actuellement (toutes versions). */
export function createLock(registry: ConnectorRegistry, registryId: string): Lock {
  return {
    lockVersion: 1,
    registry: registryId,
    generatedAt: new Date().toISOString(),
    connectors: registry.listAll().filter((e) => e.directory).map((e) => ({ name: e.name, version: e.version, sha256: hashConnector(e.directory) })),
  }
}

export function generateSigningKeys(): { publicKeyPem: string; privateKeyPem: string } {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519')
  return { publicKeyPem: publicKey.export({ type: 'spki', format: 'pem' }) as string, privateKeyPem: privateKey.export({ type: 'pkcs8', format: 'pem' }) as string }
}

/** Signature Ed25519 des octets exacts du fichier de manifeste (base64). */
export function signLock(lockBytes: Buffer, privateKeyPem: string): string {
  return sign(null, lockBytes, createPrivateKey(privateKeyPem)).toString('base64')
}

export function verifyLockSignature(lockBytes: Buffer, signatureBase64: string, publicKeyPem: string): boolean {
  try { return verify(null, lockBytes, createPublicKey(publicKeyPem), Buffer.from(signatureBase64.trim(), 'base64')) } catch { return false }
}

export type LockOptions = {
  file: string
  /** Clé publique PEM (ou chemin) pour vérifier `<file>.sig`. */
  publicKey?: string
  /** Si vrai, la signature est obligatoire. */
  requireSignature?: boolean
}

/** Charge et authentifie un manifeste ; refuse un manifeste non signé si la signature est exigée. */
export function loadLock(options: LockOptions): Lock {
  const bytes = readFileSync(options.file)
  const sigFile = `${options.file}.sig`
  if (options.requireSignature || options.publicKey) {
    if (!options.publicKey) throw new RegistryError('INTEGRITY_ERROR', 'Signature exigée mais aucune clé publique configurée')
    if (!existsSync(sigFile)) throw new RegistryError('INTEGRITY_ERROR', `Signature absente : ${sigFile}`)
    const pem = options.publicKey.includes('BEGIN') ? options.publicKey : readFileSync(options.publicKey, 'utf8')
    if (!verifyLockSignature(bytes, readFileSync(sigFile, 'utf8'), pem)) throw new RegistryError('INTEGRITY_ERROR', 'Signature du manifeste invalide')
  }
  const lock = JSON.parse(bytes.toString('utf8')) as Lock
  if (lock.lockVersion !== 1 || !Array.isArray(lock.connectors)) throw new RegistryError('INTEGRITY_ERROR', 'Manifeste illisible')
  return lock
}

/** Garde d'intégrité : n'admet que les connecteurs du manifeste et vérifie leur empreinte avant tout chargement de code. */
export class IntegrityGuard {
  private readonly expected = new Map<string, string>()
  private readonly verified = new Set<string>()
  constructor(lock: Lock) { for (const c of lock.connectors) this.expected.set(`${c.name}@${c.version}`, c.sha256) }

  admit = (entry: CatalogEntry): boolean => this.expected.has(`${entry.name}@${entry.version}`)

  check = (entry: CatalogEntry): void => {
    const key = `${entry.name}@${entry.version}`
    if (this.verified.has(key)) return
    const expected = this.expected.get(key)
    if (!expected) throw new RegistryError('INTEGRITY_ERROR', `${key} n'est pas dans le manifeste`)
    if (hashConnector(entry.directory) !== expected) throw new RegistryError('INTEGRITY_ERROR', `L'empreinte de ${key} ne correspond pas au manifeste : code modifié`)
    this.verified.add(key)
  }

  /** Vérifie tout le manifeste d'un coup (démarrage strict, CI). Renvoie les écarts. */
  verifyAll(registry: ConnectorRegistry): string[] {
    const problems: string[] = []
    const served = new Set<string>()
    for (const e of registry.listAll()) {
      served.add(`${e.name}@${e.version}`)
      try { this.check(e) } catch (error) { problems.push((error as Error).message) }
    }
    for (const key of this.expected.keys()) if (!served.has(key)) problems.push(`${key} est dans le manifeste mais absent du disque`)
    return problems
  }
}

export function writeLock(file: string, lock: Lock): Buffer {
  const bytes = Buffer.from(JSON.stringify(lock, null, 2) + '\n')
  writeFileSync(file, bytes)
  return bytes
}

export function dirSize(dir: string): number {
  return walk(dir).reduce((n, f) => n + statSync(f).size, 0)
}
