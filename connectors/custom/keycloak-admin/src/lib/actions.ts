import { createAction, Property } from '@civitas/connector-sdk'
import { keycloakAuth } from './auth'
import { id, session } from './client'

const userId = Property.ShortText({ displayName: 'Identifiant utilisateur', required: true })
const groupId = Property.ShortText({ displayName: 'Identifiant du groupe', required: true })
const page = (n: unknown) => Math.min(Math.max(Math.trunc(Number(n ?? 100)), 1), 1000)

const searchUsers = createAction({
  auth: keycloakAuth,
  name: 'search_users',
  displayName: 'Rechercher des utilisateurs',
  description: 'Par nom d\'utilisateur ou courriel exacts, ou recherche libre.',
  props: {
    username: Property.ShortText({ displayName: 'Nom d\'utilisateur exact', required: false }),
    email: Property.ShortText({ displayName: 'Courriel exact', required: false }),
    search: Property.ShortText({ displayName: 'Recherche libre', required: false }),
    first: Property.Number({ displayName: 'Décalage', required: false, defaultValue: 0 }),
    max: Property.Number({ displayName: 'Maximum', required: false, defaultValue: 100 }),
  },
  async run({ auth, propsValue: p }) {
    const call = await session(auth.props)
    const exact = p.username || p.email ? true : undefined
    const { data } = await call('users', { query: { username: p.username, email: p.email, search: p.search, exact, first: Math.max(Math.trunc(p.first ?? 0), 0), max: page(p.max) } })
    return { users: data }
  },
})

const getUser = createAction({
  auth: keycloakAuth,
  name: 'get_user',
  displayName: 'Lire un utilisateur',
  description: 'Fiche et groupes d\'un utilisateur.',
  props: { userId },
  async run({ auth, propsValue }) {
    const call = await session(auth.props)
    const user = id(propsValue.userId)
    return { user: (await call(`users/${user}`)).data, groups: (await call(`users/${user}/groups`)).data }
  },
})

const createUser = createAction({
  auth: keycloakAuth,
  name: 'create_user',
  displayName: 'Créer un utilisateur',
  description: 'Crée un compte ; le mot de passe est temporaire par défaut. Annulé si la politique refuse le mot de passe.',
  props: {
    username: Property.ShortText({ displayName: 'Nom d\'utilisateur', required: true }),
    email: Property.ShortText({ displayName: 'Courriel', required: false }),
    firstName: Property.ShortText({ displayName: 'Prénom', required: false }),
    lastName: Property.ShortText({ displayName: 'Nom', required: false }),
    password: Property.ShortText({ displayName: 'Mot de passe initial', required: false }),
    temporary: Property.Checkbox({ displayName: 'À changer à la première connexion', required: false, defaultValue: true }),
  },
  async run({ auth, propsValue: p }) {
    const call = await session(auth.props)
    const { location } = await call('users', { method: 'POST', body: { username: p.username, email: p.email, firstName: p.firstName, lastName: p.lastName, enabled: true } })
    const user = id(location?.split('/').pop() ?? '')
    if (p.password) {
      try {
        await call(`users/${user}/reset-password`, { method: 'PUT', body: { type: 'password', value: p.password, temporary: p.temporary !== false } })
      } catch (error) {
        await call(`users/${user}`, { method: 'DELETE' })
        throw error
      }
    }
    return { id: user }
  },
})

const updateUser = createAction({
  auth: keycloakAuth,
  name: 'update_user',
  displayName: 'Modifier un utilisateur',
  description: 'Modifie l\'identité ; les champs absents sont conservés.',
  props: {
    userId,
    email: Property.ShortText({ displayName: 'Courriel', required: false }),
    firstName: Property.ShortText({ displayName: 'Prénom', required: false }),
    lastName: Property.ShortText({ displayName: 'Nom', required: false }),
  },
  async run({ auth, propsValue: p }) {
    const call = await session(auth.props)
    const user = id(p.userId)
    const changes = Object.fromEntries(Object.entries({ email: p.email, firstName: p.firstName, lastName: p.lastName }).filter(([, v]) => v))
    if (Object.keys(changes).length === 0) throw new Error('Aucun champ à modifier')
    // Le profil utilisateur déclaratif exige une représentation complète.
    const { data } = await call(`users/${user}`)
    await call(`users/${user}`, { method: 'PUT', body: { ...data, ...changes } })
    return { id: user }
  },
})

const setEnabled = (enabled: boolean, name: string, displayName: string) =>
  createAction({
    auth: keycloakAuth,
    name,
    displayName,
    description: enabled ? 'Réactive le compte.' : 'Désactive le compte et ferme ses sessions.',
    props: { userId },
    async run({ auth, propsValue }) {
      const call = await session(auth.props)
      const user = id(propsValue.userId)
      const { data } = await call(`users/${user}`)
      await call(`users/${user}`, { method: 'PUT', body: { ...data, enabled } })
      if (!enabled) await call(`users/${user}/logout`, { method: 'POST' })
      return { id: user, enabled }
    },
  })

const setPassword = createAction({
  auth: keycloakAuth,
  name: 'set_password',
  displayName: 'Définir un mot de passe',
  description: 'Temporaire par défaut.',
  props: {
    userId,
    password: Property.ShortText({ displayName: 'Mot de passe', required: true }),
    temporary: Property.Checkbox({ displayName: 'À changer à la prochaine connexion', required: false, defaultValue: true }),
  },
  async run({ auth, propsValue: p }) {
    const call = await session(auth.props)
    const user = id(p.userId)
    await call(`users/${user}/reset-password`, { method: 'PUT', body: { type: 'password', value: p.password, temporary: p.temporary !== false } })
    return { id: user }
  },
})

const deleteUser = createAction({
  auth: keycloakAuth,
  name: 'delete_user',
  displayName: 'Supprimer un utilisateur',
  description: 'Suppression définitive ; préférez la désactivation.',
  props: { userId },
  async run({ auth, propsValue }) {
    const call = await session(auth.props)
    const user = id(propsValue.userId)
    await call(`users/${user}`, { method: 'DELETE' })
    return { id: user }
  },
})

const listGroups = createAction({
  auth: keycloakAuth,
  name: 'list_groups',
  displayName: 'Lister les groupes',
  description: 'Groupes du royaume.',
  props: { search: Property.ShortText({ displayName: 'Recherche', required: false }), max: Property.Number({ displayName: 'Maximum', required: false, defaultValue: 100 }) },
  async run({ auth, propsValue: p }) {
    const call = await session(auth.props)
    return { groups: (await call('groups', { query: { search: p.search, max: page(p.max) } })).data }
  },
})

const membership = (method: 'PUT' | 'DELETE', name: string, displayName: string) =>
  createAction({
    auth: keycloakAuth,
    name,
    displayName,
    description: `${displayName}.`,
    props: { userId, groupId },
    async run({ auth, propsValue: p }) {
      const call = await session(auth.props)
      await call(`users/${id(p.userId)}/groups/${id(p.groupId)}`, { method })
      return { userId: p.userId, groupId: p.groupId }
    },
  })

export const actions = [
  searchUsers, getUser, createUser, updateUser, setPassword, deleteUser, listGroups,
  setEnabled(false, 'disable_user', 'Désactiver un utilisateur'),
  setEnabled(true, 'enable_user', 'Réactiver un utilisateur'),
  membership('PUT', 'add_user_to_group', 'Ajouter au groupe'),
  membership('DELETE', 'remove_user_from_group', 'Retirer du groupe'),
]
