import { ConnectorCategory, createConnector } from '@civitas/connector-sdk'
import { actions } from './lib/actions'
import { ldapAuth } from './lib/auth'

export { ldapAuth }

export const ldap = createConnector({
  displayName: 'LDAP',
  description: 'Annuaire LDAP : recherche, comptes, mots de passe et groupes, limités à une base DN.',
  auth: ldapAuth,
  logoUrl: 'asset:logos/_default.svg',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: [],
  actions,
  triggers: [],
})
