import { ConnectorCategory, createConnector } from '@civitas/connector-sdk'
import { actions } from './lib/actions'
import { spacetimeAuth } from './lib/auth'

export { spacetimeAuth }

export const spacetimedb = createConnector({
  displayName: 'SpacetimeDB',
  description: 'Appelle des reducers, lit des tables en SQL et décrit le schéma d\'une base SpacetimeDB.',
  auth: spacetimeAuth,
  logoUrl: 'asset:logos/_default.svg',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: [],
  actions,
  triggers: [],
})
