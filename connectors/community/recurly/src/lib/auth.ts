import { CredentialValueForAuthProperty, ConnectorAuth } from '@civitas/connector-sdk';
import { tryCatch } from '@civitas/connector-sdk';
import { Client } from 'recurly';

export const recurlyAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: `You can obtain API key from [Developer Settings](https://app.recurly.com/go/developer/api_keys).`,
  required: true,
  validate: async ({ auth }) => {
    const { error } = await tryCatch(() =>
      new Client(auth).listSites().first(),
    );

    if (error) {
      return {
        valid: false,
        error: 'Invalid API key. Check the API key and try again.',
      };
    }

    return {
      valid: true,
    };
  },
});

export type RecurlyAuthType = CredentialValueForAuthProperty<typeof recurlyAuth>
