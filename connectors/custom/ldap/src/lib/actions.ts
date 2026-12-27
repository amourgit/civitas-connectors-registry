import { createAction, Property } from '@civitas/connector-sdk'
import { Attribute, Change, DN, escapeFilter, type Client } from 'ldapts'
import { ldapAuth } from './auth'
import { setPassword, withClient } from './client'
import { within } from './dn'

const dnProp = Property.ShortText({ displayName: 'DN', required: true })

/** Les mots de passe passent uniquement par « set_password » ; les OID contourneraient ce contrôle. */
function assertWritable(name: string): string {
  if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(name) || /^(userpassword|unicodepwd)$/i.test(name)) throw new Error(`Attribut non modifiable : « ${name} »`)
  return name
}

const values = (value: unknown): string[] => (Array.isArray(value) ? value : [value]).filter((v) => v !== null && v !== undefined && v !== '').map(String)

function clean(entry: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(entry).filter(([k]) => !/^(userpassword|unicodepwd)$/i.test(k.split(';')[0] as string)))
}

async function search(client: Client, base: string, scope: 'base' | 'sub', filter: string, limit: number, attributes?: string[]) {
  const entries: Record<string, unknown>[] = []
  for await (const page of client.searchPaginated(base, { scope, filter, attributes, paged: { pageSize: Math.min(limit, 200) } })) {
    for (const entry of page.searchEntries) {
      if (entries.length === limit) return { entries, truncated: true }
      entries.push(clean(entry as unknown as Record<string, unknown>))
    }
  }
  return { entries, truncated: false }
}

const searchEntries = createAction({
  auth: ldapAuth,
  name: 'search_entries',
  displayName: 'Rechercher',
  description: 'Recherche par égalité sur un attribut, ou par filtre LDAP, sous la base autorisée.',
  props: {
    baseDn: Property.ShortText({ displayName: 'Sous-branche', required: false }),
    attribute: Property.ShortText({ displayName: 'Attribut', required: false }),
    value: Property.ShortText({ displayName: 'Valeur (échappée)', required: false }),
    filter: Property.ShortText({ displayName: 'Filtre LDAP', required: false }),
    attributes: Property.Array({ displayName: 'Attributs renvoyés', required: false }),
    limit: Property.Number({ displayName: 'Limite', required: false, defaultValue: 100 }),
  },
  async run({ auth, propsValue: p }) {
    const { baseDn } = auth.props
    let filter = p.filter || '(objectClass=*)'
    if (p.attribute) filter = `(${assertWritable(p.attribute)}=${escapeFilter`${p.value ?? ''}`})`
    const limit = Math.min(Math.max(Math.trunc(p.limit ?? 100), 1), 1000)
    const wanted = values(p.attributes ?? [])
    return withClient(auth.props, (c) => search(c, within(p.baseDn || baseDn, baseDn), 'sub', filter, limit, wanted.length ? wanted : undefined))
  },
})

const getEntry = createAction({
  auth: ldapAuth,
  name: 'get_entry',
  displayName: 'Lire une entrée',
  description: 'Lit une entrée par son DN.',
  props: { dn: dnProp },
  async run({ auth, propsValue }) {
    const dn = within(propsValue.dn, auth.props.baseDn)
    return withClient(auth.props, async (c) => (await search(c, dn, 'base', '(objectClass=*)', 1)).entries[0] ?? null)
  },
})

const createUser = createAction({
  auth: ldapAuth,
  name: 'create_user',
  displayName: 'Créer un utilisateur',
  description: 'Crée une entrée inetOrgPerson et définit son mot de passe. Annulé si le mot de passe est refusé.',
  props: {
    parentDn: Property.ShortText({ displayName: 'Branche parente', required: true }),
    uid: Property.ShortText({ displayName: 'Identifiant', required: true }),
    firstName: Property.ShortText({ displayName: 'Prénom', required: false }),
    lastName: Property.ShortText({ displayName: 'Nom', required: true }),
    email: Property.ShortText({ displayName: 'Courriel', required: false }),
    password: Property.ShortText({ displayName: 'Mot de passe', required: false }),
  },
  async run({ auth, propsValue: p }) {
    const uid = p.uid.trim()
    if (!uid) throw new Error('Identifiant vide')
    const parent = within(p.parentDn, auth.props.baseDn)
    const dn = `${new DN().addPairRDN('uid', uid).toString()},${parent}`
    const attributes: Record<string, string> = {
      uid,
      sn: p.lastName,
      cn: [p.firstName, p.lastName].filter(Boolean).join(' '),
      ...(p.firstName ? { givenName: p.firstName } : {}),
      ...(p.email ? { mail: p.email } : {}),
    }
    return withClient(auth.props, async (c) => {
      await c.add(dn, { objectClass: ['top', 'person', 'organizationalPerson', 'inetOrgPerson'], ...attributes })
      if (p.password) {
        try {
          await setPassword(c, dn, p.password)
        } catch (error) {
          await c.del(dn)
          throw error
        }
      }
      return { dn }
    })
  },
})

const updateEntry = createAction({
  auth: ldapAuth,
  name: 'update_entry',
  displayName: 'Modifier une entrée',
  description: 'Remplace des attributs ; une valeur nulle ou vide supprime l\'attribut.',
  props: { dn: dnProp, attributes: Property.Object({ displayName: 'Attributs', required: true }) },
  async run({ auth, propsValue: p }) {
    const dn = within(p.dn, auth.props.baseDn)
    const changes = Object.entries(p.attributes).map(([type, value]) =>
      new Change({ operation: 'replace', modification: new Attribute({ type: assertWritable(type), values: values(value) }) }))
    if (changes.length === 0) throw new Error('Aucun attribut à modifier')
    await withClient(auth.props, (c) => c.modify(dn, changes))
    return { dn, updated: changes.length }
  },
})

const setPasswordAction = createAction({
  auth: ldapAuth,
  name: 'set_password',
  displayName: 'Définir un mot de passe',
  description: 'Opération « Password Modify » (RFC 3062), hachée par le serveur.',
  props: { dn: dnProp, password: Property.ShortText({ displayName: 'Nouveau mot de passe', required: true }) },
  async run({ auth, propsValue: p }) {
    const dn = within(p.dn, auth.props.baseDn)
    await withClient(auth.props, (c) => setPassword(c, dn, p.password))
    return { dn }
  },
})

const deleteEntry = createAction({
  auth: ldapAuth,
  name: 'delete_entry',
  displayName: 'Supprimer une entrée',
  description: 'Supprime une entrée feuille. La base elle-même est protégée.',
  props: { dn: dnProp },
  async run({ auth, propsValue }) {
    const dn = within(propsValue.dn, auth.props.baseDn)
    let isBase = true
    try { within(auth.props.baseDn, dn) } catch { isBase = false }
    if (isBase) throw new Error('La base DN ne peut pas être supprimée')
    await withClient(auth.props, (c) => c.del(dn))
    return { dn }
  },
})

const membership = (operation: 'add' | 'delete', name: string, displayName: string) =>
  createAction({
    auth: ldapAuth,
    name,
    displayName,
    description: `${displayName} (groupOfNames).`,
    props: { groupDn: Property.ShortText({ displayName: 'DN du groupe', required: true }), memberDn: Property.ShortText({ displayName: 'DN du membre', required: true }) },
    async run({ auth, propsValue: p }) {
      const group = within(p.groupDn, auth.props.baseDn)
      const member = within(p.memberDn, auth.props.baseDn)
      await withClient(auth.props, (c) => c.modify(group, new Change({ operation, modification: new Attribute({ type: 'member', values: [member] }) })))
      return { groupDn: group, memberDn: member }
    },
  })

export const actions = [
  searchEntries, getEntry, createUser, updateEntry, setPasswordAction, deleteEntry,
  membership('add', 'add_group_member', 'Ajouter au groupe'),
  membership('delete', 'remove_group_member', 'Retirer du groupe'),
]
