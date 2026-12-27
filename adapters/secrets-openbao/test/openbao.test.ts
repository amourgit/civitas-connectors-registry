import { beforeAll, describe, expect, it } from 'vitest'
import { createPort } from '../src'

const address = process.env['BAO_ADDR']
const root = process.env['BAO_TOKEN'] ?? 'root'

const api = async (path: string, body?: unknown) => {
  const res = await fetch(`${address}/v1/${path}`, { method: body ? 'POST' : 'GET', headers: { 'x-vault-token': root }, body: body ? JSON.stringify(body) : undefined })
  const text = await res.text()
  return text ? JSON.parse(text) : {}
}

describe.skipIf(!address)('secrets-openbao (serveur réel)', () => {
  let roleId = ''
  let secretId = ''

  beforeAll(async () => {
    await api('secret/data/registry/ldap/admin', { data: { url: 'ldap://x', password: 'p4ssw0rd' } })
    await api('secret/data/ailleurs', { data: { v: 'hors-perimetre' } })
    await api('sys/auth/approle', { type: 'approle' })
    await api('sys/policies/acl/registry', { policy: 'path "secret/data/registry/*" { capabilities = ["read"] }' })
    await api('auth/approle/role/registry', { token_policies: 'registry' })
    roleId = (await api('auth/approle/role/registry/role-id')).data.role_id
    secretId = (await api('auth/approle/role/registry/secret-id', {})).data.secret_id
  })

  const port = () => createPort({ address, prefix: 'registry', auth: { roleId, secretId } })

  it('lit un champ ou l’objet entier avec un AppRole à droits réduits', async () => {
    expect(await port().resolve('ldap/admin#password')).toBe('p4ssw0rd')
    expect(JSON.parse(await port().resolve('ldap/admin'))).toEqual({ url: 'ldap://x', password: 'p4ssw0rd' })
  })

  it('refuse de sortir du préfixe et les références absentes', async () => {
    for (const ref of ['../ailleurs', 'ldap/../../ailleurs', '/etc', 'ldap%2f..', 'a#b#c']) {
      await expect(port().resolve(ref)).rejects.toThrow('invalide')
    }
    await expect(port().resolve('ldap/inconnu')).rejects.toThrow('404')
    await expect(port().resolve('ldap/admin#toString')).rejects.toThrow('absent')
  })

  it('accepte un jeton direct', async () => {
    expect(await createPort({ address, prefix: 'registry', auth: { token: root } }).resolve('ldap/admin#url')).toBe('ldap://x')
  })
})

describe('secrets-openbao (configuration)', () => {
  it('rejette une configuration incomplète', () => {
    expect(() => createPort({ address: 'http://x.example' })).toThrow()
  })
})
