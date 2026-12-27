import { ConnectorAuth, Property } from '@civitas/connector-sdk'
import { session } from './client'

export const keycloakAuth = ConnectorAuth.CustomAuth({
  required: true,
  props: {
    baseUrl: Property.ShortText({ displayName: 'URL du serveur', required: true, placeholder: 'https://sso.example.org' }),
    realm: Property.ShortText({ displayName: 'Royaume administré', required: true }),
    clientId: Property.ShortText({ displayName: 'Client (compte de service du royaume)', required: true }),
    clientSecret: ConnectorAuth.SecretText({ displayName: 'Secret du client', required: true }),
  },
  validate: async ({ auth }) => {
    try {
      await session(auth)
      return { valid: true }
    } catch (error) {
      return { valid: false, error: error instanceof Error ? error.message : 'Connexion refusée' }
    }
  },
})
