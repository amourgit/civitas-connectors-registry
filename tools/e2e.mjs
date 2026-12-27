#!/usr/bin/env node
// Bout en bout réel : API du registre → secretRef (OpenBao) → connecteur isolé → annuaire LDAP.
// Prérequis : build:base, connecteur ldap compilé, slapd (tools/dev-slapd.sh), OpenBao en mode dev.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const bao = process.env.BAO_ADDR ?? 'http://127.0.0.1:8200'
const baoToken = process.env.BAO_TOKEN ?? 'root'
const ldap = new URL(process.env.LDAP_URL ?? 'ldap://127.0.0.1:3890')
const base = 'dc=example,dc=org'
const ou = `ou=e2e-${process.pid},${base}`
const dir = mkdtempSync(join(tmpdir(), 'e2e-'))
const port = 4199

const stored = await fetch(`${bao}/v1/secret/data/registry/ldap/admin`, {
  method: 'POST', headers: { 'x-vault-token': baoToken },
  body: JSON.stringify({ data: { type: 'CUSTOM_AUTH', props: { url: ldap.href, bindDn: `cn=admin,${base}`, password: 'adminpw', baseDn: base, allowPlaintext: true } } }),
})
assert.ok(stored.ok, 'écriture du secret')

// JSON est un sous-ensemble de YAML.
writeFileSync(join(dir, 'registry.yaml'), JSON.stringify({ registries: [{
  id: 'e2e', sources: [{ type: 'directory', path: join(root, 'connectors', 'custom') }],
  egress: { allow: [ldap.host] },
  ports: { secrets: { adapter: '@civitas/adapter-secrets-openbao', options: { address: bao, prefix: 'registry', auth: { token: '${BAO_TOKEN}' } } } },
}] }))
writeFileSync(join(dir, 'policy.json'), JSON.stringify({ clients: { 'api-key': { secrets: [{ ref: 'ldap/*', connectors: ['ldap'] }] } } }))

const server = spawn('node', [join(root, 'packages/registry/dist/src/cli.js'), 'serve', '--config', join(dir, 'registry.yaml')], {
  cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, PORT: String(port), MODE: 'development', REGISTRY_API_KEY: 'e2e', POLICY_FILE: join(dir, 'policy.json'), BAO_TOKEN: baoToken },
})
let logs = ''
server.stdout.on('data', (d) => (logs += d))
server.stderr.on('data', (d) => (logs += d))

const call = async (action, input, auth = { secretRef: 'ldap/admin' }) => {
  const res = await fetch(`http://127.0.0.1:${port}/v1/connectors/ldap/actions/${action}:run`, { method: 'POST', headers: { 'x-api-key': 'e2e' }, body: JSON.stringify({ auth, input }) })
  return { status: res.status, body: await res.json() }
}

try {
  for (let i = 0; ; i++) {
    if (await fetch(`http://127.0.0.1:${port}/healthz`).catch(() => null)) break
    assert.ok(i < 100, `le registre ne démarre pas\n${logs}`)
    await new Promise((r) => setTimeout(r, 200))
  }
  // L'unité d'organisation de test est créée directement par l'administrateur.
  const { Client } = createRequire(join(root, 'connectors/custom/ldap/package.json'))('ldapts')
  const admin = new Client({ url: ldap.href })
  await admin.bind(`cn=admin,${base}`, 'adminpw')
  await admin.add(ou, { objectClass: 'organizationalUnit', ou: `e2e-${process.pid}` })

  const created = await call('create_user', { parentDn: ou, uid: 'amina', lastName: 'Nzé', password: 'Bienvenue-2026' })
  assert.equal(created.status, 200, JSON.stringify(created.body))
  const dn = `uid=amina,${ou}`
  const user = new Client({ url: ldap.href })
  await user.bind(dn, 'Bienvenue-2026')
  await user.unbind()

  const found = await call('search_entries', { attribute: 'uid', value: 'amina' })
  assert.equal(found.status, 200)
  assert.ok(!JSON.stringify(found.body).includes('adminpw'), 'le secret ne doit pas sortir')
  assert.equal((await call('get_entry', { dn }, { secretRef: 'autre/secret' })).status, 403)
  assert.equal((await call('delete_entry', { dn })).status, 200)
  assert.ok(!logs.includes('adminpw') && !logs.includes('Bienvenue-2026'), 'aucun secret dans les journaux')
  await admin.del(ou)
  await admin.unbind()
  console.log('E2E OK : secretRef → connecteur isolé → LDAP')
} catch (error) {
  console.error(logs.slice(-3000))
  throw error
} finally {
  server.kill()
  rmSync(dir, { recursive: true, force: true })
}
