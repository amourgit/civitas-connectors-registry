import { ConnectorAuth, Property } from '@civitas/connector-sdk';
import { HttpMethod } from '@civitas/connector-common';
import { CredentialType } from '@civitas/connector-sdk';
import { knackApiCall } from './client';

export const knackAuth = ConnectorAuth.CustomAuth({
  props: {
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API Key',
      description: 'Your Knack API Key available in the Settings section of the Builder.',
      required: true,
    }),
    applicationId: Property.ShortText({
      displayName: 'Application ID',
      description: 'Your Application ID available in the Settings section of the Builder.',
      required: true,
    }),
  },
  validate: async ({ auth }) => {
    try {
      await knackApiCall({
        method: HttpMethod.GET,
        auth: {
          type: CredentialType.CUSTOM_AUTH,
          props: auth,
        },
        resourceUri: '/objects',
      });
      return { valid: true };
    } catch (e) {
      return {
        valid: false,
        error: e instanceof Error ? e.message : 'Could not connect to Knack.',
      };
    }
  },
  required: true,
});
