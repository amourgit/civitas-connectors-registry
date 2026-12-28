#!/usr/bin/env node
// Bout en bout réel : API du registre → secretRef (OpenBao) → connecteur isolé → annuaire LDAP.
// Avec KEYCLOAK_URL : appelant authentifié par un jeton Keycloak, puis création du compte dans Keycloak (keycloak-admin).
// Prérequis : build:base, connecteurs ldap et keycloak-admin compilés, tools/dev-slapd.sh, OpenBao en mode dev, tools/dev-keycloak.sh (option).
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
// REGISTRY_URL : registre déjà démarré (compose) ; sinon le script en lance un.
const external = process.env.REGISTRY_URL
const registryUrl = external ?? `http://127.0.0.1:${port}`

const stored = await fetch(`${bao}/v1/secret/data/registry/ldap/admin`, {
  method: 'POST', headers: { 'x-vault-token': baoToken },
  body: JSON.stringify({ data: { type: 'CUSTOM_AUTH', props: { url: ldap.href, bindDn: `cn=admin,${base}`, password: 'adminpw', baseDn: base, allowPlaintext: true } } }),
})
assert.ok(stored.ok, 'écriture du secret')

const kc = process.env.KEYCLOAK_URL?.replace(/\/$/, '')
const realm = 'civitas-test'
const formToken = async (realmName, params) => {
  const res = await fetch(`${kc}/realms/${realmName}/protocol/openid-connect/token`, { method: 'POST', body: new URLSearchParams(params) })
  assert.ok(res.ok, `jeton Keycloak refusé (${res.status})`)
  return (await res.json()).access_token
}
const callerToken = (scope) => formToken(realm, { grant_type: 'client_credentials', client_id: 'registry-caller', client_secret: 'registry-caller-secret', ...(scope ? { scope } : {}) })

if (kc) {
  // Portée `connectors:execute` : créée ici, comme le ferait l'exploitant.
  const admin = await formToken('master', { grant_type: 'password', client_id: 'admin-cli', username: 'admin', password: 'admin' })
  const api = async (path, method = 'GET', body) => {
    const res = await fetch(`${kc}/admin/realms/${realm}/${path}`, { method, headers: { authorization: `Bearer ${admin}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
    assert.ok(res.ok || res.status === 409, `administration Keycloak ${method} ${path} : ${res.status}`)
    const text = await res.text()
    return text ? JSON.parse(text) : null
  }
  await api('client-scopes', 'POST', { name: 'connectors:execute', protocol: 'openid-connect', attributes: { 'include.in.token.scope': 'true' } })
  const scope = (await api('client-scopes')).find((c) => c.name === 'connectors:execute')
  const [caller] = await api('clients?clientId=registry-caller')
  await api(`clients/${caller.id}/optional-client-scopes/${scope.id}`, 'PUT')
  const secret = await fetch(`${bao}/v1/secret/data/registry/keycloak/admin`, {
    method: 'POST', headers: { 'x-vault-token': baoToken },
    body: JSON.stringify({ data: { type: 'CUSTOM_AUTH', props: { baseUrl: kc, realm, clientId: 'user-admin', clientSecret: 'user-admin-secret' } } }),
  })
  assert.ok(secret.ok, 'écriture du secret Keycloak')
}
const caller = kc ? 'registry-caller' : 'api-key'

let server
if (!external) {
  // JSON est un sous-ensemble de YAML.
  writeFileSync(join(dir, 'registry.yaml'), JSON.stringify({ registries: [{
    id: 'e2e', sources: [{ type: 'directory', path: join(root, 'connectors', 'custom') }],
    egress: { allow: [ldap.host, ...(kc ? [new URL(kc).host] : [])] },
    ports: { secrets: { adapter: '@civitas/adapter-secrets-openbao', options: { address: bao, prefix: 'registry', auth: { token: '${BAO_TOKEN}' } } } },
  }] }))
  writeFileSync(join(dir, 'policy.json'), JSON.stringify({ clients: { [caller]: { secrets: [{ ref: 'ldap/*', connectors: ['ldap'] }, { ref: 'keycloak/*', connectors: ['keycloak-admin'] }] } } }))

  server = spawn('node', [join(root, 'packages/registry/dist/src/cli.js'), 'serve', '--config', join(dir, 'registry.yaml')], {
    cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env, PORT: String(port), POLICY_FILE: join(dir, 'policy.json'), BAO_TOKEN: baoToken,
      ...(kc ? { AUTH_MODE: 'jwt', AUTH_ISSUER: `${kc}/realms/${realm}`, AUTH_AUDIENCE: 'connector-registry', MODE: 'development' } : { MODE: 'development', REGISTRY_API_KEY: 'e2e' }),
    },
  })
}
let logs = ''
server?.stdout.on('data', (d) => (logs += d))
server?.stderr.on('data', (d) => (logs += d))

let headers = { 'x-api-key': 'e2e' }
const call = async (action, input, auth = { secretRef: 'ldap/admin' }, connector = 'ldap') => {
  const res = await fetch(`${registryUrl}/v1/connectors/${connector}/actions/${action}:run`, { method: 'POST', headers, body: JSON.stringify({ auth, input }) })
  return { status: res.status, body: await res.json() }
}

try {
  for (let i = 0; ; i++) {
    if (await fetch(`${registryUrl}/healthz`).catch(() => null)) break
    assert.ok(i < 300, `le registre ne démarre pas\n${logs}`)
    await new Promise((r) => setTimeout(r, 200))
  }
  if (kc) {
    headers = {}
    assert.equal((await call('search_entries', {})).status, 401, 'sans jeton')
    headers = { authorization: `Bearer ${await callerToken()}` }
    assert.equal((await call('search_entries', {})).status, 403, 'sans la portée connectors:execute')
    headers = { authorization: `Bearer ${await callerToken('connectors:execute')}` }
    const auth = { secretRef: 'keycloak/admin' }
    const username = `amina-${process.pid}`
    const made = await call('create_user', { username, lastName: 'Nzé', firstName: 'Amina', password: 'Bienvenue-2026', temporary: false }, auth, 'keycloak-admin')
    assert.equal(made.status, 200, JSON.stringify(made.body))
    const found = await call('search_users', { username }, auth, 'keycloak-admin')
    assert.equal(found.status, 200, JSON.stringify(found.body))
    assert.ok(JSON.stringify(found.body).includes(username))
    assert.equal((await call('get_user', { userId: '..' }, auth, 'keycloak-admin')).status >= 400, true)
    assert.ok(!logs.includes('user-admin-secret'), 'aucun secret Keycloak dans les journaux')
    console.log('E2E OK : jeton Keycloak → registre → compte Keycloak')
  }
  if (external) {
    // Démo complète : stockage S3 (URL signée) et idempotence conservée dans Redis.
    const run = async (extra = {}) => {
      const res = await fetch(`${registryUrl}/v1/connectors/file-helper/actions/createFile:run`, { method: 'POST', headers: { ...headers, ...extra }, body: JSON.stringify({ input: { content: 'bonjour', fileName: 'demo.txt', encoding: 'utf8' } }) })
      return { status: res.status, body: await res.json() }
    }
    const key = { 'idempotency-key': `demo-${Date.now()}` }
    const first = await run(key)
    assert.equal(first.status, 200, JSON.stringify(first.body))
    const url = JSON.stringify(first.body).match(/https?:[^"]+X-Amz-Signature=[^"]+/)?.[0]
    assert.ok(url, `URL signée attendue : ${JSON.stringify(first.body)}`)
    assert.equal(await (await fetch(url)).text(), 'bonjour')
    assert.deepEqual((await run(key)).body.output, first.body.output, 'rejeu idempotent')
    console.log('E2E OK : fichier sur S3 et rejeu idempotent (Redis)')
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
  server?.kill()
  rmSync(dir, { recursive: true, force: true })
}
