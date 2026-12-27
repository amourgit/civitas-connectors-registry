import { createMockActionContext } from '@civitas/connector-sdk'
import { Client } from 'ldapts'
import { actions } from '../src/lib/actions'
import { within } from '../src/lib/dn'

const url = process.env['LDAP_URL']
const base = 'dc=example,dc=org'
const settings = { url: url ?? '', bindDn: `cn=admin,${base}`, password: 'adminpw', baseDn: `ou=apps,${base}`, allowPlaintext: true }

const run = (name: string, propsValue: Record<string, unknown>, props: Record<string, unknown> = settings) => {
  const action = actions.find((a) => a.name === name)!
  return action.run(createMockActionContext({ auth: { type: 'CUSTOM_AUTH', props }, propsValue: propsValue as never }) as never) as Promise<any>
}

describe('dn', () => {
  it('accepte la base et ses descendants seulement', () => {
    expect(within('uid=a, OU=apps,dc=example,dc=org', settings.baseDn)).toBeTruthy()
    for (const dn of [base, `ou=autre,${base}`, `uid=a\\,ou=apps,${base}`, 'xou=apps,dc=example,dc=org', `"a",ou=apps,${base}`]) {
      expect(() => within(dn, settings.baseDn)).toThrow()
    }
    expect(within('uid=b,ou=a\\2Cb,dc=x', 'ou=a\\,b,dc=x')).toBeTruthy()
  })
})

describe.skipIf(!url)('LDAP (serveur réel)', () => {
  const people = `ou=apps,${base}`
  let dn = ''

  beforeAll(async () => {
    const admin = new Client({ url: url as string })
    await admin.bind(settings.bindDn, settings.password)
    await admin.add(people, { objectClass: 'organizationalUnit', ou: 'apps' })
    await admin.add(`cn=equipe,${people}`, { objectClass: 'groupOfNames', cn: 'equipe', member: settings.bindDn })
    await admin.unbind()
  })

  const canBind = async (password: string) => {
    const client = new Client({ url: url as string })
    try {
      await client.bind(dn, password)
      return true
    } catch {
      return false
    } finally {
      await client.unbind().catch(() => undefined)
    }
  }

  it('crée un compte avec un mot de passe haché et utilisable', async () => {
    dn = (await run('create_user', { parentDn: people, uid: 'jean,o+x', firstName: 'Jean', lastName: 'Obame', email: 'j@example.org', password: 'S3cret-initial' })).dn
    expect(await canBind('S3cret-initial')).toBe(true)
    const entry = await run('get_entry', { dn })
    expect(entry.mail).toBe('j@example.org')
    expect(entry.userPassword).toBeUndefined()
  })

  it('change le mot de passe et les attributs, sans écriture directe de userPassword', async () => {
    await run('set_password', { dn, password: 'x'.repeat(200) })
    expect(await canBind('x'.repeat(200))).toBe(true)
    expect(await canBind('S3cret-initial')).toBe(false)
    await run('update_entry', { dn, attributes: { title: 'Chef', mail: null } })
    expect((await run('get_entry', { dn })).title).toBe('Chef')
    for (const name of ['userPassword', '2.5.4.35', 'userPassword;binary']) {
      await expect(run('update_entry', { dn, attributes: { [name]: 'x' } })).rejects.toThrow('non modifiable')
    }
  })

  it('échappe la valeur recherchée et gère les groupes', async () => {
    expect((await run('search_entries', { attribute: 'uid', value: '*' })).entries).toHaveLength(0)
    expect((await run('search_entries', { attribute: 'uid', value: 'jean,o+x' })).entries).toHaveLength(1)
    expect((await run('search_entries', { limit: 1 })).truncated).toBe(true)
    const groupDn = `cn=equipe,${people}`
    await run('add_group_member', { groupDn, memberDn: dn })
    expect((await run('get_entry', { dn: groupDn })).member).toHaveLength(2)
    await run('remove_group_member', { groupDn, memberDn: dn })
  })

  it('protège la base et supprime une entrée', async () => {
    await expect(run('delete_entry', { dn: people })).rejects.toThrow('ne peut pas')
    await run('delete_entry', { dn })
    expect((await run('search_entries', { attribute: 'uid', value: 'jean,o+x' })).entries).toHaveLength(0)
  })

  it('exige StartTLS sur ldap:// sans autorisation', async () => {
    await expect(run('get_entry', { dn: people }, { ...settings, allowPlaintext: false })).rejects.toBeTruthy()
  })
})
