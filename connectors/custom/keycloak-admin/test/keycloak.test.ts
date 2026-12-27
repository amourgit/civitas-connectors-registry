import { createMockActionContext } from '@civitas/connector-sdk'
import { actions } from '../src/lib/actions'
import { id } from '../src/lib/client'

const url = process.env['KEYCLOAK_URL']
const settings = { baseUrl: url ?? '', realm: 'civitas-test', clientId: 'user-admin', clientSecret: 'user-admin-secret' }

const run = (name: string, propsValue: Record<string, unknown>, props = settings) => {
  const action = actions.find((a) => a.name === name)!
  return action.run(createMockActionContext({ auth: { type: 'CUSTOM_AUTH', props }, propsValue: propsValue as never }) as never) as Promise<any>
}

const canLogin = async (username: string, password: string) => {
  const res = await fetch(`${url}/realms/civitas-test/protocol/openid-connect/token`, {
    method: 'POST', body: new URLSearchParams({ grant_type: 'password', client_id: 'login-test', username, password }),
  })
  return res.ok
}

describe('identifiants', () => {
  it('refuse toute évasion de chemin', () => {
    for (const bad of ['..', 'a/b', '../clients', 'a?b', '']) expect(() => id(bad)).toThrow('invalide')
  })
})

describe.skipIf(!url)('Keycloak Admin (serveur réel)', () => {
  const username = `amina-${Date.now()}`
  let userId = ''

  it('crée un compte utilisable et le retrouve', async () => {
    userId = (await run('create_user', { username, email: `${username}@example.org`, firstName: 'Amina', lastName: 'Nze', password: 'Bienvenue-2026', temporary: false })).id
    expect(await canLogin(username, 'Bienvenue-2026')).toBe(true)
    expect((await run('search_users', { username })).users).toHaveLength(1)
  })

  it('modifie sans effacer les autres champs et change le mot de passe', async () => {
    await run('update_user', { userId, firstName: 'Mina' })
    const { user } = await run('get_user', { userId })
    expect(user).toMatchObject({ firstName: 'Mina', lastName: 'Nze', email: `${username}@example.org` })
    await run('set_password', { userId, password: 'Nouveau-2026', temporary: false })
    expect(await canLogin(username, 'Nouveau-2026')).toBe(true)
  })

  it('désactive puis réactive', async () => {
    await run('disable_user', { userId })
    expect(await canLogin(username, 'Nouveau-2026')).toBe(false)
    await run('enable_user', { userId })
    expect(await canLogin(username, 'Nouveau-2026')).toBe(true)
  })

  it('gère les groupes', async () => {
    const group = (await run('list_groups', { search: 'agents' })).groups[0]
    await run('add_user_to_group', { userId, groupId: group.id })
    expect((await run('get_user', { userId })).groups).toHaveLength(1)
    await run('remove_user_from_group', { userId, groupId: group.id })
    expect((await run('get_user', { userId })).groups).toHaveLength(0)
  })

  it('annule la création si la politique refuse le mot de passe', async () => {
    const other = `${username}-x`
    await expect(run('create_user', { username: other, password: 'court' })).rejects.toThrow('Keycloak 400')
    expect((await run('search_users', { username: other })).users).toHaveLength(0)
  })

  it('refuse un mauvais secret et supprime le compte', async () => {
    await expect(run('get_user', { userId }, { ...settings, clientSecret: 'faux' })).rejects.toThrow('refusée')
    await run('delete_user', { userId })
    expect((await run('search_users', { username })).users).toHaveLength(0)
  })
})
