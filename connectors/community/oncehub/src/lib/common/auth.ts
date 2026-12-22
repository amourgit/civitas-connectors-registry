import { ConnectorAuth } from '@civitas/connector-sdk';
import { makeRequest } from './client';
import { HttpMethod } from '@civitas/connector-common';

export const oncehubAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Oncehub API Key',
  required: true,
  validate: async ({ auth }) => {
    try {
      console.log('auth', auth);
      await makeRequest(auth, HttpMethod.GET, '/test');

      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: 'Invalid API credentials',
      };
    }
  },
});
