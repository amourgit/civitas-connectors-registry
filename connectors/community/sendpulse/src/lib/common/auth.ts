import { ConnectorAuth } from '@civitas/connector-sdk';
import { sendpulseApiCall } from './client';
import { HttpMethod } from '@civitas/connector-common';

export const sendpulseAuth = ConnectorAuth.CustomAuth({
  description: 'Enter your SendPulse client credentials',
  props: {
    clientId: ConnectorAuth.SecretText({
      displayName: 'Client ID',
      required: true,
    }),
    clientSecret: ConnectorAuth.SecretText({
      displayName: 'Client Secret',
      required: true,
    }),
  },
  validate: async ({ auth }) => {
    try {
      await sendpulseApiCall({
        method: HttpMethod.GET,
        resourceUri: '/addressbooks',
        auth,
      });
      return { valid: true };
    } catch {
      return {
        valid: false,
        error: 'Invalid Client ID or Client Secret',
      };
    }
  },
  required: true,
});
