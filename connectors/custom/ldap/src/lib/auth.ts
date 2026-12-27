import { ConnectorAuth, Property } from '@civitas/connector-sdk'
import { connect } from './client'

export const ldapAuth = ConnectorAuth.CustomAuth({
  required: true,
  props: {
    url: Property.ShortText({ displayName: 'URL', required: true, placeholder: 'ldaps://annuaire.example.org:636' }),
    bindDn: Property.ShortText({ displayName: 'DN de liaison', required: true }),
    password: ConnectorAuth.SecretText({ displayName: 'Mot de passe', required: true }),
    baseDn: Property.ShortText({ displayName: 'Base DN', description: 'Aucune opération ne sort de cette branche.', required: true }),
    allowPlaintext: Property.Checkbox({ displayName: 'Autoriser ldap:// sans StartTLS', required: false, defaultValue: false }),
  },
  validate: async ({ auth }) => {
    try {
      const client = await connect(auth)
      await client.unbind()
      return { valid: true }
    } catch (error) {
      return { valid: false, error: error instanceof Error ? error.message : 'Connexion refusée' }
    }
  },
})
