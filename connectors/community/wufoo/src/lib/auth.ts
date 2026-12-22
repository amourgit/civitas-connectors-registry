import { ConnectorAuth } from '@civitas/connector-sdk';
import { HttpMethod } from '@civitas/connector-common';
import { CredentialType } from '@civitas/connector-sdk';
import { wufooApiCall } from './common/client';

export const wufooAuth = ConnectorAuth.CustomAuth({
  description: 'Enter your Wufoo API Key and Subdomain.',
  props: {
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API Key',
      required: true,
    }),
    subdomain: ConnectorAuth.SecretText({
      displayName: 'Subdomain',
      description:
        'Your Wufoo account subdomain (e.g., for fishbowl.wufoo.com, use "fishbowl")',
      required: true,
    }),
  },
  validate: async ({ auth }) => {
    try {
      await wufooApiCall({
        method: HttpMethod.GET,
        auth: {
          props: auth,
          type: CredentialType.CUSTOM_AUTH,
        },
        resourceUri: '/forms.json',
      });
      return { valid: true };
    } catch (e) {
      return {
        valid: false,
        error: 'Invalid API Key or Subdomain',
      };
    }
  },
  required: true,
});
