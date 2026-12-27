import { ConnectorCategory, createConnector } from '@civitas/connector-sdk'
import { actions } from './lib/actions'
import { keycloakAuth } from './lib/auth'

export { keycloakAuth }

export const keycloakAdmin = createConnector({
  displayName: 'Keycloak Admin',
  description: 'Administration d\'un royaume Keycloak : comptes, mots de passe, sessions et groupes.',
  auth: keycloakAuth,
  logoUrl: 'asset:logos/_default.svg',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: [],
  actions,
  triggers: [],
})
