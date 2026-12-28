import { ConnectorAuth, Property } from '@civitas/connector-sdk'
import { request } from './client'

export const spacetimeAuth = ConnectorAuth.CustomAuth({
  required: true,
  props: {
    baseUrl: Property.ShortText({ displayName: 'URL du serveur', required: true, placeholder: 'http://spacetimedb:3000' }),
    database: Property.ShortText({ displayName: 'Base (nom ou identité)', required: true }),
    token: ConnectorAuth.SecretText({ displayName: 'Jeton', required: true }),
    allowedReducers: Property.ShortText({ displayName: 'Reducers autorisés', description: 'Noms séparés par des virgules ; vide : tous.', required: false }),
  },
  validate: async ({ auth }) => {
    try {
      await request(auth, 'schema?version=9')
      return { valid: true }
    } catch (error) {
      return { valid: false, error: error instanceof Error ? error.message : 'Connexion refusée' }
    }
  },
})
